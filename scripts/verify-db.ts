import "dotenv/config";
import { Pool } from "pg";

async function checkConnection(label: string, connectionString: string | undefined) {
  if (!connectionString) {
    throw new Error(`${label} is not configured.`);
  }

  const pool = new Pool({
    connectionString,
    max: 1,
    connectionTimeoutMillis: 15_000,
  });

  const client = await pool.connect();
  try {
    const info = await client.query<{
      db_name: string;
      pg_version: string;
      current_schema: string;
      server_time_utc: string;
    }>(`
      SELECT
        current_database() AS db_name,
        split_part(version(), ',', 1) AS pg_version,
        current_schema() AS current_schema,
        to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS server_time_utc
    `);

    const tables = await client.query<{ table_name: string }>(`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);

    // Verify transactional support (required for EventFlow reservations/locking)
    await client.query("BEGIN");
    await client.query("SELECT 1");
    await client.query("COMMIT");

    const row = info.rows[0];
    console.log(
      JSON.stringify({
        check: label,
        status: "ok",
        database: row?.db_name,
        schema: row?.current_schema,
        version: row?.pg_version,
        serverTimeUtc: row?.server_time_utc,
        publicTables: tables.rows.map((t) => t.table_name),
        transactionVerified: true,
      })
    );
  } finally {
    client.release();
    await pool.end();
  }
}

async function main() {
  await checkConnection("DATABASE_URL (pooled)", process.env.DATABASE_URL);
  await checkConnection("DATABASE_URL_UNPOOLED (direct)", process.env.DATABASE_URL_UNPOOLED);
}

main().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : "Unknown database verification error";
  console.error(`Database verification failed: ${message}`);
  process.exit(1);
});
