import { z } from "zod";
import { createRouter, authedQuery } from "../middleware";

// Activity log router - temporarily returns empty data
// Will be fully implemented when activity_logs table is migrated
export const activityLogRouter = createRouter({
  list: authedQuery
    .input(
      z.object({
        limit: z.number().min(1).max(100).default(50),
      }).optional()
    )
    .query(async () => {
      return [];
    }),

  create: authedQuery
    .input(
      z.object({
        action: z.string().min(1),
        entityType: z.string().min(1),
        entityId: z.number().optional(),
        details: z.string().optional(),
      })
    )
    .mutation(async () => {
      return { success: true };
    }),
});
