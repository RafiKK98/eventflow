import "server-only";

export interface RateLimitRule {
  windowMs: number;
  maxRequests: number;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  retryAfterSeconds: number;
}

export interface RateLimiter {
  check(key: string, rule: RateLimitRule): RateLimitResult;
  reset(): void;
}

interface Bucket {
  count: number;
  resetAt: number;
}

/**
 * Single-process in-memory rate limiter for M1 local development and tests.
 *
 * IMPORTANT: In-memory state is NOT shared across multiple application instances
 * or serverless workers. Replace this implementation behind the `RateLimiter`
 * interface with a shared store (e.g. Redis or PostgreSQL) before multi-instance
 * production deployment.
 */
export class InMemoryRateLimiter implements RateLimiter {
  private readonly buckets = new Map<string, Bucket>();

  check(key: string, rule: RateLimitRule): RateLimitResult {
    const now = Date.now();
    this.pruneExpired(now);

    const existing = this.buckets.get(key);
    if (!existing || existing.resetAt <= now) {
      this.buckets.set(key, { count: 1, resetAt: now + rule.windowMs });
      return {
        allowed: true,
        limit: rule.maxRequests,
        remaining: Math.max(0, rule.maxRequests - 1),
        retryAfterSeconds: Math.ceil(rule.windowMs / 1000),
      };
    }

    if (existing.count >= rule.maxRequests) {
      return {
        allowed: false,
        limit: rule.maxRequests,
        remaining: 0,
        retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
      };
    }

    existing.count += 1;
    return {
      allowed: true,
      limit: rule.maxRequests,
      remaining: Math.max(0, rule.maxRequests - existing.count),
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  reset(): void {
    this.buckets.clear();
  }

  private pruneExpired(now: number): void {
    if (this.buckets.size < 1000) return;
    for (const [key, bucket] of this.buckets) {
      if (bucket.resetAt <= now) {
        this.buckets.delete(key);
      }
    }
  }
}

export const AUTH_RATE_LIMITS = {
  signUp: { windowMs: 15 * 60 * 1000, maxRequests: 5 },
  signIn: { windowMs: 15 * 60 * 1000, maxRequests: 10 },
  forgotPassword: { windowMs: 15 * 60 * 1000, maxRequests: 5 },
  resetPassword: { windowMs: 15 * 60 * 1000, maxRequests: 10 },
  resendVerification: { windowMs: 15 * 60 * 1000, maxRequests: 3 },
  profileUpdate: { windowMs: 15 * 60 * 1000, maxRequests: 20 },
} as const satisfies Record<string, RateLimitRule>;

declare global {
  var __eventflowRateLimiter: RateLimiter | undefined;
}

export function getRateLimiter(): RateLimiter {
  if (!globalThis.__eventflowRateLimiter) {
    globalThis.__eventflowRateLimiter = new InMemoryRateLimiter();
  }
  return globalThis.__eventflowRateLimiter;
}

/**
 * Extracts a client identifier without trusting arbitrary forwarded headers
 * unless TRUST_PROXY=true is explicitly enabled for a known reverse proxy.
 */
export function getClientKey(headers: Headers, trustProxy: boolean): string {
  if (trustProxy) {
    const forwarded = headers.get("x-forwarded-for");
    if (forwarded) {
      const firstIp = forwarded.split(",")[0]?.trim();
      if (firstIp) return firstIp;
    }
    const realIp = headers.get("x-real-ip")?.trim();
    if (realIp) return realIp;
  }
  return "local";
}
