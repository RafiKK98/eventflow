# EventFlow Architecture (M0 Foundation)

EventFlow is structured as a **full-stack Next.js App Router modular monolith**.

## Core Architectural Principles

1. **Single deployable web application** — UI, Server Components, Route Handlers, Server Actions, and domain logic live in one repository.
2. **Authoritative database** — Neon PostgreSQL stores all business state. RabbitMQ (M8) carries asynchronous work via a transactional outbox pattern.
3. **Strict server/client boundaries** — Modules under `src/server/` import `server-only` and must never be imported from Client Components.
4. **No local Docker requirement** — Local development uses Windows-native Node.js, pnpm, RabbitMQ, Jenkins, and hosted Neon PostgreSQL.

## Current M0 Directory Structure

```text
eventflow/
├── db/
│   ├── migrations/           # Committed Drizzle SQL migration files & snapshots
│   └── schema/               # Drizzle table definitions (M0: system_metadata)
├── docs/                     # Architecture, database, and tech stack docs
├── jenkins/                  # Native Windows Jenkins CI setup guide
├── scripts/
│   └── verify-db.ts          # Safe connectivity & transaction verifier (no secret output)
├── src/
│   ├── app/
│   │   ├── api/v1/health/    # GET /api/v1/health readiness endpoint
│   │   ├── error.tsx         # Route error boundary
│   │   ├── globals.css       # EventFlow Indigo & Violet design tokens (Tailwind v4)
│   │   ├── layout.tsx        # Root layout with Inter font & ThemeProvider
│   │   ├── loading.tsx       # Route loading skeleton
│   │   └── page.tsx          # M0 foundation Server Component page
│   ├── components/
│   │   ├── shared/           # EventFlowLogo, ThemeToggle, HealthCheckPanel
│   │   └── ui/               # Source-owned shadcn/ui primitives
│   ├── lib/
│   │   └── utils.ts          # cn() Tailwind class merging helper
│   ├── schemas/
│   │   └── env.ts            # Zod schemas for server & public env validation
│   └── server/
│       ├── db/index.ts       # server-only singleton pg Pool + Drizzle instance
│       └── env.ts            # server-only lazy env loader
├── tests/
│   ├── setup.ts              # Vitest + jest-dom setup
│   └── unit/                 # Env, health route, and UI component tests
├── drizzle.config.ts         # Drizzle Kit config using DATABASE_URL_UNPOOLED
├── Jenkinsfile               # Declarative PowerShell-compatible CI pipeline
├── next.config.ts            # standalone output + security headers
└── vitest.config.ts          # Vitest configuration
```

## Health Endpoint

`GET /api/v1/health` runs with `dynamic = "force-dynamic"` and executes `SELECT 1` through `pingDatabase()`.

- **Healthy (`200 OK`)**: `{ status: "ok", service: "eventflow", timestamp, checks: { database: "up" } }`
- **Degraded (`503 Service Unavailable`)**: `{ status: "degraded", service: "eventflow", timestamp, checks: { database: "down" } }`

No credentials, hostnames, connection strings, or internal error messages are returned.

## Security Headers

Configured in `next.config.ts`:
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `poweredByHeader: false`
