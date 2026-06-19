import { relations } from "drizzle-orm";
import { users, websites, testCases, testSteps, testRuns, testRunSteps } from "./schema";

export const usersRelations = relations(users, ({ many }) => ({
  websites: many(websites),
  testCases: many(testCases),
  testRuns: many(testRuns),
}));

export const websitesRelations = relations(websites, ({ one, many }) => ({
  createdByUser: one(users, {
    fields: [websites.createdBy],
    references: [users.id],
  }),
  testCases: many(testCases),
  testRuns: many(testRuns),
}));

export const testCasesRelations = relations(testCases, ({ one, many }) => ({
  website: one(websites, {
    fields: [testCases.websiteId],
    references: [websites.id],
  }),
  createdByUser: one(users, {
    fields: [testCases.createdBy],
    references: [users.id],
  }),
  steps: many(testSteps),
  testRuns: many(testRuns),
}));

export const testStepsRelations = relations(testSteps, ({ one }) => ({
  testCase: one(testCases, {
    fields: [testSteps.testCaseId],
    references: [testCases.id],
  }),
}));

export const testRunsRelations = relations(testRuns, ({ one, many }) => ({
  testCase: one(testCases, {
    fields: [testRuns.testCaseId],
    references: [testCases.id],
  }),
  website: one(websites, {
    fields: [testRuns.websiteId],
    references: [websites.id],
  }),
  executedByUser: one(users, {
    fields: [testRuns.executedBy],
    references: [users.id],
  }),
  steps: many(testRunSteps),
}));

export const testRunStepsRelations = relations(testRunSteps, ({ one }) => ({
  testRun: one(testRuns, {
    fields: [testRunSteps.testRunId],
    references: [testRuns.id],
  }),
}));
