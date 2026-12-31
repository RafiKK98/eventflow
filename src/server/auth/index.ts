import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import * as authSchema from "@db/schema/auth";
import { getDb } from "@/server/db";
import { getServerEnv } from "@/server/env";
import { sendPasswordResetEmailMessage, sendVerificationEmailMessage } from "@/server/mail";

function createAuth() {
  const env = getServerEnv();
  const isProd = env.NODE_ENV === "production";
  const baseUrl = env.BETTER_AUTH_URL ?? env.APP_URL;

  const secret = env.BETTER_AUTH_SECRET;
  if (!secret) {
    throw new Error(
      "BETTER_AUTH_SECRET is required at runtime. Set a 32+ character random secret in .env."
    );
  }

  return betterAuth({
    secret,
    baseURL: baseUrl,
    trustedOrigins: [baseUrl],
    database: drizzleAdapter(getDb(), {
      provider: "pg",
      schema: {
        user: authSchema.user,
        session: authSchema.session,
        account: authSchema.account,
        verification: authSchema.verification,
      },
    }),
    user: {
      additionalFields: {
        role: {
          type: "string",
          required: false,
          defaultValue: "ATTENDEE",
          // Critical security invariant: clients can NEVER set or modify `role`.
          input: false,
        },
      },
    },
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      minPasswordLength: 8,
      maxPasswordLength: 128,
      revokeSessionsOnPasswordReset: true,
      resetPasswordTokenExpiresIn: 60 * 60, // 1 hour
      async sendResetPassword({ user, url }) {
        await sendPasswordResetEmailMessage({
          to: user.email,
          name: user.name,
          resetUrl: url,
        });
      },
    },
    emailVerification: {
      sendOnSignUp: true,
      autoSignInAfterVerification: false,
      expiresIn: 60 * 60, // 1 hour
      async sendVerificationEmail({ user, url }) {
        await sendVerificationEmailMessage({
          to: user.email,
          name: user.name,
          verificationUrl: url,
        });
      },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7, // 7 days
      updateAge: 60 * 60 * 24, // refresh daily on active use
      cookieCache: {
        enabled: false, // strictly database-backed sessions
      },
    },
    advanced: {
      useSecureCookies: isProd,
      defaultCookieAttributes: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: isProd,
      },
    },
    plugins: [nextCookies()],
  });
}

type EventFlowAuth = ReturnType<typeof createAuth>;

declare global {
  var __eventflowAuth: EventFlowAuth | undefined;
}

/**
 * Lazily initializes the singleton Better Auth server instance so `next build`
 * can safely compile without requiring runtime secrets to be present.
 */
export function getAuth(): EventFlowAuth {
  if (!globalThis.__eventflowAuth) {
    globalThis.__eventflowAuth = createAuth();
  }
  return globalThis.__eventflowAuth;
}

export function resetAuthCacheForTests(): void {
  globalThis.__eventflowAuth = undefined;
}
