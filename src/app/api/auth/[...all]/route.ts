import { NextRequest, NextResponse } from "next/server";
import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/server/auth";
import { getServerEnv } from "@/server/env";
import {
  AUTH_RATE_LIMITS,
  getClientKey,
  getRateLimiter,
  type RateLimitRule,
} from "@/server/security/rate-limit";

export const dynamic = "force-dynamic";

function resolveRateLimitRule(pathname: string): { bucket: string; rule: RateLimitRule } | null {
  if (pathname.endsWith("/sign-up/email")) {
    return { bucket: "sign-up", rule: AUTH_RATE_LIMITS.signUp };
  }
  if (pathname.endsWith("/sign-in/email")) {
    return { bucket: "sign-in", rule: AUTH_RATE_LIMITS.signIn };
  }
  if (pathname.endsWith("/request-password-reset") || pathname.endsWith("/forget-password")) {
    return { bucket: "forgot-password", rule: AUTH_RATE_LIMITS.forgotPassword };
  }
  if (pathname.endsWith("/reset-password")) {
    return { bucket: "reset-password", rule: AUTH_RATE_LIMITS.resetPassword };
  }
  if (pathname.endsWith("/send-verification-email")) {
    return { bucket: "resend-verification", rule: AUTH_RATE_LIMITS.resendVerification };
  }
  return null;
}

export async function GET(request: NextRequest) {
  const { GET: authGet } = toNextJsHandler(getAuth());
  const response = await authGet(request);
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export async function POST(request: NextRequest) {
  const env = getServerEnv();
  const limitConfig = resolveRateLimitRule(request.nextUrl.pathname);

  if (limitConfig) {
    const clientKey = getClientKey(request.headers, env.TRUST_PROXY);
    const result = getRateLimiter().check(
      `auth:${limitConfig.bucket}:${clientKey}`,
      limitConfig.rule
    );

    if (!result.allowed) {
      return NextResponse.json(
        {
          error: {
            code: "RATE_LIMITED",
            message: "Too many attempts. Please wait before trying again.",
          },
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(result.retryAfterSeconds),
            "Cache-Control": "no-store",
          },
        }
      );
    }
  }

  const { POST: authPost } = toNextJsHandler(getAuth());
  const response = await authPost(request);
  response.headers.set("Cache-Control", "no-store");
  return response;
}
