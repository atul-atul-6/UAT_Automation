import { z } from "zod";
import { createRouter, authedQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { testRuns, testRunSteps, testCases, testSteps, websites } from "@db/schema";
import { eq, desc, and } from "drizzle-orm";

export const testRunRouter = createRouter({
  // List test runs with optional filters
  list: authedQuery
    .input(
      z.object({
        testCaseId: z.number().optional(),
        websiteId: z.number().optional(),
        status: z.string().optional(),
        limit: z.number().min(1).max(100).default(50),
      }).optional()
    )
    .query(async ({ input }) => {
      const db = getDb();
      const conditions = [];

      if (input?.testCaseId) {
        conditions.push(eq(testRuns.testCaseId, input.testCaseId));
      }
      if (input?.websiteId) {
        conditions.push(eq(testRuns.websiteId, input.websiteId));
      }
      if (input?.status) {
        conditions.push(eq(testRuns.status, input.status as "pending" | "running" | "passed" | "failed" | "cancelled"));
      }

      const result = await db
        .select()
        .from(testRuns)
        .where(conditions.length > 0 ? and(...conditions) : undefined)
        .orderBy(desc(testRuns.createdAt))
        .limit(input?.limit ?? 50);

      return result;
    }),

  // Get test run with steps
  getById: authedQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();

      const runResult = await db
        .select()
        .from(testRuns)
        .where(eq(testRuns.id, input.id));

      if (!runResult[0]) return null;

      const stepsResult = await db
        .select()
        .from(testRunSteps)
        .where(eq(testRunSteps.testRunId, input.id))
        .orderBy(testRunSteps.stepNumber);

      return {
        ...runResult[0],
        steps: stepsResult,
      };
    }),

  // Create a new test run (pending)
  create: authedQuery
    .input(
      z.object({
        testCaseId: z.number(),
        websiteId: z.number(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = getDb();

      // Get the test case steps
      const caseSteps = await db
        .select()
        .from(testSteps)
        .where(eq(testSteps.testCaseId, input.testCaseId))
        .orderBy(testSteps.stepNumber);

      const result = await db.insert(testRuns).values({
        testCaseId: input.testCaseId,
        websiteId: input.websiteId,
        status: "pending",
        totalSteps: caseSteps.length,
        executedBy: ctx.user.id,
      });

      const testRunId = Number(result[0].insertId);

      // Create pending steps
      for (const step of caseSteps) {
        await db.insert(testRunSteps).values({
          testRunId,
          stepNumber: step.stepNumber,
          action: step.action,
          target: step.target,
          targetType: step.targetType,
          value: step.value,
          description: step.description,
          expectedResult: step.expectedResult,
          waitForSelector: step.waitForSelector,
          timeout: step.timeout,
          status: "pending",
        });
      }

      return { id: testRunId, success: true };
    }),

  // Update test run status
  updateStatus: authedQuery
    .input(
      z.object({
        id: z.number(),
        status: z.enum(["pending", "running", "passed", "failed", "cancelled"]),
        duration: z.number().optional(),
        logs: z.string().optional(),
        errorMessage: z.string().optional(),
        videoPath: z.string().optional(),
        passedSteps: z.number().optional(),
        failedSteps: z.number().optional(),
        startedAt: z.date().optional(),
        completedAt: z.date().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const { id, ...data } = input;

      const updateData: Record<string, unknown> = {};
      if (data.status !== undefined) updateData.status = data.status;
      if (data.duration !== undefined) updateData.duration = data.duration;
      if (data.logs !== undefined) updateData.logs = data.logs;
      if (data.errorMessage !== undefined) updateData.errorMessage = data.errorMessage;
      if (data.videoPath !== undefined) updateData.videoPath = data.videoPath;
      if (data.passedSteps !== undefined) updateData.passedSteps = data.passedSteps;
      if (data.failedSteps !== undefined) updateData.failedSteps = data.failedSteps;
      if (data.startedAt !== undefined) updateData.startedAt = data.startedAt;
      if (data.completedAt !== undefined) updateData.completedAt = data.completedAt;

      await db.update(testRuns).set(updateData).where(eq(testRuns.id, id));

      return { success: true };
    }),

  // Update test run step
  updateStep: authedQuery
    .input(
      z.object({
        id: z.number(),
        status: z.enum(["pending", "running", "passed", "failed", "skipped"]).optional(),
        duration: z.number().optional(),
        screenshotBefore: z.string().optional(),
        screenshotAfter: z.string().optional(),
        errorMessage: z.string().optional(),
        consoleLogs: z.string().optional(),
        networkLogs: z.string().optional(),
        startedAt: z.date().optional(),
        completedAt: z.date().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const { id, ...data } = input;

      const updateData: Record<string, unknown> = {};
      if (data.status !== undefined) updateData.status = data.status;
      if (data.duration !== undefined) updateData.duration = data.duration;
      if (data.screenshotBefore !== undefined) updateData.screenshotBefore = data.screenshotBefore;
      if (data.screenshotAfter !== undefined) updateData.screenshotAfter = data.screenshotAfter;
      if (data.errorMessage !== undefined) updateData.errorMessage = data.errorMessage;
      if (data.consoleLogs !== undefined) updateData.consoleLogs = data.consoleLogs;
      if (data.networkLogs !== undefined) updateData.networkLogs = data.networkLogs;
      if (data.startedAt !== undefined) updateData.startedAt = data.startedAt;
      if (data.completedAt !== undefined) updateData.completedAt = data.completedAt;

      await db.update(testRunSteps).set(updateData).where(eq(testRunSteps.id, id));

      return { success: true };
    }),

  // Delete test run
  delete: authedQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      // Delete steps first
      await db.delete(testRunSteps).where(eq(testRunSteps.testRunId, input.id));
      // Delete run
      await db.delete(testRuns).where(eq(testRuns.id, input.id));
      return { success: true };
    }),

  // Get dashboard stats
  getStats: authedQuery.query(async () => {
    const db = getDb();

    const allRuns = await db.select().from(testRuns);
    const totalRuns = allRuns.length;
    const passedRuns = allRuns.filter((r) => r.status === "passed").length;
    const failedRuns = allRuns.filter((r) => r.status === "failed").length;
    const runningRuns = allRuns.filter((r) => r.status === "running").length;

    const totalWebsites = await db.select().from(websites);
    const totalTestCases = await db.select().from(testCases);

    // Get recent runs
    const recentRuns = await db
      .select()
      .from(testRuns)
      .orderBy(desc(testRuns.createdAt))
      .limit(5);

    return {
      totalRuns,
      passedRuns,
      failedRuns,
      runningRuns,
      totalWebsites: totalWebsites.length,
      totalTestCases: totalTestCases.length,
      successRate: totalRuns > 0 ? Math.round((passedRuns / totalRuns) * 100) : 0,
      recentRuns,
    };
  }),
});
