import { z } from "zod";
import { createRouter, authedQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { testCases, testSteps } from "@db/schema";
import { eq, desc, and } from "drizzle-orm";

export const testCaseRouter = createRouter({
  // List test cases for a website
  list: authedQuery
    .input(
      z.object({
        websiteId: z.number().optional(),
        status: z.string().optional(),
      }).optional()
    )
    .query(async ({ input }) => {
      const db = getDb();
      const conditions = [];

      if (input?.websiteId) {
        conditions.push(eq(testCases.websiteId, input.websiteId));
      }
      if (input?.status) {
        conditions.push(eq(testCases.status, input.status as "draft" | "active" | "archived"));
      }

      const result = await db
        .select({
          id: testCases.id,
          websiteId: testCases.websiteId,
          name: testCases.name,
          description: testCases.description,
          functionName: testCases.functionName,
          priority: testCases.priority,
          status: testCases.status,
          isAiGenerated: testCases.isAiGenerated,
          totalSteps: testCases.totalSteps,
          createdAt: testCases.createdAt,
          updatedAt: testCases.updatedAt,
        })
        .from(testCases)
        .where(conditions.length > 0 ? and(...conditions) : undefined)
        .orderBy(desc(testCases.createdAt));

      return result;
    }),

  // Get test case with steps
  getById: authedQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();

      const testCaseResult = await db
        .select()
        .from(testCases)
        .where(eq(testCases.id, input.id));

      if (!testCaseResult[0]) return null;

      const stepsResult = await db
        .select()
        .from(testSteps)
        .where(eq(testSteps.testCaseId, input.id))
        .orderBy(testSteps.stepNumber);

      return {
        ...testCaseResult[0],
        steps: stepsResult,
      };
    }),

  // Create test case with steps
  create: authedQuery
    .input(
      z.object({
        websiteId: z.number(),
        name: z.string().min(1).max(255),
        description: z.string().optional(),
        functionName: z.string().optional(),
        priority: z.enum(["low", "medium", "high", "critical"]).default("medium"),
        steps: z.array(
          z.object({
            action: z.string().min(1),
            target: z.string().optional(),
            targetType: z.enum(["url", "selector", "button", "input", "link", "dropdown", "checkbox", "modal", "other"]).default("other"),
            value: z.string().optional(),
            description: z.string().optional(),
            expectedResult: z.string().optional(),
            waitForSelector: z.string().optional(),
            timeout: z.number().default(30000),
            screenshotAfter: z.boolean().default(true),
          })
        ).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = getDb();

      const result = await db.insert(testCases).values({
        websiteId: input.websiteId,
        name: input.name,
        description: input.description || null,
        functionName: input.functionName || null,
        priority: input.priority,
        totalSteps: input.steps?.length ?? 0,
        createdBy: ctx.user.id,
      });

      const testCaseId = Number(result[0].insertId);

      // Insert steps if provided
      if (input.steps && input.steps.length > 0) {
        for (let i = 0; i < input.steps.length; i++) {
          const step = input.steps[i];
          await db.insert(testSteps).values({
            testCaseId,
            stepNumber: i + 1,
            action: step.action,
            target: step.target || null,
            targetType: step.targetType,
            value: step.value || null,
            description: step.description || null,
            expectedResult: step.expectedResult || null,
            waitForSelector: step.waitForSelector || null,
            timeout: step.timeout,
            screenshotAfter: step.screenshotAfter,
          });
        }
      }

      return { id: testCaseId, success: true };
    }),

  // Update test case
  update: authedQuery
    .input(
      z.object({
        id: z.number(),
        name: z.string().min(1).max(255).optional(),
        description: z.string().optional(),
        functionName: z.string().optional(),
        priority: z.enum(["low", "medium", "high", "critical"]).optional(),
        status: z.enum(["draft", "active", "archived"]).optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const { id, ...data } = input;

      const updateData: Record<string, unknown> = {};
      if (data.name !== undefined) updateData.name = data.name;
      if (data.description !== undefined) updateData.description = data.description || null;
      if (data.functionName !== undefined) updateData.functionName = data.functionName || null;
      if (data.priority !== undefined) updateData.priority = data.priority;
      if (data.status !== undefined) updateData.status = data.status;

      await db.update(testCases).set(updateData).where(eq(testCases.id, id));

      return { success: true };
    }),

  // Delete test case
  delete: authedQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      // First delete steps
      await db.delete(testSteps).where(eq(testSteps.testCaseId, input.id));
      // Then delete test case
      await db.delete(testCases).where(eq(testCases.id, input.id));
      return { success: true };
    }),

  // Add step to test case
  addStep: authedQuery
    .input(
      z.object({
        testCaseId: z.number(),
        stepNumber: z.number(),
        action: z.string().min(1),
        target: z.string().optional(),
        targetType: z.enum(["url", "selector", "button", "input", "link", "dropdown", "checkbox", "modal", "other"]).default("other"),
        value: z.string().optional(),
        description: z.string().optional(),
        expectedResult: z.string().optional(),
        waitForSelector: z.string().optional(),
        timeout: z.number().default(30000),
        screenshotAfter: z.boolean().default(true),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();

      await db.insert(testSteps).values({
        testCaseId: input.testCaseId,
        stepNumber: input.stepNumber,
        action: input.action,
        target: input.target || null,
        targetType: input.targetType,
        value: input.value || null,
        description: input.description || null,
        expectedResult: input.expectedResult || null,
        waitForSelector: input.waitForSelector || null,
        timeout: input.timeout,
        screenshotAfter: input.screenshotAfter,
      });

      // Update total steps count
      const allSteps = await db
        .select()
        .from(testSteps)
        .where(eq(testSteps.testCaseId, input.testCaseId));

      await db
        .update(testCases)
        .set({ totalSteps: allSteps.length })
        .where(eq(testCases.id, input.testCaseId));

      return { success: true };
    }),

  // Update step
  updateStep: authedQuery
    .input(
      z.object({
        id: z.number(),
        action: z.string().optional(),
        target: z.string().optional(),
        targetType: z.enum(["url", "selector", "button", "input", "link", "dropdown", "checkbox", "modal", "other"]).optional(),
        value: z.string().optional(),
        description: z.string().optional(),
        expectedResult: z.string().optional(),
        waitForSelector: z.string().optional(),
        timeout: z.number().optional(),
        screenshotAfter: z.boolean().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const { id, ...data } = input;

      const updateData: Record<string, unknown> = {};
      if (data.action !== undefined) updateData.action = data.action;
      if (data.target !== undefined) updateData.target = data.target || null;
      if (data.targetType !== undefined) updateData.targetType = data.targetType;
      if (data.value !== undefined) updateData.value = data.value || null;
      if (data.description !== undefined) updateData.description = data.description || null;
      if (data.expectedResult !== undefined) updateData.expectedResult = data.expectedResult || null;
      if (data.waitForSelector !== undefined) updateData.waitForSelector = data.waitForSelector || null;
      if (data.timeout !== undefined) updateData.timeout = data.timeout;
      if (data.screenshotAfter !== undefined) updateData.screenshotAfter = data.screenshotAfter;

      await db.update(testSteps).set(updateData).where(eq(testSteps.id, id));

      return { success: true };
    }),

  // Delete step
  deleteStep: authedQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.delete(testSteps).where(eq(testSteps.id, input.id));
      return { success: true };
    }),
});
