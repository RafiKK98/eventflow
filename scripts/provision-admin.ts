import "dotenv/config";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { user as userTable } from "../db/schema/auth";

/**
 * Safe, explicit one-time CLI mechanism to promote an existing, email-verified
 * account to PLATFORM_ADMIN.
 *
 * Usage:
 *   $env:PROVISION_ADMIN_EMAIL = "admin@example.com"
 *   pnpm auth:provision-admin
 *
 * Never creates a default password and never promotes the first registrant.
 */
async function main() {
  const targetEmail = process.env.PROVISION_ADMIN_EMAIL?.trim().toLowerCase();
  const dbUrl = process.env.DATABASE_URL_UNPOOLED;

  if (!targetEmail) {
    throw new Error("PROVISION_ADMIN_EMAIL is required.");
  }
  if (!dbUrl) {
    throw new Error("DATABASE_URL_UNPOOLED is required.");
  }

  const pool = new Pool({ connectionString: dbUrl, max: 1, connectionTimeoutMillis: 15_000 });
  try {
    const db = drizzle(pool);
    const [existing] = await db
      .select({
        id: userTable.id,
        email: userTable.email,
        emailVerified: userTable.emailVerified,
        role: userTable.role,
      })
      .from(userTable)
      .where(eq(userTable.email, targetEmail));

    if (!existing) {
      throw new Error("Target account does not exist. Register and verify it first.");
    }
    if (!existing.emailVerified) {
      throw new Error("Target account email is not verified. Verify email before promoting.");
    }
    if (existing.role === "PLATFORM_ADMIN") {
      console.log("Account is already PLATFORM_ADMIN. No change made.");
      return;
    }

    await db
      .update(userTable)
      .set({ role: "PLATFORM_ADMIN", updatedAt: new Date() })
      .where(eq(userTable.id, existing.id));

    console.log("Successfully promoted verified account to PLATFORM_ADMIN.");
  } finally {
    await pool.end();
  }
}

main().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : "Failed to provision admin.";
  console.error(message);
  process.exit(1);
});
