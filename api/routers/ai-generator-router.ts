import { z } from "zod";
import { createRouter, authedQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { testCases, testSteps, websites } from "@db/schema";
import { eq } from "drizzle-orm";
import { generateTestCases, analyzePageAndSuggestTests } from "../services/ai-test-generator";

export const aiGeneratorRouter = createRouter({
  // Generate test cases by function name
  generateByFunction: authedQuery
    .input(
      z.object({
        websiteId: z.number(),
        functionName: z.string().min(1, "Function name is required"),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = getDb();

      // Get website details
      const websiteResult = await db
        .select()
        .from(websites)
        .where(eq(websites.id, input.websiteId));

      if (!websiteResult[0]) {
        throw new Error("Website not found");
      }

      const website = websiteResult[0];

      // Generate test cases using AI patterns
      const generatedCases = generateTestCases(
        input.functionName,
        website.url,
        website.loginUrl,
        website.username,
        website.usernameField,
        website.passwordField,
        website.submitButtonSelector
      );

      const createdCaseIds: number[] = [];

      // Save generated test cases to database
      for (const testCase of generatedCases) {
        const result = await db.insert(testCases).values({
          websiteId: input.websiteId,
          name: testCase.name,
          description: testCase.description,
          functionName: testCase.functionName,
          priority: testCase.priority,
          status: "active",
          isAiGenerated: true,
          aiPrompt: `Generated for function: ${input.functionName}`,
          totalSteps: testCase.steps.length,
          createdBy: ctx.user.id,
        });

        const testCaseId = Number(result[0].insertId);
        createdCaseIds.push(testCaseId);

        // Save steps
        for (const step of testCase.steps) {
          await db.insert(testSteps).values({
            testCaseId,
            stepNumber: step.stepNumber,
            action: step.action,
            target: step.target,
            targetType: step.targetType,
            value: step.value,
            description: step.description,
            expectedResult: step.expectedResult,
            waitForSelector: step.waitForSelector,
            timeout: step.timeout,
            screenshotAfter: step.screenshotAfter,
          });
        }
      }

      return {
        success: true,
        generatedCount: generatedCases.length,
        caseIds: createdCaseIds,
        cases: generatedCases.map((c) => ({
          name: c.name,
          description: c.description,
          priority: c.priority,
          stepCount: c.steps.length,
        })),
      };
    }),

  // Analyze page and suggest tests
  analyzePage: authedQuery
    .input(
      z.object({
        websiteId: z.number(),
        pageTitle: z.string().optional(),
        visibleElements: z.array(z.string()).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = getDb();

      const websiteResult = await db
        .select()
        .from(websites)
        .where(eq(websites.id, input.websiteId));

      if (!websiteResult[0]) {
        throw new Error("Website not found");
      }

      const website = websiteResult[0];

      const suggestedTests = analyzePageAndSuggestTests(
        input.pageTitle || "Unknown Page",
        website.url,
        input.visibleElements || []
      );

      const createdCaseIds: number[] = [];

      // Save suggested test cases
      for (const testCase of suggestedTests) {
        const result = await db.insert(testCases).values({
          websiteId: input.websiteId,
          name: testCase.name,
          description: testCase.description,
          functionName: testCase.functionName,
          priority: testCase.priority,
          status: "draft",
          isAiGenerated: true,
          aiPrompt: `Page analysis: ${input.pageTitle}`,
          totalSteps: testCase.steps.length,
          createdBy: ctx.user.id,
        });

        const testCaseId = Number(result[0].insertId);
        createdCaseIds.push(testCaseId);

        for (const step of testCase.steps) {
          await db.insert(testSteps).values({
            testCaseId,
            stepNumber: step.stepNumber,
            action: step.action,
            target: step.target,
            targetType: step.targetType,
            value: step.value,
            description: step.description,
            expectedResult: step.expectedResult,
            waitForSelector: step.waitForSelector,
            timeout: step.timeout,
            screenshotAfter: step.screenshotAfter,
          });
        }
      }

      return {
        success: true,
        generatedCount: suggestedTests.length,
        caseIds: createdCaseIds,
        cases: suggestedTests.map((c) => ({
          name: c.name,
          description: c.description,
          priority: c.priority,
          stepCount: c.steps.length,
        })),
      };
    }),

  // Preview generated tests without saving
  previewByFunction: authedQuery
    .input(
      z.object({
        websiteId: z.number(),
        functionName: z.string().min(1),
      })
    )
    .query(async ({ input }) => {
      const db = getDb();

      const websiteResult = await db
        .select()
        .from(websites)
        .where(eq(websites.id, input.websiteId));

      if (!websiteResult[0]) {
        throw new Error("Website not found");
      }

      const website = websiteResult[0];

      const generatedCases = generateTestCases(
        input.functionName,
        website.url,
        website.loginUrl,
        website.username,
        website.usernameField,
        website.passwordField,
        website.submitButtonSelector
      );

      return {
        cases: generatedCases.map((c) => ({
          name: c.name,
          description: c.description,
          priority: c.priority,
          functionName: c.functionName,
          stepCount: c.steps.length,
          steps: c.steps.map((s) => ({
            stepNumber: s.stepNumber,
            action: s.action,
            target: s.target,
            description: s.description,
            expectedResult: s.expectedResult,
          })),
        })),
      };
    }),
});
