import "server-only";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "@db/schema";
import { getServerEnv } from "@/server/env";

declare global {
  var __eventflowPgPool: Pool | undefined;
}

/**
 * Creates or reuses a conservative singleton PostgreSQL Pool connected via
 * Neon's pooled `DATABASE_URL` string.
 *
 * Uses `node-postgres` (`pg`) rather than a stateless HTTP driver so that
 * multi-statement transactions and `SELECT ... FOR UPDATE` row locks work
 * reliably across reservation, inventory, check-in, and outbox workflows.
 */
function getPool(): Pool {
  if (!globalThis.__eventflowPgPool) {
    const env = getServerEnv();
    globalThis.__eventflowPgPool = new Pool({
      connectionString: env.DATABASE_URL,
      max: env.DB_POOL_MAX,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 15_000,
    });
  }
  return globalThis.__eventflowPgPool;
}

export function getDb(): NodePgDatabase<typeof schema> {
  return drizzle(getPool(), { schema });
}

export async function pingDatabase(): Promise<boolean> {
  const pool = getPool();
  const client = await pool.connect();
  try {
    await client.query("SELECT 1");
    return true;
  } finally {
    client.release();
  }
}

export type EventFlowDatabase = NodePgDatabase<typeof schema>;
