import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const getSessionMock = vi.fn();

vi.mock("@/server/auth", () => ({
  getAuth: () => ({
    api: {
      getSession: getSessionMock,
    },
  }),
}));

vi.mock("next/headers", () => ({
  headers: async () => new Headers(),
}));

const dbUpdateMock = vi.fn();
vi.mock("@/server/db", () => ({
  getDb: () => ({
    update: dbUpdateMock,
  }),
}));

describe("server authorization helpers and protected API routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects unauthenticated requests to GET /api/v1/me with 401 and no-store", async () => {
    getSessionMock.mockResolvedValueOnce(null);
    const { GET } = await import("@/app/api/v1/me/route");
    const request = new NextRequest("http://localhost:3000/api/v1/me");

    const response = await GET(request);
    expect(response.status).toBe(401);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });

  it("rejects role escalation attempts on PATCH /api/v1/me with 400", async () => {
    getSessionMock.mockResolvedValueOnce({
      user: {
        id: "user-1",
        name: "Attendee User",
        email: "attendee@example.com",
        emailVerified: true,
        role: "ATTENDEE",
        image: null,
        createdAt: new Date("2026-12-01T00:00:00Z"),
        updatedAt: new Date("2026-12-01T00:00:00Z"),
      },
    });
    const { PATCH } = await import("@/app/api/v1/me/route");
    const request = new NextRequest("http://localhost:3000/api/v1/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Hacker", role: "PLATFORM_ADMIN" }),
    });

    const response = await PATCH(request);
    expect(response.status).toBe(400);
    expect(dbUpdateMock).not.toHaveBeenCalled();
  });

  it("rejects ATTENDEE on GET /api/v1/admin/overview with 403", async () => {
    getSessionMock.mockResolvedValueOnce({
      user: {
        id: "user-1",
        name: "Attendee User",
        email: "attendee@example.com",
        emailVerified: true,
        role: "ATTENDEE",
        image: null,
        createdAt: new Date("2026-12-01T00:00:00Z"),
        updatedAt: new Date("2026-12-01T00:00:00Z"),
      },
    });
    const { GET } = await import("@/app/api/v1/admin/overview/route");
    const request = new NextRequest("http://localhost:3000/api/v1/admin/overview");

    const response = await GET(request);
    expect(response.status).toBe(403);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });

  it("allows PLATFORM_ADMIN on GET /api/v1/admin/overview with 200", async () => {
    getSessionMock.mockResolvedValueOnce({
      user: {
        id: "admin-1",
        name: "Admin User",
        email: "admin@example.com",
        emailVerified: true,
        role: "PLATFORM_ADMIN",
        image: null,
        createdAt: new Date("2026-12-01T00:00:00Z"),
        updatedAt: new Date("2026-12-01T00:00:00Z"),
      },
    });
    const { GET } = await import("@/app/api/v1/admin/overview/route");
    const request = new NextRequest("http://localhost:3000/api/v1/admin/overview");

    const response = await GET(request);
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.role).toBe("PLATFORM_ADMIN");
  });
});
