import { z } from "zod";
import { createRouter, authedQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { websites } from "@db/schema";
import { encrypt } from "../lib/crypto";
import { eq, desc, like, or } from "drizzle-orm";

export const websiteRouter = createRouter({
  // List all websites with optional search
  list: authedQuery
    .input(
      z.object({
        search: z.string().optional(),
        isActive: z.boolean().optional(),
      }).optional()
    )
    .query(async ({ input }) => {
      const db = getDb();
      const conditions = [];

      if (input?.search) {
        conditions.push(
          or(
            like(websites.name, `%${input.search}%`),
            like(websites.url, `%${input.search}%`),
            like(websites.description, `%${input.search}%`)
          )
        );
      }

      if (input?.isActive !== undefined) {
        conditions.push(eq(websites.isActive, input.isActive));
      }

      const result = await db
        .select({
          id: websites.id,
          name: websites.name,
          url: websites.url,
          description: websites.description,
          username: websites.username,
          loginUrl: websites.loginUrl,
          usernameField: websites.usernameField,
          passwordField: websites.passwordField,
          submitButtonSelector: websites.submitButtonSelector,
          isActive: websites.isActive,
          createdAt: websites.createdAt,
          updatedAt: websites.updatedAt,
        })
        .from(websites)
        .where(conditions.length > 0 ? conditions[0] : undefined)
        .orderBy(desc(websites.createdAt));

      return result;
    }),

  // Get single website by ID
  getById: authedQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      const result = await db
        .select({
          id: websites.id,
          name: websites.name,
          url: websites.url,
          description: websites.description,
          username: websites.username,
          loginUrl: websites.loginUrl,
          usernameField: websites.usernameField,
          passwordField: websites.passwordField,
          submitButtonSelector: websites.submitButtonSelector,
          isActive: websites.isActive,
          createdAt: websites.createdAt,
          updatedAt: websites.updatedAt,
        })
        .from(websites)
        .where(eq(websites.id, input.id));

      return result[0] ?? null;
    }),

  // Create new website
  create: authedQuery
    .input(
      z.object({
        name: z.string().min(1, "Name is required").max(255),
        url: z.string().url("Invalid URL").max(500),
        description: z.string().optional(),
        username: z.string().optional(),
        password: z.string().optional(),
        loginUrl: z.string().url("Invalid login URL").optional().or(z.literal("")),
        usernameField: z.string().max(100).optional(),
        passwordField: z.string().max(100).optional(),
        submitButtonSelector: z.string().max(200).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = getDb();

      const encryptedPassword = input.password ? encrypt(input.password) : null;

      const result = await db.insert(websites).values({
        name: input.name,
        url: input.url,
        description: input.description || null,
        username: input.username || null,
        encryptedPassword: encryptedPassword,
        loginUrl: input.loginUrl || null,
        usernameField: input.usernameField || "username",
        passwordField: input.passwordField || "password",
        submitButtonSelector: input.submitButtonSelector || null,
        createdBy: ctx.user.id,
      });

      return { id: Number(result[0].insertId), success: true };
    }),

  // Update website
  update: authedQuery
    .input(
      z.object({
        id: z.number(),
        name: z.string().min(1).max(255).optional(),
        url: z.string().url().max(500).optional(),
        description: z.string().optional(),
        username: z.string().optional(),
        password: z.string().optional(),
        loginUrl: z.string().url().optional().or(z.literal("")),
        usernameField: z.string().max(100).optional(),
        passwordField: z.string().max(100).optional(),
        submitButtonSelector: z.string().max(200).optional(),
        isActive: z.boolean().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const { id, ...data } = input;

      const updateData: Record<string, unknown> = {};
      if (data.name !== undefined) updateData.name = data.name;
      if (data.url !== undefined) updateData.url = data.url;
      if (data.description !== undefined) updateData.description = data.description || null;
      if (data.username !== undefined) updateData.username = data.username || null;
      if (data.password !== undefined) {
        updateData.encryptedPassword = data.password ? encrypt(data.password) : null;
      }
      if (data.loginUrl !== undefined) updateData.loginUrl = data.loginUrl || null;
      if (data.usernameField !== undefined) updateData.usernameField = data.usernameField;
      if (data.passwordField !== undefined) updateData.passwordField = data.passwordField;
      if (data.submitButtonSelector !== undefined) updateData.submitButtonSelector = data.submitButtonSelector || null;
      if (data.isActive !== undefined) updateData.isActive = data.isActive;

      await db.update(websites).set(updateData).where(eq(websites.id, id));

      return { success: true };
    }),

  // Delete website (soft delete by setting inactive)
  delete: authedQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db
        .update(websites)
        .set({ isActive: false })
        .where(eq(websites.id, input.id));

      return { success: true };
    }),

  // Hard delete website
  hardDelete: authedQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.delete(websites).where(eq(websites.id, input.id));
      return { success: true };
    }),
});
