import { authRouter } from "./auth-router";
import { websiteRouter } from "./routers/website-router";
import { testCaseRouter } from "./routers/test-case-router";
import { testRunRouter } from "./routers/test-run-router";
import { aiGeneratorRouter } from "./routers/ai-generator-router";
import { testExecutionRouter } from "./routers/test-execution-router";
import { activityLogRouter } from "./routers/activity-log-router";
import { createRouter, publicQuery } from "./middleware";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  auth: authRouter,
  website: websiteRouter,
  testCase: testCaseRouter,
  testRun: testRunRouter,
  aiGenerator: aiGeneratorRouter,
  testExecution: testExecutionRouter,
  activityLog: activityLogRouter,
});

export type AppRouter = typeof appRouter;
