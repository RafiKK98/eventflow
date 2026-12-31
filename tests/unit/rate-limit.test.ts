import { describe, expect, it } from "vitest";
import { InMemoryRateLimiter, getClientKey } from "@/server/security/rate-limit";

describe("InMemoryRateLimiter", () => {
  it("allows requests within the limit and blocks excess requests", () => {
    const limiter = new InMemoryRateLimiter();
    const rule = { windowMs: 60_000, maxRequests: 2 };

    const first = limiter.check("login:user1", rule);
    const second = limiter.check("login:user1", rule);
    const third = limiter.check("login:user1", rule);

    expect(first.allowed).toBe(true);
    expect(first.remaining).toBe(1);
    expect(second.allowed).toBe(true);
    expect(second.remaining).toBe(0);
    expect(third.allowed).toBe(false);
    expect(third.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("does not trust forwarded IP headers when trustProxy is false", () => {
    const headers = new Headers({ "x-forwarded-for": "203.0.113.42" });
    expect(getClientKey(headers, false)).toBe("local");
    expect(getClientKey(headers, true)).toBe("203.0.113.42");
  });
});
