import { NextRequest, NextResponse } from "next/server";
import { AuthenticationError, AuthorizationError, requireRole } from "@/server/auth/session";

export const dynamic = "force-dynamic";

/**
 * Minimal M1 protected endpoint demonstrating server-side PLATFORM_ADMIN
 * authorization via `requireRole`. Full platform analytics belong to M9.
 */
export async function GET(request: NextRequest) {
  try {
    const admin = await requireRole(["PLATFORM_ADMIN"], request.headers);
    return NextResponse.json(
      {
        status: "ok",
        role: admin.role,
        message: "Platform admin access verified.",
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
    if (error instanceof AuthorizationError) {
      return NextResponse.json(
        { error: { code: error.code, message: error.message } },
        { status: 403, headers: { "Cache-Control": "no-store" } }
      );
    }
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Unable to verify access." } },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
