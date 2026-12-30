import { describe, expect, it, vi } from "vitest";

const pingDatabaseMock = vi.fn<() => Promise<boolean>>();

vi.mock("@/server/db", () => ({
  pingDatabase: () => pingDatabaseMock(),
}));

describe("GET /api/v1/health", () => {
  it("returns 200 ok when database ping succeeds", async () => {
    pingDatabaseMock.mockResolvedValueOnce(true);
    const { GET } = await import("@/app/api/v1/health/route");

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.status).toBe("ok");
    expect(body.service).toBe("eventflow");
    expect(body.checks.database).toBe("up");
    expect(typeof body.timestamp).toBe("string");
  });

  it("returns 503 degraded without leaking internal error details when database fails", async () => {
    pingDatabaseMock.mockRejectedValueOnce(new Error("password authentication failed for secret"));
    const { GET } = await import("@/app/api/v1/health/route");

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(body.status).toBe("degraded");
    expect(body.checks.database).toBe("down");
    expect(JSON.stringify(body)).not.toContain("secret");
    expect(JSON.stringify(body)).not.toContain("password");
  });
});
