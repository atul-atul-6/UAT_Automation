import { chromium, type Browser, type BrowserContext, type Page } from "playwright-core";
import { getDb } from "../queries/connection";
import { testRuns, testRunSteps, websites } from "@db/schema";
import { eq } from "drizzle-orm";
import { decrypt } from "../lib/crypto";
import path from "path";
import fs from "fs";

// Ensure screenshots directory exists
const SCREENSHOTS_DIR = path.join(process.cwd(), "screenshots");
if (!fs.existsSync(SCREENSHOTS_DIR)) {
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
}

const VIDEOS_DIR = path.join(process.cwd(), "videos");
if (!fs.existsSync(VIDEOS_DIR)) {
  fs.mkdirSync(VIDEOS_DIR, { recursive: true });
}

export interface TestExecutionResult {
  success: boolean;
  error?: string;
  duration: number;
  stepResults: StepResult[];
  videoPath?: string;
  logs: string[];
}

export interface StepResult {
  stepNumber: number;
  action: string;
  status: "passed" | "failed" | "skipped";
  duration: number;
  screenshotBefore?: string;
  screenshotAfter?: string;
  errorMessage?: string;
  consoleLogs?: string;
}

/**
 * Execute a test case using Playwright
 * This runs the browser automation without interfering with the target website's security
 */
