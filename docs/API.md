# EventFlow API Reference (M0–M1)

All custom endpoints live under `/api/v1`. Better Auth manages `/api/auth/*`.

## Health

### `GET /api/v1/health`
Public readiness probe. Checks PostgreSQL connectivity (`SELECT 1`) without exposing credentials or internals.

- `200 OK`: `{ "status": "ok", "service": "eventflow", "timestamp": "...", "checks": { "database": "up" } }`
- `503 Service Unavailable`: `{ "status": "degraded", "service": "eventflow", "timestamp": "...", "checks": { "database": "down" } }`

## Authentication (Better Auth)

Handled by `src/app/api/auth/[...all]/route.ts` with rate limiting and `Cache-Control: no-store`:

- `POST /api/auth/sign-up/email` — Register account (default role `ATTENDEE`, sends verification email).
- `POST /api/auth/sign-in/email` — Sign in with verified email and password.
- `POST /api/auth/sign-out` — Revoke active session.
- `GET /api/auth/verify-email` — Consume single-use verification token (1 hour expiry).
- `POST /api/auth/send-verification-email` — Rate-limited resend verification link.
- `POST /api/auth/request-password-reset` — Request password reset (generic response prevents account enumeration).
- `POST /api/auth/reset-password` — Consume single-use reset token and revoke existing sessions.
- `GET /api/auth/get-session` — Retrieve current database-backed session.

## Profile

### `GET /api/v1/me`
Requires valid session (`401` if unauthenticated). Always returns `Cache-Control: no-store`.

### `PATCH /api/v1/me`
Requires valid session (`401` if unauthenticated). Rate-limited per user.
Body (strict Zod schema — unknown/privileged fields rejected with `400`):

```json
{ "name": "Amina Rahman" }
```

## Admin (M1 Authorization Verification)

### `GET /api/v1/admin/overview`
Requires `PLATFORM_ADMIN` role (`401` if unauthenticated, `403` for non-admin roles). Returns `Cache-Control: no-store`.
