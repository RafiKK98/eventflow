# EventFlow Authentication & Security Guide (M1)

EventFlow uses **Better Auth (`1.7.32`)** as its sole authentication system, integrated with Next.js App Router, Drizzle ORM, and Neon PostgreSQL.

## Architecture & Key Decisions

- **Server config:** `src/server/auth/index.ts` (`import "server-only"`)
- **Client helper:** `src/lib/auth-client.ts` (`better-auth/react`)
- **Auth API handler:** `src/app/api/auth/[...all]/route.ts` (rate-limited wrapper around `toNextJsHandler`)
- **Authorization helpers:** `src/server/auth/session.ts` (`getCurrentSession`, `getCurrentUser`, `requireAuth`, `requireRole`)
- **Database tables:** `user`, `session`, `account`, `verification` in `db/schema/auth.ts`
- **No custom JWTs, no second auth library, no `localStorage` tokens.**

## Sessions & Cookies

- Sessions are **strictly database-backed** (`cookieCache: { enabled: false }`).
- Session lifetime: 7 days, refreshed daily on active use.
- Cookies: `HttpOnly`, `SameSite=Lax`, `Path=/`, and `Secure` enabled automatically when `NODE_ENV=production`.
- Logout revokes the active session row server-side.
- Password reset automatically revokes all existing sessions (`revokeSessionsOnPasswordReset: true`).

## Global Platform Roles

Defined in `src/schemas/auth.ts` and enforced by a PostgreSQL `CHECK` constraint on `user.role`:
- `PLATFORM_ADMIN`
- `ORGANIZER`
- `EVENT_MANAGER`
- `CHECK_IN_STAFF`
- `ATTENDEE` (default for all public registrations)

### Preventing Role Escalation

- Better Auth configures `role` with `input: false`, so clients cannot pass `role` during registration or profile updates.
- `PATCH /api/v1/me` uses `updateProfileSchema.strict()`, accepting only `name` and rejecting `role`, `emailVerified`, `id`, or `email`.
- No default admin user is seeded and the first registrant is never promoted.

### Safe Platform Admin Provisioning

To promote an existing, email-verified user to `PLATFORM_ADMIN`:

```powershell
$env:PROVISION_ADMIN_EMAIL = "admin@example.com"
pnpm auth:provision-admin
```

The script requires `DATABASE_URL_UNPOOLED`, refuses to run if the user does not exist or has an unverified email, and is idempotent.

## Local / Test Email Transport

No paid email provider or Docker mail container is required for M1.

- **Local development (`MAIL_TRANSPORT=local-file`):** Captured messages are appended to `.eventflow-mail/outbox.jsonl` (gitignored). Inspect recent messages with:
  ```powershell
  pnpm mail:list
  ```
- **Automated tests (`NODE_ENV=test` / `MAIL_TRANSPORT=memory`):** Messages are stored in memory only and never sent to external recipients.
- **Production:** Configure a real provider adapter behind `MailTransport` (`src/server/mail/index.ts`) and supply `MAIL_PROVIDER_API_KEY`. The fallback `log` transport logs metadata only (never verification/reset links or tokens).

## Rate Limiting

Implemented in `src/server/security/rate-limit.ts` behind a `RateLimiter` interface:

| Operation | Limit |
|---|---|
| Sign up | 5 requests / 15 min |
| Sign in | 10 requests / 15 min |
| Forgot password | 5 requests / 15 min |
| Reset password | 10 requests / 15 min |
| Resend verification | 3 requests / 15 min |
| Profile update (`PATCH /api/v1/me`) | 20 requests / 15 min per user |

> **Limitation:** `InMemoryRateLimiter` is single-process only. Replace it with a distributed store (e.g., Redis or PostgreSQL) before multi-instance production deployment.

## Deferred Work

- Email address change with re-verification (post-M1).
- Avatar uploads (requires a storage abstraction in a later milestone).
- Organization-level RBAC and memberships (M2).
- Asynchronous RabbitMQ email delivery (M8).
