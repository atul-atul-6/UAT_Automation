import type { Context } from "hono";
import { setCookie } from "hono/cookie";
import { Session } from "@contracts/constants";
import { env } from "../lib/env";
import { getSessionCookieOptions } from "../lib/cookies";
import { signSessionToken } from "./session";
import { upsertUser } from "../queries/users";

/**
 * LOCAL DEV ONLY.
 * Replaces the Kimi OAuth round-trip with a fake, instant login so the app
 * can be run on a machine with no Kimi platform credentials.
 * Do NOT use this in any deployed/production environment.
 */
const DEV_UNION_ID = "local-dev-user";

export function createDevLoginHandler() {
  return async (c: Context) => {
    await upsertUser({
      unionId: DEV_UNION_ID,
      name: "Local Tester",
      email: "local@dev.test",
      avatar: null,
      lastSignInAt: new Date(),
    });

    const token = await signSessionToken({
      unionId: DEV_UNION_ID,
      clientId: env.appId || "local-dev",
    });

    const cookieOpts = getSessionCookieOptions(c.req.raw.headers);
    setCookie(c, Session.cookieName, token, {
      ...cookieOpts,
      maxAge: Session.maxAgeMs / 1000,
    });

    return c.redirect("/", 302);
  };
}
