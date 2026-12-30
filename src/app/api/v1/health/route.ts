import { NextResponse } from "next/server";
import { pingDatabase } from "@/server/db";

export const dynamic = "force-dynamic";

/**
 * GET /api/v1/health
 * Verifies application readiness and database connectivity without exposing
 * credentials, connection strings, hostnames, or internal database errors.
 */
export async function GET() {
  const timestamp = new Date().toISOString();

  try {
    await pingDatabase();
    return NextResponse.json(
      {
        status: "ok",
        service: "eventflow",
        timestamp,
        checks: {
          database: "up",
        },
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      {
        status: "degraded",
        service: "eventflow",
        timestamp,
        checks: {
          database: "down",
        },
      },
      { status: 503 }
    );
  }
}
