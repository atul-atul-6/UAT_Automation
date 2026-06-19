import {
  mysqlTable,
  mysqlEnum,
  serial,
  varchar,
  text,
  timestamp,
  bigint,
  int,
  boolean,
} from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: serial("id").primaryKey(),
  unionId: varchar("unionId", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }),
  email: varchar("email", { length: 320 }),
  avatar: text("avatar"),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
  lastSignInAt: timestamp("lastSignInAt").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// UAT Websites to test
export const websites = mysqlTable("websites", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  url: varchar("url", { length: 500 }).notNull(),
  description: text("description"),
  username: varchar("username", { length: 255 }),
  encryptedPassword: text("encrypted_password"),
  loginUrl: varchar("login_url", { length: 500 }),
  usernameField: varchar("username_field", { length: 100 }).default("username"),
  passwordField: varchar("password_field", { length: 100 }).default("password"),
  submitButtonSelector: varchar("submit_button_selector", { length: 200 }),
  isActive: boolean("is_active").default(true).notNull(),
  createdBy: bigint("created_by", { mode: "number", unsigned: true }).references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
});

export type Website = typeof websites.$inferSelect;
export type InsertWebsite = typeof websites.$inferInsert;

// Test Cases - AI generated or manually created
export const testCases = mysqlTable("test_cases", {
  id: serial("id").primaryKey(),
  websiteId: bigint("website_id", { mode: "number", unsigned: true })
    .notNull()
    .references(() => websites.id),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  functionName: varchar("function_name", { length: 255 }),
  priority: mysqlEnum("priority", ["low", "medium", "high", "critical"]).default("medium").notNull(),
  status: mysqlEnum("status", ["draft", "active", "archived"]).default("draft").notNull(),
  isAiGenerated: boolean("is_ai_generated").default(false).notNull(),
  aiPrompt: text("ai_prompt"),
  totalSteps: int("total_steps").default(0).notNull(),
  createdBy: bigint("created_by", { mode: "number", unsigned: true }).references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
});

export type TestCase = typeof testCases.$inferSelect;
export type InsertTestCase = typeof testCases.$inferInsert;

// Individual Test Steps
export const testSteps = mysqlTable("test_steps", {
  id: serial("id").primaryKey(),
  testCaseId: bigint("test_case_id", { mode: "number", unsigned: true })
    .notNull()
    .references(() => testCases.id),
  stepNumber: int("step_number").notNull(),
  action: varchar("action", { length: 100 }).notNull(),
  target: varchar("target", { length: 500 }),
  targetType: mysqlEnum("target_type", ["url", "selector", "button", "input", "link", "dropdown", "checkbox", "modal", "other"]).default("other"),
  value: text("value"),
  description: text("description"),
  expectedResult: text("expected_result"),
  waitForSelector: varchar("wait_for_selector", { length: 500 }),
  timeout: int("timeout").default(30000),
  screenshotBefore: boolean("screenshot_before").default(false),
  screenshotAfter: boolean("screenshot_after").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type TestStep = typeof testSteps.$inferSelect;
export type InsertTestStep = typeof testSteps.$inferInsert;

// Test Runs - Execution records
export const testRuns = mysqlTable("test_runs", {
  id: serial("id").primaryKey(),
  testCaseId: bigint("test_case_id", { mode: "number", unsigned: true })
    .notNull()
    .references(() => testCases.id),
  websiteId: bigint("website_id", { mode: "number", unsigned: true })
    .notNull()
    .references(() => websites.id),
  status: mysqlEnum("status", ["pending", "running", "passed", "failed", "cancelled"]).default("pending").notNull(),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  duration: int("duration"),
  totalSteps: int("total_steps").default(0).notNull(),
  passedSteps: int("passed_steps").default(0).notNull(),
  failedSteps: int("failed_steps").default(0).notNull(),
  videoPath: text("video_path"),
  logs: text("logs"),
  errorMessage: text("error_message"),
  executedBy: bigint("executed_by", { mode: "number", unsigned: true }).references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type TestRun = typeof testRuns.$inferSelect;
export type InsertTestRun = typeof testRuns.$inferInsert;

// Test Run Steps - Step-by-step execution results
export const testRunSteps = mysqlTable("test_run_steps", {
  id: serial("id").primaryKey(),
  testRunId: bigint("test_run_id", { mode: "number", unsigned: true })
    .notNull()
    .references(() => testRuns.id),
  stepNumber: int("step_number").notNull(),
  action: varchar("action", { length: 100 }).notNull(),
  target: varchar("target", { length: 500 }),
  targetType: mysqlEnum("target_type", ["url", "selector", "button", "input", "link", "dropdown", "checkbox", "modal", "other"]).default("other"),
  value: text("value"),
  description: text("description"),
  expectedResult: text("expected_result"),
  waitForSelector: varchar("wait_for_selector", { length: 500 }),
  timeout: int("timeout").default(30000),
  status: mysqlEnum("status", ["pending", "running", "passed", "failed", "skipped"]).default("pending").notNull(),
  duration: int("duration"),
  screenshotBefore: text("screenshot_before"),
  screenshotAfter: text("screenshot_after"),
  errorMessage: text("error_message"),
  consoleLogs: text("console_logs"),
  networkLogs: text("network_logs"),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type TestRunStep = typeof testRunSteps.$inferSelect;
export type InsertTestRunStep = typeof testRunSteps.$inferInsert;

// Activity Log for audit trail (will be added in future migration)
// export const activityLogs = mysqlTable("activity_logs", {
//   id: serial("id").primaryKey(),
//   userId: bigint("user_id", { mode: "number", unsigned: true }).references(() => users.id),
//   action: varchar("action", { length: 100 }).notNull(),
//   entityType: varchar("entity_type", { length: 50 }).notNull(),
//   entityId: bigint("entity_id", { mode: "number", unsigned: true }),
//   details: text("details"),
//   ipAddress: varchar("ip_address", { length: 45 }),
//   createdAt: timestamp("created_at").defaultNow().notNull(),
// });

// export type ActivityLog = typeof activityLogs.$inferSelect;
// export type InsertActivityLog = typeof activityLogs.$inferInsert;
