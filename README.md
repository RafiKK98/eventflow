# EventFlow

EventFlow is a full-stack event discovery, reservation, ticketing, and check-in platform built as a **Next.js App Router modular monolith** with **Neon PostgreSQL**, **RabbitMQ**, and **Jenkins CI**.

> **Local development runs natively on Windows** with Node.js, pnpm, Neon PostgreSQL, RabbitMQ/Erlang, and Jenkins. **No local Docker or Docker Compose is required.** Docker is reserved for remote Linux production builds at M10.

## Current Milestone

**M0 — Repository, Next.js foundation, Neon PostgreSQL, and CI** (complete pending user approval and Jenkins job hookup).

- Next.js App Router + strict TypeScript
- Tailwind CSS v4 + customized shadcn/ui (EventFlow Indigo & Violet design system, light/dark themes)
- Drizzle ORM (`node-postgres` / `pg` driver) + Drizzle Kit connected to Neon PostgreSQL
- Server-only environment validation and database module (`server-only`)
- Health endpoint at `GET /api/v1/health`
- Native Windows RabbitMQ 4.4.2 + Erlang OTP 29 with management plugin and `eventflow` vhost
- PowerShell-compatible `Jenkinsfile` for native Windows Jenkins CI

## Prerequisites (Windows)

- Node.js (pinned in `.nvmrc`: `26.13.1`)
- pnpm (`12.25.1`)
- Git for Windows
- Existing Neon PostgreSQL database (`DATABASE_URL` pooled + `DATABASE_URL_UNPOOLED` direct)
- Native Windows Erlang OTP + RabbitMQ Server (`4.4.2`)
- Native Windows Jenkins (`http://localhost:8080`)

## Quick Start

```powershell
# 1. Install dependencies from the committed lockfile
pnpm install --frozen-lockfile

# 2. Configure environment variables (copy placeholders and fill in values)
Copy-Item .env.example .env

# 3. Verify Neon pooled & direct connectivity
pnpm db:verify

# 4. Run Drizzle migrations (uses DATABASE_URL_UNPOOLED)
pnpm db:migrate

# 5. Start the development server
pnpm dev
```

Open `http://localhost:3000`.

## Available Scripts

| Command | Purpose |
|---|---|
| `pnpm dev` | Start Next.js development server at `http://localhost:3000` |
| `pnpm build` | Build production standalone bundle |
| `pnpm start` | Start production Next.js server |
| `pnpm lint` | Run ESLint |
| `pnpm format` | Format code with Prettier |
| `pnpm format:check` | Verify Prettier formatting |
| `pnpm typecheck` | Run TypeScript strict checks (`tsc --noEmit`) |
| `pnpm test` | Run Vitest in watch mode |
| `pnpm test:run` | Run Vitest test suite once |
| `pnpm db:generate` | Generate Drizzle SQL migrations |
| `pnpm db:migrate` | Apply Drizzle migrations via `DATABASE_URL_UNPOOLED` |
| `pnpm db:check` | Validate Drizzle migration snapshots |
| `pnpm db:verify` | Verify Neon pooled & direct connectivity (no secrets printed) |
| `pnpm db:studio` | Open Drizzle Studio |

## Documentation

- [Project Plan](./project_plan.md)
- [Tech Stack & Versions](./docs/TECH_STACK.md)
- [Architecture](./docs/ARCHITECTURE.md)
- [Database & Neon Guide](./docs/DATABASE.md)
- [Jenkins CI Guide](./jenkins/README.md)
