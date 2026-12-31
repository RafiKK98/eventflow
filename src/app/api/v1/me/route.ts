import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { user as userTable } from "@db/schema/auth";
import { updateProfileSchema } from "@/schemas/auth";
import { getDb } from "@/server/db";
import { AuthenticationError, requireAuth } from "@/server/auth/session";
import { AUTH_RATE_LIMITS, getRateLimiter } from "@/server/security/rate-limit";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const currentUser = await requireAuth(request.headers);
    return NextResponse.json(
      { user: currentUser },
      {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      }
    );
  } catch (error) {
    if (error instanceof AuthenticationError) {
      return NextResponse.json(
        { error: { code: error.code, message: error.message } },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
    }
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Unable to load profile." } },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const currentUser = await requireAuth(request.headers);

    const rate = getRateLimiter().check(
      `profile-update:${currentUser.id}`,
      AUTH_RATE_LIMITS.profileUpdate
    );
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: {
            code: "RATE_LIMITED",
            message: "Too many profile updates. Please try again shortly.",
          },
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(rate.retryAfterSeconds),
            "Cache-Control": "no-store",
          },
        }
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: { code: "INVALID_JSON", message: "Request body must be valid JSON." } },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    // Strict schema rejects any attempt to submit `role`, `emailVerified`, `id`, etc.
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid profile fields provided.",
            issues: parsed.error.issues.map((issue) => ({
              path: issue.path.join("."),
              message: issue.message,
            })),
          },
        },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const db = getDb();
    const [updated] = await db
      .update(userTable)
      .set({
        name: parsed.data.name,
        updatedAt: new Date(),
      })
      .where(eq(userTable.id, currentUser.id))
      .returning({
        id: userTable.id,
        name: userTable.name,
        email: userTable.email,
        emailVerified: userTable.emailVerified,
        role: userTable.role,
        image: userTable.image,
        createdAt: userTable.createdAt,
        updatedAt: userTable.updatedAt,
      });

    if (!updated) {
      return NextResponse.json(
        { error: { code: "NOT_FOUND", message: "User account not found." } },
        { status: 404, headers: { "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json(
      {
        user: {
          ...updated,
          createdAt: updated.createdAt.toISOString(),
          updatedAt: updated.updatedAt.toISOString(),
        },
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    if (error instanceof AuthenticationError) {
      return NextResponse.json(
        { error: { code: error.code, message: error.message } },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
    }
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Unable to update profile." } },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
