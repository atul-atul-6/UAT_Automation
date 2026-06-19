import { z } from "zod";
import { createRouter, authedQuery } from "../middleware";
import { executeTestCase, checkWebsiteHealth } from "../services/test-executor";

export const testExecutionRouter = createRouter({
  // Execute a test run
  execute: authedQuery
    .input(
      z.object({
        testRunId: z.number(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const result = await executeTestCase(input.testRunId);
        return {
          success: result.success,
          duration: result.duration,
          stepResults: result.stepResults.map((s) => ({
            stepNumber: s.stepNumber,
            action: s.action,
            status: s.status,
            duration: s.duration,
            screenshotBefore: s.screenshotBefore,
            screenshotAfter: s.screenshotAfter,
            errorMessage: s.errorMessage,
          })),
          videoPath: result.videoPath,
          logs: result.logs,
          error: result.error,
        };
      } catch (error) {
        const message = error instanceof Error ? error.message : "Execution failed";
        return {
          success: false,
          duration: 0,
          stepResults: [],
          logs: [message],
          error: message,
        };
      }
    }),

  // Quick health check for a website
  healthCheck: authedQuery
    .input(
      z.object({
        url: z.string().url(),
      })
    )
    .mutation(async ({ input }) => {
      return await checkWebsiteHealth(input.url);
    }),
});
