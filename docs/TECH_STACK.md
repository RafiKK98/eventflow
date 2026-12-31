# EventFlow Tech Stack & Pinned Versions

Recorded at **M0 initialization**. Do not blindly upgrade major versions during milestone implementation.

## Core Runtime & Framework

| Area | Package / Tool | Exact Version | Notes |
|---|---|---|---|
| Runtime | Node.js | `26.13.1` | Pinned in `.nvmrc` |
| Package manager | pnpm | `12.25.1` | Pinned in `package.json#packageManager`, frozen lockfile in CI |
| Full-stack framework | `next` | `16.5.3` | App Router, `output: "standalone"` |
| UI library | `react` / `react-dom` | `19.3.1` | Compatible with Next.js 16.5 |
| Language | `typescript` | `5.9.3` | Pinned `<6.1.0` per `eslint-config-next@16.5.3` peer dependency |
| Styling | `tailwindcss` / `@tailwindcss/postcss` | `4.3.5` | CSS-first `@theme inline` tokens |
| Animations | `tw-animate-css` | `1.5.0` | Tailwind v4-compatible animations |
| Theme switching | `next-themes` | `0.4.6` | Light/dark/system mode |
| UI primitives | `@radix-ui/react-slot` | `1.5.6` | Source-owned shadcn/ui base |
| Class utilities | `class-variance-authority` / `clsx` / `tailwind-merge` | `0.7.1` / `2.1.1` / `3.7.3` | Variant & class merging |
| Icons | `lucide-react` | `1.97.0` | Consistent vector icons |

## Database & Validation

| Area | Package / Tool | Exact Version | Notes |
|---|---|---|---|
| Database | Neon PostgreSQL | PostgreSQL `18.7` | Pooled runtime + direct unpooled migrations |
| ORM | `drizzle-orm` | `0.45.4` | `node-postgres` (`pg`) driver for full transaction & row-lock support |
| PostgreSQL driver | `pg` | `8.23.1` | Supports multi-statement transactions and `SELECT ... FOR UPDATE` |
| Migration CLI | `drizzle-kit` | `0.31.11` | Reads `DATABASE_URL_UNPOOLED` from environment |
| Validation | `zod` | `4.6.7` | Env validation and trust-boundary schemas |
| Env loader (CLI) | `dotenv` | `18.0.10` | Used by `drizzle.config.ts` and `scripts/verify-db.ts` |
| Boundary guard | `server-only` | `0.0.1` | Prevents accidental imports of DB/secrets into Client Components |

## Testing, Linting & Formatting

| Area | Package / Tool | Exact Version | Notes |
|---|---|---|---|
| Test runner | `vitest` | `5.1.2` | Unit, route handler, and component tests |
| Component testing | `@testing-library/react` / `@testing-library/jest-dom` | `16.3.3` / `8.0.0` | DOM assertions with `jsdom` `31.3.0` |
| Linter | `eslint` / `eslint-config-next` | `9.39.5` / `16.5.3` | Pinned ESLint 9 to satisfy plugin peer deps |
| Formatter | `prettier` / `prettier-plugin-tailwindcss` | `3.10.3` / `0.8.1` | Automatic Tailwind class sorting |
| TS script runner | `tsx` | `4.23.18` | Runs `scripts/verify-db.ts` and future workers |

## Native Local Services (Windows)

| Service | Version | Endpoint | Notes |
|---|---|---|---|
| Erlang OTP | `29` | — | Prerequisite for RabbitMQ |
| RabbitMQ Server | `4.4.2` | `127.0.0.1:5672` / `http://localhost:15672` | Management plugin enabled; `eventflow` & `eventflow_test` vhosts |
| Jenkins | Installed service (`C:\Jenkins`) | `http://localhost:8080` | PowerShell-compatible native Windows execution |

## M0 Authentication Library Evaluation (Decision for M1)

**Status:** Evaluated in M0; **implementation deferred to M1**.

| Criterion | **Better Auth** (Recommended) | Auth.js (NextAuth v5) |
|---|---|---|
| TypeScript & Drizzle integration | First-class Drizzle adapter with clean schema generation for PostgreSQL | Adapter works, but v5 migration ergonomics and beta/release history add friction |
| Database-backed sessions | Built-in, straightforward session revocation and cookie handling | Defaults often steer toward JWTs unless carefully configured |
| Email verification & password reset | Built-in workflows with pluggable mail adapter | Requires custom token/email plumbing |
| RBAC / organization extensibility | Official organization & role plugins aligned with EventFlow M2 | Requires manual modeling |
| Next.js App Router support | Native Route Handler & Server Component helpers | Supported, with slightly more config boilerplate |

**Decision:** Selected **Better Auth (`1.7.32`)** and implemented in M1 with `react-hook-form` (`7.94.0`), `@hookform/resolvers` (`7.1.2`), and `@radix-ui/react-label` (`2.1.23`). See [AUTHENTICATION.md](./AUTHENTICATION.md).
