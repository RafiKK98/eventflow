# EventFlow Database Guide (Neon PostgreSQL + Drizzle ORM)

## Connection Architecture

EventFlow uses **Neon PostgreSQL** with two distinct connection variables stored in the root `.env` (never committed):

| Variable | Endpoint Type | Used By |
|---|---|---|
| `DATABASE_URL` | Neon pooled (`-pooler` host) | Runtime Next.js application (`src/server/db/index.ts`) |
| `DATABASE_URL_UNPOOLED` | Neon direct (unpooled host) | Drizzle Kit migrations (`drizzle.config.ts`) and admin verification |

> **Never prefix database URLs with `NEXT_PUBLIC_`.** Never log or commit connection strings.

## Driver Choice: `node-postgres` (`pg`)

EventFlow uses `drizzle-orm/node-postgres` with `pg.Pool` instead of a stateless HTTP driver (`neon-http`).

Rationale:
- M6 (reservations/inventory hold), M7 (atomic QR check-in), and M8 (transactional outbox) require **multi-statement PostgreSQL transactions** and **`SELECT ... FOR UPDATE` row-level locking**.
- Stateless HTTP drivers cannot safely maintain transactional row locks across multiple queries.
- Pool size is conservatively capped at `DB_POOL_MAX=5` (default) with `idleTimeoutMillis: 30000` and `connectionTimeoutMillis: 15000` to accommodate Neon idle-compute wakeups.

## Verified M0 Environment

- **Database name:** `neondb`
- **Schema:** `public`
- **Engine:** PostgreSQL `18.7`
- **Transaction support:** Verified on both pooled and direct endpoints via `pnpm db:verify`
- **Initial M0 migration applied:** `db/migrations/0000_bizarre_ezekiel_stane.sql` (`system_metadata` table)
- **M1 auth migration applied:** `db/migrations/0001_next_masked_marvel.sql` (`user`, `session`, `account`, `verification` tables with `UNIQUE("email")`, `UNIQUE("token")`, `user_role_check` constraint, FK cascades, and indexes on `session.user_id`, `account.user_id`, and `verification.identifier`)

## Migration Workflow

```powershell
# 1. Edit Drizzle schema files under db/schema/
# 2. Generate SQL migration
pnpm db:generate

# 3. Review the generated SQL under db/migrations/
# 4. Apply migrations using DATABASE_URL_UNPOOLED
pnpm db:migrate

# 5. Validate migration snapshots
pnpm db:check
```

### Safety Rules

- Do **not** run migrations automatically on app startup or on every CI build against production.
- Do **not** run destructive resets (`DROP TABLE`, `TRUNCATE`) without explicit approval.
- Use a separate Neon branch/database for automated integration tests and production.
- Note on SSL warning: `pg-connection-string` notes that `sslmode=require` is currently treated as `verify-full`. For explicit future compatibility, `sslmode=verify-full` can be used in `.env` connection strings when rotating or configuring new environments.