export async function executeTestCase(
  testRunId: number
): Promise<TestExecutionResult> {
  const db = getDb();
  const logs: string[] = [];
  const stepResults: StepResult[] = [];

  const startTime = Date.now();
  let browser: Browser | null = null;
  let context: BrowserContext | null = null;
  let page: Page | null = null;

  try {
    // Get test run details
    const runResult = await db
      .select()
      .from(testRuns)
      .where(eq(testRuns.id, testRunId));

    if (!runResult[0]) {
      throw new Error("Test run not found");
    }

    const testRun = runResult[0];

    // Get website details
    const websiteResult = await db
      .select()
      .from(websites)
      .where(eq(websites.id, testRun.websiteId));

    if (!websiteResult[0]) {
      throw new Error("Website not found");
    }

    const website = websiteResult[0];

    // Get test steps
    const runSteps = await db
      .select()
      .from(testRunSteps)
      .where(eq(testRunSteps.testRunId, testRunId))
      .orderBy(testRunSteps.stepNumber);

    if (runSteps.length === 0) {
      throw new Error("No test steps found");
    }

    // Update test run status to running
    await db
      .update(testRuns)
      .set({
        status: "running",
        startedAt: new Date(),
      })
      .where(eq(testRuns.id, testRunId));

    logs.push(`[${new Date().toISOString()}] Starting test execution for run #${testRunId}`);
    logs.push(`[${new Date().toISOString()}] Target website: ${website.url}`);

    // Launch browser in isolated context
    browser = await chromium.launch({
      headless: true,
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-accelerated-2d-canvas",
        "--disable-gpu",
        "--window-size=1280,720",
      ],
    });

    // Create isolated browser context
    context = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      userAgent:
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 UAT-Testing-Bot/1.0",
      acceptDownloads: false,
      permissions: [],
      recordVideo: {
        dir: VIDEOS_DIR,
        size: { width: 1280, height: 720 },
      },
    });

    // Block unnecessary resources
    await context.route("**/*", (route, request) => {
      const resourceType = request.resourceType();
      if (resourceType === "image" && !request.url().includes(website.url)) {
        route.abort();
        return;
      }
      route.continue();
    });

    page = await context.newPage();

    // Collect console logs
    page.on("console", (msg) => {
      const logEntry = `[Console ${msg.type()}] ${msg.text()}`;
      logs.push(logEntry);
    });

    // Collect page errors
    page.on("pageerror", (error) => {
      const logEntry = `[Page Error] ${error.message}`;
      logs.push(logEntry);
    });

    // Decrypt credentials if available
    const password = website.encryptedPassword
      ? decrypt(website.encryptedPassword)
      : null;

    // Execute each test step
    for (let i = 0; i < runSteps.length; i++) {
      const step = runSteps[i];
      const stepStartTime = Date.now();
      const stepResult: StepResult = {
        stepNumber: step.stepNumber,
        action: step.action,
        status: "passed",
        duration: 0,
      };

      const stepTimeout = step.timeout ?? 30000;

      try {
        logs.push(`[${new Date().toISOString()}] Executing step ${step.stepNumber}: ${step.action}`);

        // Update step status to running
        await db
          .update(testRunSteps)
          .set({
            status: "running",
            startedAt: new Date(),
          })
          .where(eq(testRunSteps.id, step.id));

        // Take screenshot before action
        const beforeScreenshotPath = path.join(
          SCREENSHOTS_DIR,
          `run-${testRunId}-step-${step.stepNumber}-before.png`
        );
        await page.screenshot({ path: beforeScreenshotPath, fullPage: false });
        stepResult.screenshotBefore = `/screenshots/run-${testRunId}-step-${step.stepNumber}-before.png`;

        // Execute the action
        switch (step.action.toLowerCase()) {
          case "navigate":
          case "goto": {
            const targetUrl = step.target || website.url;
            await page.goto(targetUrl, {
              waitUntil: "networkidle",
              timeout: stepTimeout,
            });
            break;
          }

          case "fill":
          case "type": {
            if (!step.target) {
              throw new Error("No target selector provided for fill action");
            }
            const fillValue = step.value
              ?.replace("{username}", website.username || "")
              .replace("{password}", password || "") || "";

            await page.waitForSelector(step.target, { timeout: stepTimeout });
            await page.fill(step.target, fillValue);
            break;
          }

          case "click": {
            if (!step.target) {
              throw new Error("No target selector provided for click action");
            }
            await page.waitForSelector(step.target, { timeout: stepTimeout });
            await page.click(step.target);
            await page.waitForLoadState("networkidle", { timeout: stepTimeout });
            break;
          }

          case "screenshot": {
            const viewportSize = step.value?.toLowerCase();
            if (viewportSize === "mobile") {
              await page.setViewportSize({ width: 375, height: 667 });
            } else if (viewportSize === "tablet") {
              await page.setViewportSize({ width: 768, height: 1024 });
            } else if (viewportSize === "desktop") {
              await page.setViewportSize({ width: 1280, height: 720 });
            }
            await page.waitForTimeout(1000);
            break;
          }

          case "wait": {
            const waitTime = parseInt(step.value || "1000", 10);
            await page.waitForTimeout(waitTime);
            break;
          }

          case "check":
          case "verify": {
            if (step.target) {
              const element = await page.$(step.target);
              if (!element) {
                throw new Error(`Element not found: ${step.target}`);
              }
              if (step.value === "alt attributes") {
                const images = await page.$$eval("img", (imgs: HTMLImageElement[]) =>
                  imgs.map((img) => ({
                    src: img.src,
                    hasAlt: img.hasAttribute("alt"),
                    alt: img.getAttribute("alt"),
                  }))
                );
                const missingAlt = images.filter((img) => !img.hasAlt);
                if (missingAlt.length > 0) {
                  logs.push(`Warning: ${missingAlt.length} images missing alt attributes`);
                }
              }
            }
            break;
          }

          case "select": {
            if (!step.target || !step.value) {
              throw new Error("Target and value required for select action");
            }
            await page.selectOption(step.target, step.value);
            break;
          }

          case "hover": {
            if (!step.target) {
              throw new Error("No target selector provided for hover action");
            }
            await page.hover(step.target);
            break;
          }

          case "scroll": {
            await page.evaluate(() => {
              const w = window as unknown as { scrollBy: (x: number, y: number) => void; innerHeight: number };
              w.scrollBy(0, w.innerHeight);
            });
            break;
          }

          default: {
            logs.push(`[Warning] Unknown action: ${step.action}, skipping`);
            stepResult.status = "skipped";
            break;
          }
        }

        // Wait for specified selector if provided
        if (step.waitForSelector) {
          await page.waitForSelector(step.waitForSelector, { timeout: stepTimeout });
        }

        // Take screenshot after action
        const afterScreenshotPath = path.join(
          SCREENSHOTS_DIR,
          `run-${testRunId}-step-${step.stepNumber}-after.png`
        );
        await page.screenshot({ path: afterScreenshotPath, fullPage: false });
        stepResult.screenshotAfter = `/screenshots/run-${testRunId}-step-${step.stepNumber}-after.png`;

        stepResult.duration = Date.now() - stepStartTime;
        logs.push(`[${new Date().toISOString()}] Step ${step.stepNumber} completed in ${stepResult.duration}ms`);

        // Update step in database
        await db
          .update(testRunSteps)
          .set({
            status: "passed",
            duration: stepResult.duration,
            screenshotBefore: stepResult.screenshotBefore,
            screenshotAfter: stepResult.screenshotAfter,
            completedAt: new Date(),
          })
          .where(eq(testRunSteps.id, step.id));
      } catch (error) {
        stepResult.status = "failed";
        stepResult.duration = Date.now() - stepStartTime;
        stepResult.errorMessage = error instanceof Error ? error.message : "Unknown error";

        logs.push(
          `[${new Date().toISOString()}] Step ${step.stepNumber} failed: ${stepResult.errorMessage}`
        );

        // Try to capture error screenshot
        try {
          if (page) {
            const errorScreenshotPath = path.join(
              SCREENSHOTS_DIR,
              `run-${testRunId}-step-${step.stepNumber}-error.png`
            );
            await page.screenshot({ path: errorScreenshotPath, fullPage: false });
            stepResult.screenshotAfter = `/screenshots/run-${testRunId}-step-${step.stepNumber}-error.png`;
          }
        } catch {
          // Ignore screenshot errors
        }

        // Update step in database
        await db
          .update(testRunSteps)
          .set({
            status: "failed",
            duration: stepResult.duration,
            screenshotBefore: stepResult.screenshotBefore,
            screenshotAfter: stepResult.screenshotAfter,
            errorMessage: stepResult.errorMessage,
            completedAt: new Date(),
          })
          .where(eq(testRunSteps.id, step.id));
      }

      stepResults.push(stepResult);

      // If a step failed and it's critical, stop execution
      if (stepResult.status === "failed" && i === 0) {
        logs.push(`[${new Date().toISOString()}] Stopping test due to critical step failure`);
        break;
      }
    }

    // Calculate results
    const passedSteps = stepResults.filter((s) => s.status === "passed").length;
    const failedSteps = stepResults.filter((s) => s.status === "failed").length;
    const totalDuration = Date.now() - startTime;

    // Get video path if recorded
    const video = page?.video();
    let relativeVideoPath: string | undefined;
    if (video) {
      const videoPath = await video.path();
      relativeVideoPath = `/videos/${path.basename(videoPath)}`;
    }

    // Update test run with results
    const overallStatus = failedSteps > 0 ? "failed" : "passed";
    await db
      .update(testRuns)
      .set({
        status: overallStatus,
        duration: totalDuration,
        passedSteps,
        failedSteps,
        videoPath: relativeVideoPath || null,
        logs: logs.join("\n"),
        completedAt: new Date(),
      })
      .where(eq(testRuns.id, testRunId));

    logs.push(`[${new Date().toISOString()}] Test execution completed. Status: ${overallStatus}`);
    logs.push(`[${new Date().toISOString()}] Total duration: ${totalDuration}ms, Passed: ${passedSteps}, Failed: ${failedSteps}`);

    return {
      success: failedSteps === 0,
      duration: totalDuration,
      stepResults,
      videoPath: relativeVideoPath,
      logs,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    logs.push(`[${new Date().toISOString()}] Fatal error: ${errorMessage}`);

    // Update test run as failed
    await db
      .update(testRuns)
      .set({
        status: "failed",
        duration: Date.now() - startTime,
        logs: logs.join("\n"),
        errorMessage,
        completedAt: new Date(),
      })
      .where(eq(testRuns.id, testRunId));

    return {
      success: false,
      error: errorMessage,
      duration: Date.now() - startTime,
      stepResults,
      logs,
    };
  } finally {
    // Cleanup: Always close browser context and browser
    try {
      await context?.close();
    } catch {
      // Ignore cleanup errors
    }
    try {
      await browser?.close();
    } catch {
      // Ignore cleanup errors
    }
    logs.push(`[${new Date().toISOString()}] Browser context cleaned up`);
  }
}

/**
 * Quick health check for a website
 */
export async function checkWebsiteHealth(url: string): Promise<{
  status: "up" | "down";
  responseTime: number;
  statusCode?: number;
  title?: string;
  error?: string;
}> {
  const startTime = Date.now();
  let browser: Browser | null = null;

  try {
    browser = await chromium.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });

    const context = await browser.newContext({
      viewport: { width: 1280, height: 720 },
    });

    const page = await context.newPage();

    const response = await page.goto(url, {
      waitUntil: "domcontentloaded",
      timeout: 30000,
    });

    const title = await page.title();
    const responseTime = Date.now() - startTime;

    await context.close();
    await browser.close();

    return {
      status: "up",
      responseTime,
      statusCode: response?.status(),
      title,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    if (browser) {
      try {
        await browser.close();
      } catch {
        // ignore
      }
    }
    return {
      status: "down",
      responseTime: Date.now() - startTime,
      error: errorMessage,
    };
  }
}
