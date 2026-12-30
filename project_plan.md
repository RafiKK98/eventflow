# EventFlow --- Project Plan

> **Purpose:** This document is the implementation source of truth for
> Antigravity and contributors.
>
> **Product:** EventFlow --- a full-stack event discovery, reservation,
> ticketing, and check-in platform.
>
> **Development environment:** Windows with Node.js/pnpm, Neon PostgreSQL, and native RabbitMQ/Jenkins. Do not require Docker for local development.
>
> **Delivery approach:** Milestone-based implementation with Jenkins CI
> established in M0 and maintained throughout.

------------------------------------------------------------------------

## 1. Project vision

EventFlow is a SaaS-style event management platform with three user
experiences:

1.  **Public and attendee experience:** Discover events, view event
    details, reserve tickets, complete a simulated checkout, and access
    digital tickets.
2.  **Organizer workspace:** Manage organizations, teams, events, ticket
    types, reservations, and analytics.
3.  **Check-in workspace:** Allow authorized event staff to validate
    tickets and record attendance.

The project should demonstrate production-minded full-stack engineering,
relational data modeling, concurrency control, asynchronous processing,
automated testing, and CI/CD.

### Primary goals

-   Build a maintainable full-stack Next.js modular monolith using the App Router.
-   Use TypeScript across the application and keep UI, server logic, and workers in one repository.
-   Use Neon-hosted PostgreSQL as the primary persistent database.
-   Use RabbitMQ for meaningful asynchronous workflows.
-   Establish Jenkins CI from the first milestone, not at the end.
-   Develop locally on Windows using the pinned Node.js/pnpm toolchain, Neon PostgreSQL, and native Windows services.
-   Provide Dockerfiles and deployment assets for remote Linux image builds and production deployment only; Docker is not part of local development.
-   Maintain automated tests and documentation throughout
    implementation.

### Explicit non-goals for the initial release

-   Real payment gateway integration.
-   Refund processing.
-   Microservices.
-   Native mobile applications.
-   Live chat.
-   WebSocket-based real-time updates.
-   Multi-currency accounting.
-   AI recommendations.
-   Multi-region deployment.

Use a simulated checkout. Do not collect or store real payment-card
data.

------------------------------------------------------------------------

## 2. Technology stack

Use compatible, stable releases at project initialization. Do not blindly upgrade major versions during milestone implementation. Record exact versions in the repository and update this plan if a deliberate version change is required.

| Area | Technology |
|---|---|
| Full-stack framework | Next.js App Router (React Server Components and Client Components where appropriate) |
| Language | TypeScript, strict mode |
| Runtime/package manager | Node.js LTS pinned in `.nvmrc`; pnpm with committed lockfile |
| UI | shadcn/ui, Radix UI primitives, Tailwind CSS |
| Icons | Lucide React |
| Routing | Next.js App Router; do not add React Router |
| Server state/data fetching | Server Components for initial reads; TanStack Query only for client-side server state that benefits from it |
| Client state | Zustand only where genuinely needed |
| Forms | React Hook Form |
| Validation | Zod at all trust boundaries; shared schemas where practical |
| Database | Neon PostgreSQL |
| ORM/query layer | Drizzle ORM with `pg` driver; use parameterized SQL/Drizzle and explicit transactions for critical workflows |
| Database migrations | Drizzle Kit; direct Neon connection for migrations |
| Authentication | Evaluate Better Auth and Auth.js at M0; select one after verifying current Next.js, Neon, session, email verification, and RBAC compatibility. Prefer database-backed sessions and secure cookies. Record the decision before M1. |
| Authorization | Server-side authorization helpers and policies; organization/event scoping enforced in every server operation |
| Background broker | RabbitMQ |
| RabbitMQ client | `amqplib` or another actively maintained Node-compatible client verified at M0 |
| Background workers | Separate Node worker entrypoints in the same monorepo; not Next.js request handlers |
| Email | Provider adapter with local log/test transport; secrets server-only |
| Charts | Recharts |
| Dates/time zones | Day.js plus IANA time-zone support |
| Server tests | Vitest or Jest for unit/integration tests; Playwright for critical browser flows |
| UI tests | Vitest + React Testing Library |
| Browser E2E | Playwright |
| Lint/format | ESLint + Prettier |
| Type checking | `tsc --noEmit` |
| API | Next.js Route Handlers under `/api/v1`; Server Actions may be used for same-app mutations where appropriate |
| API documentation | OpenAPI generated/maintained for externally consumed Route Handler endpoints |
| CI/CD | Jenkins |
| Source control / image registry | GitHub + GitHub Container Registry (GHCR) |
| Local development | Windows, Node.js, pnpm, Neon, native RabbitMQ, native Jenkins |
| Production serving | Next.js Node runtime using standalone output; reverse proxy/HTTPS at deployment edge |
| Production packaging | Docker images built on remote Linux only |

### Version-selection and compatibility rules

At M0:

1. Select a currently supported Next.js release and compatible React version; record exact versions.
2. Select a supported Node.js LTS version and pin it in `.nvmrc`.
3. Use pnpm and commit `pnpm-lock.yaml`; use frozen-lockfile installs in CI.
4. Verify Drizzle ORM, Drizzle Kit, `pg`, and Neon pooled/direct connection behavior against the chosen versions.
5. Use a Neon pooled connection string for normal runtime traffic and a direct connection string for migrations/admin tasks where required. Keep both server-only.
6. Verify the chosen auth library's current Next.js App Router and PostgreSQL adapter support before adopting it.
7. Verify the RabbitMQ client and worker approach on native Windows and on the intended Linux production runtime.
8. Pin dependencies through lockfiles and record versions in `docs/TECH_STACK.md`.

Do not assume that a library's old examples or APIs match the selected major versions. Consult current official documentation during M0 and document the exact implementation decisions.

## 3. Product design direction

### Visual identity

Create a premium, polished event-management SaaS interface named
**EventFlow**.

**Theme direction: Indigo & Violet**

-   Primary accent: indigo/violet.
-   Background: soft neutral gray in light mode; deep neutral in dark
    mode.
-   Surfaces: white/neutral elevated surfaces in light mode.
-   Text: high-contrast slate/neutral.
-   Borders: subtle neutral borders.
-   Semantic colors: emerald for success, amber for warning, rose/red
    for errors.
-   Typography: Inter or another carefully selected readable sans-serif.
-   Icons: Lucide.
-   Radius: generally 10--14px, consistently applied.
-   Support light and dark themes.

### Design requirements

-   Do not leave the default shadcn theme uncustomized.
-   Define semantic CSS variables and a coherent design-token system.
-   Use shadcn components as source-owned primitives; customize them
    consistently.
-   Build reusable page layouts, navigation, forms, tables, dialogs,
    dropdowns, tabs, badges, cards, and feedback states.
-   Organizer workspace should use a responsive sidebar layout.
-   Public discovery pages should feel like a polished event
    marketplace, not an admin dashboard.
-   Check-in interface should be optimized for quick use on a laptop or
    tablet.
-   Include loading skeletons, empty states, error states, confirmation
    dialogs, and toast feedback.
-   Ensure keyboard accessibility, focus visibility, semantic markup,
    and responsive behavior.
-   Avoid excessive gradients, excessive card nesting, and decorative UI
    without purpose.

### Main frontend shells

1.  Public shell: landing page, event discovery, event detail,
    authentication.
2.  Attendee shell: bookings, tickets, profile, notifications.
3.  Organizer shell: dashboard, events, tickets, reservations, team,
    reports, settings.
4.  Check-in shell: assigned events, scanner, manual lookup, check-in
    results.
5.  Admin shell: platform overview and moderation/management.

------------------------------------------------------------------------

## 4. Architecture

Use a **full-stack Next.js modular monolith**. Do not split the product into microservices.

- One Next.js application using the App Router.
- One Neon PostgreSQL database (with separate branches/databases for development, testing, and production as appropriate).
- Server Components for server-rendered reads and page composition.
- Client Components only for browser interactions that require state, effects, camera access, or browser APIs.
- Route Handlers for versioned HTTP endpoints and integrations.
- Server Actions for suitable same-application mutations, with the same validation, authorization, and domain-service rules as Route Handlers.
- Shared domain/application modules called by Server Actions, Route Handlers, and background workers.
- RabbitMQ-backed worker process(es) in the same repository, deployed as separate processes/services.
- The Next.js application is the application in one deployable monolith; do not create a separate backend service or separately deployed SPA.

### Request and processing flow

1. Browser requests a Next.js route.
2. Server Components load data through server-only application/query modules.
3. Client Components handle interactive UI and call Server Actions or Route Handlers.
4. Server-side code authenticates the session, validates input, authorizes access, and invokes domain operations.
5. Drizzle/parameterized SQL writes authoritative business state to Neon PostgreSQL.
6. Important asynchronous side effects are recorded in an outbox row in the same PostgreSQL transaction.
7. An outbox publisher sends messages to RabbitMQ.
8. Dedicated Node worker processes consume notifications, ticket issuance, reminders, and reports.
9. Consumers are idempotent and acknowledge messages only after successful processing.

### Server/client boundaries

- Never import database clients, secrets, auth internals, or RabbitMQ clients into Client Components.
- Mark server-only modules with the framework's server-only guard where appropriate.
- Never expose Neon connection strings, auth secrets, RabbitMQ credentials, or private provider keys through `NEXT_PUBLIC_*`.
- Treat every Server Action as a public-facing mutation boundary: authenticate, validate, authorize, and rate-limit as appropriate.
- Route Handler and Server Action code must call shared domain services rather than duplicating business logic.
- Do not use Server Actions as a substitute for a documented API when an endpoint is consumed externally or by workers/integrations.
- Use caching deliberately. User-specific, reservation, inventory, and authorization-sensitive data must not be accidentally shared through static or cross-request caches.
- Document cache/revalidation rules for public event pages and organizer dashboards.

### Repository layout

Use this as the target structure. Follow current Next.js conventions and adjust names where required by the selected release; do not fight framework conventions.

```text
eventflow/
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   ├── (auth)/
│   │   ├── (attendee)/
│   │   ├── (organizer)/
│   │   ├── (check-in)/
│   │   ├── (admin)/
│   │   └── api/v1/
│   ├── components/
│   │   ├── ui/
│   │   └── shared/
│   ├── features/
│   │   ├── auth/
│   │   ├── organizations/
│   │   ├── events/
│   │   ├── tickets/
│   │   ├── reservations/
│   │   ├── check-in/
│   │   ├── notifications/
│   │   └── analytics/
│   ├── server/
│   │   ├── auth/
│   │   ├── db/
│   │   ├── domain/
│   │   ├── services/
│   │   ├── repositories/
│   │   ├── messaging/
│   │   └── security/
│   ├── lib/
│   ├── hooks/
│   ├── schemas/
│   ├── stores/
│   └── types/
├── workers/
│   ├── outbox-publisher.ts
│   ├── notifications.worker.ts
│   ├── tickets.worker.ts
│   ├── reminders.worker.ts
│   └── reports.worker.ts
├── db/
│   ├── schema/
│   ├── migrations/
│   └── seed/
├── public/
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── infrastructure/
│   ├── Dockerfile
│   └── nginx/
├── jenkins/
│   └── README.md
├── docs/
│   ├── ARCHITECTURE.md
│   ├── DATABASE.md
│   ├── API.md
│   ├── RABBITMQ.md
│   ├── DEPLOYMENT.md
│   └── TECH_STACK.md
├── Jenkinsfile
├── drizzle.config.ts
├── next.config.ts
├── package.json
├── pnpm-lock.yaml
├── .nvmrc
├── .gitignore
├── README.md
└── project_plan.md
```

### Server conventions

- Keep Route Handlers thin.
- Keep Server Actions thin and treat them as untrusted public entry points.
- Use Zod schemas for all external input and environment validation.
- Put business rules in domain/application services, not page components or route files.
- Use repositories/query modules for database access where they add clarity; avoid unnecessary abstraction around simple Drizzle queries.
- Use explicit database transactions for multi-step business operations.
- Use raw parameterized SQL or Drizzle's supported locking features for row-level locking; verify generated SQL and Neon compatibility.
- Use enums or validated string unions for finite states, with database constraints where practical.
- Centralize authorization checks and enforce them on the server for every protected operation.
- Return consistent API error structures from Route Handlers.
- Never trust browser-provided user IDs, roles, prices, inventory, totals, or permissions.

### Frontend conventions

- Organize by feature/domain.
- Keep shadcn primitives in `components/ui` and application-level components in `components/shared`.
- Prefer Server Components for read-heavy pages and initial data loading.
- Add `"use client"` only to components that require client-side interaction.
- Use TanStack Query only where client cache, polling, optimistic updates, or repeated client fetching genuinely help.
- Use Zustand only for genuinely shared client-only state.
- Use React Hook Form + Zod for complex forms; native/server validation still remains authoritative.
- Avoid giant components and giant global stores.
- Keep TypeScript strict; avoid `any`.
- Use route-level loading/error boundaries and accessible loading, empty, and failure states.

## 5. Roles and authorization

The platform has five roles. Role names alone are not sufficient for
authorization: resource ownership, organization membership, and event
assignment must also be checked.

  -----------------------------------------------------------------------
  Role                                Capabilities
  ----------------------------------- -----------------------------------
  Platform Admin                      Manage platform users,
                                      organizations, events, and
                                      platform-level activity

  Organizer                           Manage their organization, team,
                                      events, ticket types, reservations,
                                      and analytics

  Event Manager                       Manage explicitly assigned events
                                      and their permitted operations

  Check-in Staff                      Access assigned events and
                                      validate/check in tickets

  Attendee                            Discover events, create and manage
                                      their own reservations, and access
                                      their own tickets
  -----------------------------------------------------------------------

### Authorization rules

-   Platform Admin has platform-level permissions.
-   Organizer access is scoped to organizations they own or are
    authorized to manage.
-   Event Manager access is scoped to assigned events.
-   Check-in Staff access is scoped to assigned events and check-in
    operations.
-   Attendees can only view and manage their own reservations and
    tickets.
-   Every protected backend operation must enforce authorization.
-   Frontend route guards and hidden controls are UX only, never
    security boundaries.
-   Add tests for cross-organization and cross-user access attempts.

An account may participate in more than one organization. Model
organization membership roles separately from global platform roles.

------------------------------------------------------------------------

## 6. Functional modules

### 6.1 Authentication and user management

Features:

- Registration and login.
- Logout and session revocation.
- Email verification.
- Password reset.
- Profile editing.
- Avatar upload.
- Global platform roles.
- Organization memberships.
- Secure session handling.

Authentication implementation:

- At M0, evaluate Better Auth and Auth.js against current Next.js App Router support, Neon PostgreSQL adapter support, email verification, password reset, cookie/session security, and role integration.
- Select one library and document the reason in `docs/TECH_STACK.md` before M1. Do not mix two auth systems.
- Prefer secure, HttpOnly, SameSite cookies and database-backed sessions where supported.
- Never store long-lived bearer tokens in localStorage.
- Use HTTPS in production.
- Apply rate limits to authentication endpoints and sensitive Server Actions.
- Ensure server-side session retrieval is used in protected layouts and, critically, in every mutation/query authorization boundary. Layout checks alone are insufficient.
- Use a secure password hashing algorithm supported by the selected auth library; document parameters and avoid custom cryptography.

### 6.2 Organizations and teams

Features:

-   Create an organization.
-   Edit organization profile.
-   Organization membership management.
-   Invite users by email.
-   Accept/decline invitations.
-   Assign organization-level roles.
-   Remove members.
-   Transfer ownership, with safeguards.
-   View organization activity.

Invitation requirements:

-   Use secure, random, single-use invitation tokens.
-   Store only a hash of the token where practical.
-   Apply expiration.
-   Prevent reuse.
-   Do not expose invitation tokens in logs.

### 6.3 Event management

Event fields should include, at minimum:

-   Organization.
-   Title.
-   Slug.
-   Summary/description.
-   Category.
-   Banner image.
-   Venue name and address, or online-event details.
-   Time zone.
-   Start and end timestamps.
-   Registration opening and closing timestamps.
-   Publication status.
-   Capacity rules where applicable.
-   Organizer/creator metadata.

Event publication statuses:

-   `DRAFT`
-   `PUBLISHED`
-   `CANCELLED`
-   `COMPLETED`

Keep publication status separate from registration availability. A
published event can have registration not yet open, closed, or sold out.

Features:

-   Create/edit/delete or archive events as appropriate.
-   Save draft.
-   Publish/unpublish.
-   Cancel event.
-   Assign event managers and check-in staff.
-   Upload and replace event banner.
-   Manage venue and schedule.
-   View event activity.

### 6.4 Ticket types and inventory

Each event may have multiple ticket types.

Example:

  Ticket type               Price   Capacity
  ------------------- ----------- ----------
  Early Bird              BDT 500         50
  General Admission       BDT 800        150
  VIP                   BDT 2,000         30

Ticket type fields:

-   Event.
-   Name and description.
-   Price using an exact decimal representation.
-   Currency (initially BDT; design fields so this is explicit).
-   Total capacity.
-   Reserved quantity.
-   Sold quantity, or a carefully defined inventory ledger/counter
    strategy.
-   Sale start/end.
-   Minimum/maximum per reservation.
-   Active/disabled state.

Requirements:

-   Never trust a price or availability total sent by the browser.
-   Snapshot the ticket price and currency into reservation items.
-   Enforce capacity in the database transaction.
-   Validate ticket sale windows on the backend.
-   Ensure inventory counters cannot become negative or exceed capacity.
-   Document how reserved and sold quantities are reconciled.

### 6.5 Public event discovery

Features:

-   Public landing page.
-   Published event listing.
-   Featured events.
-   Category browsing.
-   Search.
-   Date filters.
-   Location filters.
-   Price range filters.
-   Sorting.
-   Pagination.
-   Event detail pages.
-   Organizer profile/public information.
-   Related events.

Only intentionally public event and organizer fields may be exposed. Do
not leak attendee lists or private organization information.

### 6.6 Reservations and simulated checkout

Reservation statuses:

-   `PENDING`
-   `CONFIRMED`
-   `EXPIRED`
-   `CANCELLED`

Core flow:

1.  Attendee chooses ticket type and quantity.
2.  Backend validates event and ticket sale windows.
3.  Backend locks relevant inventory rows within a database transaction.
4.  Backend checks available capacity.
5.  Backend creates a pending reservation and reservation items.
6.  Inventory is held for 10 minutes.
7.  Attendee completes simulated checkout.
8.  Backend atomically confirms the reservation if it remains valid.
9.  Reserved inventory becomes sold inventory.
10. Ticket issuance and notifications are requested asynchronously.
11. If the hold expires, inventory is released exactly once.

Requirements:

-   Use PostgreSQL transactions and appropriate row-level locks.
-   Define and document lock ordering to minimize deadlocks.
-   Recheck reservation status and expiration time during confirmation
    and expiration.
-   Make confirmation idempotent.
-   Make expiration idempotent.
-   Never release inventory for a confirmed/cancelled reservation
    incorrectly.
-   Handle the race between confirmation and expiration safely.
-   Store a price snapshot on each reservation item.
-   Store reservation totals calculated by the backend.
-   Use a consistent currency/decimal strategy.
-   Do not integrate a real payment provider in the initial release.

### 6.7 QR tickets and check-in

A confirmed reservation creates one individual ticket per ticket
quantity.

Ticket statuses:

-   `VALID`
-   `CHECKED_IN`
-   `CANCELLED`

Features:

-   Unique ticket ID/code.
-   Secure, unguessable QR token.
-   QR code generation.
-   Attendee ticket listing.
-   Ticket detail and download.
-   Assigned-staff event access.
-   Browser camera scanning.
-   Manual code lookup.
-   Check-in history.
-   Check-in statistics.

Security and correctness:

-   QR payload must not contain personally identifiable information.
-   Validate tokens on the backend.
-   Do not accept a ticket based only on client-side QR parsing.
-   Check-in must be atomic.
-   Use a transaction/row lock or conditional update to prevent two
    simultaneous scans from both succeeding.
-   Reject cancelled, invalid, or already checked-in tickets.
-   Record event, ticket, staff user, and timestamp.
-   Enforce that staff is assigned to the event.

### 6.8 Notifications

Support:

-   In-app notifications.
-   Email notifications.

Notification scenarios:

-   Registration/email verification.
-   Organization invitation.
-   Reservation confirmation.
-   Ticket issued.
-   Reservation expired.
-   Event cancellation/update.
-   Upcoming event reminder.
-   Report ready.

In-app notification features:

-   Read/unread state.
-   Notification history.
-   Relevant-resource link.
-   Unread count.

Email delivery should be asynchronous through RabbitMQ-backed
processing. Local development can use a test mailer or a mail-capture
service if available; production SMTP credentials must remain secret.

### 6.9 Analytics and reporting

Organizer analytics:

-   Event count.
-   Published events.
-   Reservations.
-   Confirmed tickets.
-   Simulated gross booking value.
-   Attendance rate.
-   Ticket-type performance.
-   Reservation trends.
-   Event popularity.

Platform admin analytics:

-   Users.
-   Organizations.
-   Events.
-   Reservations.
-   Platform activity.

Reports:

-   Reservation CSV.
-   Ticket sales CSV.
-   Attendance CSV.
-   Date-range filters.
-   Background report generation for larger reports.
-   Report status and download link.

Clearly label financial figures as simulated booking value because no
real payment processing exists.

------------------------------------------------------------------------

## 7. Neon PostgreSQL data model

Neon PostgreSQL is the authoritative system of record. Use a development branch and separate test/production branches or databases; do not point automated tests at production data.

Proposed primary tables:

| Table | Purpose |
|---|---|
| `users` | User accounts (or the selected auth library's compatible user tables) |
| `sessions` / auth tables | Sessions, accounts, verification tokens, password reset data as required by the chosen auth library |
| `organizations` | Organizer organizations |
| `organization_user` | Organization membership and membership role |
| `roles` / `permissions` | Global role/permission definitions if justified |
| `events` | Event records |
| `event_categories` | Event categories |
| `event_staff` | Event-specific staff assignments |
| `ticket_types` | Ticket type and inventory configuration |
| `reservations` | Reservation header |
| `reservation_items` | Ticket type, quantity, price snapshot |
| `tickets` | Individual ticket records |
| `check_ins` | Ticket check-in records |
| `notifications` | In-app notifications |
| `media` | Uploaded file metadata |
| `outbox_messages` | Transactional outbox |
| `processed_messages` | Consumer idempotency records |
| `activity_logs` | Important user/system actions |
| `organization_invitations` | Secure organization invitations |

### Key relationships

- User belongs to many organizations through `organization_user`.
- Organization has many events.
- Event belongs to a category.
- Event has many ticket types.
- Event has many assigned staff through `event_staff`.
- User creates many reservations.
- Event receives many reservations.
- Reservation has many reservation items.
- Reservation item references a ticket type.
- Confirmed reservation produces individual tickets.
- Ticket has at most one successful check-in.
- User receives many notifications.

### Database engineering requirements

- Define schema with Drizzle and commit generated migration files.
- Use Drizzle Kit for migrations; review generated SQL before applying it.
- Use Neon pooled connection strings for normal application traffic where suitable; use a direct connection string for migrations and operations that require it.
- Keep pooled and direct URLs in server-only environment variables (for example `DATABASE_URL` and `DIRECT_URL`); never prefix them with `NEXT_PUBLIC_`.
- Do not run schema migrations automatically on every app startup or every Jenkins build against production.
- Use a dedicated ephemeral/test Neon branch or isolated test database for integration tests; clean it safely after the job, or use a local/test PostgreSQL service if Neon branch provisioning is not appropriate.
- Use foreign keys.
- Add unique constraints for slugs, ticket codes/tokens, and idempotency keys as appropriate.
- Index foreign keys and frequently filtered columns.
- Add composite indexes based on actual query patterns.
- Use `numeric/decimal` for money, never floating-point.
- Store timestamps consistently in UTC; preserve event time zone separately.
- Use explicit enum/status strategy (document whether TypeScript unions + text/check constraints or PostgreSQL enums are used).
- Use soft deletes only where they make sense; do not soft-delete inventory or booking history in a way that breaks invariants.
- Add database constraints for important invariants where practical.
- Use factories and seed scripts for repeatable development data.
- Document schema, Neon branching, connection pooling, and inventory counter semantics in `docs/DATABASE.md`.

### Neon-specific correctness and operational rules

- Understand that Neon may suspend compute on free/idle plans and that the first request after idle may be slower; do not treat a cold start as an application defect without measuring.
- Use connection pooling for application traffic and avoid creating a new database pool per request/module instance.
- Keep pool sizes conservative for serverless or horizontally scaled runtimes.
- Ensure transactions and row locks use a connection/driver mode that supports them. Do not use a stateless HTTP query mode for workflows that require a multi-statement transaction or `SELECT ... FOR UPDATE`.
- Validate concurrency behavior with real PostgreSQL integration tests against a Neon-compatible PostgreSQL environment.
- Use a direct connection for migration tooling if the pooler/driver combination requires it.
- Never log connection strings or credentials.

## 8. RabbitMQ architecture

RabbitMQ is a core project requirement, not an optional add-on.

### Core principle

PostgreSQL is the source of truth. RabbitMQ transports asynchronous
work. A message being published or delivered must never be treated as
proof that a business transaction succeeded.

### Transactional outbox

For important domain events:

1.  Update business data in a PostgreSQL transaction.
2.  Insert an outbox record in the same transaction.
3.  Commit.
4.  An outbox publisher claims pending records and publishes messages.
5.  Mark an outbox record published only after broker confirmation,
    using a safe retry strategy.
6.  If publishing fails, leave it eligible for retry.

Use unique message IDs and correlation IDs. Avoid publishing directly
from inside a database transaction before commit.

### Proposed exchange and queues

Use durable exchanges and queues, persistent messages, explicit routing
keys, and dead-letter routing.

Suggested logical routing:

  -----------------------------------------------------------------------
  Routing key / queue                 Purpose
  ----------------------------------- -----------------------------------
  `notification.email` /              Email and in-app notification work
  `eventflow.notifications`           

  `ticket.issue` /                    Ticket and QR generation
  `eventflow.tickets`                 

  `reservation.reminder` /            Reservation/event reminders
  `eventflow.reminders`               

  `report.generate` /                 Report generation
  `eventflow.reports`                 

  Dead-letter queues                  Messages that exhausted retry
                                      policy
  -----------------------------------------------------------------------

A sensible initial topology may use a durable topic exchange such as
`eventflow.events`, plus dedicated queues and dead-letter exchanges.
Document the exact topology in `docs/RABBITMQ.md`.

### Message consumers

Implement consumers for:

1.  Reservation confirmation notifications.
2.  Ticket issuance/QR generation.
3.  Reservation expiration notification.
4.  Upcoming event reminders.
5.  Report generation.
6.  Event cancellation/update notifications.

### Reliability requirements

-   Durable exchanges and queues.
-   Persistent messages.
-   Publisher confirms where supported by the selected driver/client.
-   Manual acknowledgement.
-   Acknowledge only after successful processing.
-   Retry with bounded attempts and backoff.
-   Dead-letter routing after retries are exhausted.
-   Idempotent consumers using `processed_messages` or equivalent.
-   Message schema/version.
-   Correlation ID and causation ID where appropriate.
-   Structured logs.
-   Safe handling of malformed messages.
-   Queue health and worker monitoring.

Do not implement unbounded immediate requeue loops. A poison message
must not block a queue forever.

### Reservation expiration

Use Next.js Scheduler to find due pending reservations and dispatch
expiration work. The worker must re-check state and expiration inside a
transaction. Do not rely solely on a delayed RabbitMQ message as the
authoritative expiration mechanism.

### Event reminders

Use the scheduler to identify upcoming events and eligible confirmed
attendees. Dispatch idempotent reminder messages. Ensure a reminder type
is not sent twice to the same reservation.

### Local RabbitMQ

Install RabbitMQ and its Erlang prerequisite natively on Windows. Enable the Management Plugin. Use a dedicated local user/vhost for EventFlow rather than the default guest account for application connections.

Use a Node-compatible AMQP client. Keep connection management in a server-only messaging module and worker processes. Reconnect with bounded backoff, handle channel errors, and close connections cleanly on shutdown.

## 9. Local development on Windows

**Docker must not be required for local development or local testing.** Use Next.js directly on the native Windows Node.js runtime. Next.js Node.js/pnpm is no longer part of this project because there is no Node.js/Next.js application.

### Local services

| Service | Local approach |
|---|---|
| Application | Next.js App Router |
| Runtime | Node.js LTS pinned in `.nvmrc` |
| Package manager | pnpm |
| Database | Neon PostgreSQL hosted service |
| Database UI | Neon Console, pgAdmin, or DBeaver |
| RabbitMQ | Native Windows RabbitMQ + Erlang |
| Jenkins | Native Windows Jenkins installation/service |
| Git | Git for Windows |
| Docker | Not installed/used locally; remote Linux builds only |

### Suggested local URLs and endpoints

| Service | Address |
|---|---|
| Next.js | `http://localhost:3000` |
| RabbitMQ AMQP | `127.0.0.1:5672` |
| RabbitMQ Management | `http://localhost:15672` |
| Jenkins | `http://localhost:8080` |
| Neon PostgreSQL | Neon-provided connection strings; do not hardcode an assumed host |

### Local setup and commands

At repository root:

```powershell
corepack enable
pnpm install
pnpm dev
```

The application should be opened at `http://localhost:3000`.

Database setup:

```powershell
pnpm db:generate
pnpm db:migrate
pnpm db:seed
```

The exact scripts must be defined in `package.json` during M0. Migrations must target the configured development Neon branch, never production by accident. Add an explicit environment guard before destructive/reset scripts.

RabbitMQ workers (run in separate terminals):

```powershell
pnpm worker:outbox
pnpm worker:notifications
pnpm worker:tickets
```

Add the remaining worker scripts as those consumers are implemented. A scheduler process should also run separately in development once reservation expiry/reminders are introduced.

Run the Next.js development server and each long-running worker in separate terminals. Do not make Docker Compose a prerequisite for any local workflow.

### Environment configuration

Create `.env.example` with placeholders and documentation. Expected server-only variables include:

```dotenv
NODE_ENV=development
APP_URL=http://localhost:3000

# Neon pooled runtime URL
DATABASE_URL=
# Neon direct URL for migration tooling, when required
DIRECT_URL=

AUTH_SECRET=
AUTH_URL=http://localhost:3000

RABBITMQ_URL=amqp://eventflow:CHANGE_ME@127.0.0.1:5672/eventflow
MAIL_FROM=
MAIL_PROVIDER_API_KEY=

# Public values only; no credentials or secrets
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Use the environment variable names required by the selected auth package, and document any differences. Do not commit `.env`, `.env.local`, credentials, SMTP/API keys, or production secrets. Validate required variables at startup/build using a schema, while ensuring browser bundles only receive explicitly public values.

### Neon branch strategy

- Create a dedicated development branch in Neon for local work.
- Create a separate test branch/database for CI/integration tests.
- Keep production isolated and protected.
- Document how to create/reset branches and how to rotate credentials.
- Avoid sharing one mutable database branch between parallel developers or CI jobs.
- Never run seed/reset scripts against production.
- Be conscious of free-plan compute/storage/branch limits; do not assume unlimited free CI databases.

### Authentication and browser security

- Configure the chosen auth library's trusted origins, cookie settings, and production URL.
- Use same-origin Next.js Route Handlers/Server Actions where possible to simplify cookie behavior.
- Protect state-changing operations against CSRF according to the auth/framework mechanism.
- Validate `Origin`/trusted host for sensitive mutations where appropriate.
- Set secure cookie flags in production.
- Verify login, logout, session expiry, email verification, password reset, and protected server operations in a real browser.
- Do not assume hiding a route or checking a layout is sufficient authorization.

## 10. Jenkins CI from M0

Jenkins must be installed/configured during M0. The first Jenkinsfile should exist before feature development.

### Local Jenkins approach

Run Jenkins natively on Windows. It should execute local CI using installed tools and a dedicated Neon test database/branch plus native RabbitMQ test vhost.

The Jenkins agent must have access to:

- Git.
- The pinned Node.js runtime.
- pnpm via Corepack or the documented installation method.
- Neon test database credentials stored in Jenkins Credentials.
- RabbitMQ test broker/vhost.
- Required test environment variables.

Do not make Docker Desktop, Docker Engine, Node.js, pnpm, or local container execution a dependency of local Jenkins CI.

### Pipeline progression

| Milestone | Jenkins responsibility |
|---|---|
| M0 | Checkout, frozen-lockfile install, lint/typecheck/build smoke checks, database connectivity and migration validation against test DB |
| M1 | Authentication/authorization tests and frontend validation |
| M2–M7 | Full unit/integration/browser test coverage for implemented features |
| M8 | RabbitMQ integration, worker/retry/idempotency/outbox checks |
| M9 | Full quality gates, security checks, production build |
| M10 | Remote Linux Docker image build, GHCR push, deployment, smoke tests |

### Suggested pipeline stages

1. Checkout.
2. Install the pinned Node.js toolchain and pnpm.
3. Install dependencies with `pnpm install --frozen-lockfile`.
4. ESLint.
5. Prettier check.
6. TypeScript check.
7. Unit/component tests.
8. PostgreSQL integration tests against the dedicated test branch/database.
9. RabbitMQ integration tests when relevant.
10. Playwright critical-flow tests when provisioned.
11. Next.js production build.
12. Archive test reports/build artifacts.
13. On main/release branch: invoke remote Linux build/deployment agent.
14. Build and tag images.
15. Push to GHCR.
16. Deploy.
17. Health/smoke checks.
18. Report deployment result.

### CI requirements

- Use Jenkins Credentials; never hardcode secrets in Jenkinsfile.
- Pin Node and package manager versions.
- Use lockfile-based dependency installs.
- Fail on lint, type, test, migration validation, or build errors.
- Archive test reports.
- Avoid exposing `.env` or secret values in logs.
- Prevent unsafe concurrent deployments and production migrations.
- Use protected branches and pull requests.
- Use GitHub webhooks where practical.
- Keep Jenkinsfile in source control.
- Document Jenkins installation, plugins, credentials, agent setup, PowerShell commands, and environment variables in `jenkins/README.md`.
- Ensure Jenkins stages are Windows/PowerShell-compatible; do not assume Bash syntax on the native Windows controller/agent.

### Remote Docker builds

At M10, use a remote Linux Jenkins agent/build host with Docker installed. It can build the Dockerfiles and push images to GHCR. The Windows development machine does not need Docker.

If no remote host is available during early development, keep image-build/deploy stages disabled or gated, but keep CI stages fully operational.

## 11. Docker and production packaging

Docker is for production packaging/deployment only. Do not add a local Docker Compose dependency to developer instructions.

### Next.js application image

Create a root `Dockerfile` for the Next.js application.

Requirements:

- Use a supported Node.js LTS base image compatible with the selected Next.js release.
- Use a multi-stage build.
- Install dependencies from `pnpm-lock.yaml` with frozen-lockfile behavior.
- Build with the selected Next.js production configuration.
- Prefer Next.js `output: "standalone"` when compatible with the deployment design.
- Run as a non-root user where practical.
- Copy only required runtime artifacts into the final image.
- Do not copy `.env` files or bake secrets into layers.
- Keep database and RabbitMQ clients server-only.
- Configure health checks or a health endpoint that does not leak internals.
- Ensure the image can run the web process and, where appropriate, worker commands as distinct process roles.

### Worker image/processes

The same application image may be reused for workers, with distinct commands/entrypoints:

- Next.js web process.
- Outbox publisher.
- Notification worker.
- Ticket worker.
- Reminder worker.
- Report worker.
- Scheduler.

Do not combine unrelated long-lived processes into one improvised shell command. Run them as separate services/processes using the same image where practical.

### Reverse proxy and production topology

A possible deployment:

- Public reverse proxy/load balancer with HTTPS.
- Next.js Node server.
- Separate worker process(es) using the same release image.
- Scheduler process.
- Neon PostgreSQL production project/branch.
- Managed RabbitMQ or separately hosted RabbitMQ.
- GHCR for images.
- Jenkins on a separate CI host/agent.

If static assets or a CDN are used, configure cache headers deliberately. Do not cache personalized or authorization-sensitive responses publicly.

### Runtime configuration

- Inject `DATABASE_URL`, `DIRECT_URL` (only where needed), auth secrets, RabbitMQ credentials, and mail provider credentials at runtime.
- Keep `NEXT_PUBLIC_*` values strictly public; they are embedded into browser-visible output.
- Apply database migrations as a controlled release step using a direct connection and a dedicated migration command, not automatically on every replica startup.
- Use backward-compatible migrations where possible to support rolling deployments.
- Validate runtime environment variables before starting the process.

### Docker ignore files

Create an appropriate root `.dockerignore`. Exclude:

- `.env*` and secret files.
- `.git`.
- Local logs and caches.
- `node_modules`.
- Test artifacts not needed at runtime.
- Local coverage output.
- Development-only files not needed by the build/runtime.

Validate image build and runtime configuration on the remote Linux build agent.

## 12. Testing strategy

Tests must be written as features are implemented, not deferred to the end.

### Application/server

- Vitest unit tests for domain logic and utilities.
- Route Handler tests.
- Server Action tests for validation, authentication, and authorization.
- Drizzle/PostgreSQL integration tests against an isolated Neon-compatible PostgreSQL database.
- Authorization and policy tests.
- Transaction and concurrency tests using real PostgreSQL connections.
- Queue/consumer tests.
- Outbox publisher tests.
- Idempotency tests.

### Frontend

- Vitest.
- React Testing Library.
- Component behavior tests.
- Form validation tests.
- Loading/error/empty-state tests.
- Client interaction and accessibility tests.

### Browser end-to-end

Use Playwright for high-value journeys:

- Register/login/logout and session expiry.
- Create organization and invite member.
- Create/publish event.
- Public event discovery.
- Reservation and simulated checkout.
- Ticket display and QR check-in.
- Organizer authorization boundaries.

### Critical scenarios

#### Inventory concurrency

Given one remaining ticket and two simultaneous reservation attempts, exactly one reservation succeeds. Inventory must never become negative or exceed capacity. Execute this against real PostgreSQL using independent connections; do not mock the locking behavior.

#### Reservation expiration

An expired pending reservation releases inventory once. A confirmed reservation must never have inventory released by a late expiration job.

#### Confirmation/expiration race

If confirmation and expiration run concurrently, only one valid state transition wins. Both operations must be transaction-safe and idempotent.

#### Duplicate check-in

Two simultaneous scans of one valid ticket must result in at most one successful check-in.

#### Duplicate message delivery

A message delivered more than once must not create duplicate tickets, send duplicate business notifications, or repeat a non-idempotent operation.

#### Worker failure

A failed consumer must retry according to policy and eventually dead-letter the message. It must not loop forever or acknowledge failed work.

#### Authorization isolation

Users must not access another user's reservations or another organization's private resources by guessing IDs, invoking Server Actions directly, or calling Route Handlers outside the UI.

#### API/input validation

Invalid input, invalid state transitions, unauthenticated operations, and unauthorized operations must return consistent, appropriate errors.

## 13. Milestone roadmap

Every milestone must finish with:

- Implemented scope.
- Automated tests.
- Passing Jenkins pipeline.
- Updated documentation.
- No known regressions in previous milestones.
- A meaningful Git commit.
- Updated completion status in this plan.

Do not start the next milestone until the current milestone's acceptance criteria pass, unless a documented dependency requires otherwise.

### M0 --- Repository, Next.js foundation, Neon, and CI

**Goal:** The full-stack Next.js application, required native services, Neon database, and Jenkins pipeline are ready before feature development.

Tasks:

1. Create GitHub repository and initialize Git.
2. Create the monorepo/single-app repository structure.
3. Install and pin Node.js LTS and pnpm.
4. Create Next.js App Router application with strict TypeScript.
5. Configure Tailwind CSS and initialize shadcn/ui.
6. Establish EventFlow design tokens, typography, light/dark theme, and base layouts.
7. Create Drizzle schema/migration setup and connect to a Neon development branch.
8. Configure separate pooled runtime and direct migration connection variables.
9. Verify database connectivity and a harmless migration on the development/test branch.
10. Install Erlang and RabbitMQ natively on Windows.
11. Enable RabbitMQ Management Plugin and create dedicated user/vhost.
12. Install Jenkins natively on Windows.
13. Configure GitHub repository integration/webhook.
14. Create initial Jenkinsfile with PowerShell-compatible stages.
15. Add lint, formatting, typecheck, test, and production build scripts.
16. Add a server-only database module and a minimal health/status endpoint.
17. Evaluate and select the authentication library; do not implement full auth until M1.
18. Create `.env.example` and validate environment configuration.
19. Create initial docs and README.
20. Add a basic outbox/worker connectivity proof only if it can be done without prematurely implementing M8 domain workflows.

Acceptance criteria:

- `pnpm dev` starts the Next.js application at `http://localhost:3000`.
- A server-rendered page loads successfully.
- A test Route Handler returns a healthy response.
- The application can query the Neon development database from server-only code.
- Migrations run through the documented Drizzle workflow against the intended branch.
- RabbitMQ connection and management UI work locally.
- Jenkins checks out the repository and runs frozen install, lint, typecheck, tests, and production build.
- No local Docker installation is required.
- No PHP, Composer, Laravel, or Herd dependency remains.
- `.env` and credentials are not committed.

### M1 --- Authentication and user management

- Registration.
- Login/logout.
- Database-backed sessions using the auth library selected in M0.
- Email verification.
- Password reset.
- Profile management.
- Global platform roles.
- Server-side authorization helpers.
- Rate limits for authentication and sensitive operations.

UI:
- Login/register.
- Forgot/reset password.
- Profile page.
- Protected route groups and authenticated layouts.
- Session loading/expiry handling.
- Form validation and feedback.

Acceptance criteria:
- Full browser-based authentication flow works.
- Session cookies are secure and server-side protected operations validate the session.
- Email verification and password reset work through the configured local/test mail flow.
- Direct Server Action/Route Handler calls cannot bypass authorization.
- Authorization tests pass.
- Jenkins passes.

### M2 --- Organizations and teams

Server:
- Organization CRUD.
- Membership table.
- Invitations.
- Invitation acceptance.
- Membership roles.
- Ownership rules.
- Member removal.

UI:
- Create organization.
- Organization settings.
- Member list.
- Invite flow.
- Invitation management.
- Role assignment.

Acceptance criteria:
- An organizer can create/manage an organization.
- Members can join through secure invitations.
- Cross-organization access is rejected.
- Tests and Jenkins pass.

### M3 --- Event management

Server:
- Event CRUD.
- Categories.
- Venue/location and time zone.
- Banner upload using a storage abstraction.
- Draft/publish/cancel/complete lifecycle.
- Event managers and check-in staff assignment.
- Server-side policies and audit records.

UI:
- Organizer event list.
- Create/edit event forms.
- Event detail/preview.
- Publish/cancel workflows.
- Staff assignment UI.

Acceptance criteria:
- Authorized organizers can manage their events.
- Public users see only published events and approved fields.
- Event state transitions are validated.
- Tests and Jenkins pass.

### M4 --- Ticket types and inventory

Server:
- Ticket type CRUD.
- Price/currency.
- Capacity.
- Sale windows.
- Per-reservation limits.
- Inventory counter/ledger semantics.
- Database constraints and indexes.

UI:
- Ticket type management.
- Capacity and sales status.
- Validation and clear inventory feedback.

Acceptance criteria:
- Ticket types cannot exceed event/ticket inventory rules.
- Money uses exact decimal handling.
- Price and capacity are always computed/validated server-side.
- Tests and Jenkins pass.

### M5 --- Public event discovery

Server/UI:
- Public landing page.
- Event listing.
- Search.
- Category/date/location/price filters.
- Sorting and pagination.
- Event detail page.
- Related events.
- SEO metadata and social sharing metadata.

Acceptance criteria:
- Only published public events appear.
- Filters and pagination work.
- Public caching does not leak private/user-specific data.
- Tests and Jenkins pass.

### M6 --- Reservations and simulated checkout

Server:
- Reservation creation.
- 10-minute inventory hold.
- Transactional inventory reservation.
- PostgreSQL row locks/conditional updates.
- Price snapshots.
- Simulated checkout confirmation.
- Expiration.
- Idempotency keys.
- Transactional outbox records.

UI:
- Ticket selection.
- Reservation summary.
- Countdown/hold expiry display.
- Simulated checkout.
- Reservation history/status.

Acceptance criteria:
- Concurrent reservation test proves capacity cannot be oversold.
- Confirmation and expiration races are safe.
- Expiration releases inventory exactly once.
- No real payment gateway or card data is used.
- Tests and Jenkins pass.

### M7 --- QR tickets and check-in

Server:
- Individual ticket issuance.
- Secure QR token generation.
- Ticket listing/details.
- Check-in endpoint/action.
- Staff assignment enforcement.
- Atomic check-in and audit history.

UI:
- Attendee ticket wallet.
- QR display.
- Assigned event list.
- Camera scanner.
- Manual ticket lookup.
- Scan result states.

Acceptance criteria:
- Confirmed reservations issue the correct number of tickets.
- QR tokens reveal no personal information.
- Duplicate/invalid/cancelled scans are rejected.
- Concurrent duplicate scans yield at most one successful check-in.
- Tests and Jenkins pass.

### M8 --- RabbitMQ asynchronous workflows

- Transactional outbox publisher.
- RabbitMQ exchanges, queues, routing keys, and DLQs.
- Notification worker.
- Ticket/QR worker if issuance is asynchronous.
- Reservation expiration/reminder worker.
- Event reminder worker.
- Report worker foundation.
- Retry/backoff and idempotent consumers.
- Correlation IDs, message schema versions, structured logs.
- Worker health and operational documentation.

Acceptance criteria:
- Business transaction and outbox record commit atomically.
- Publisher retries safely.
- Consumers are idempotent.
- Bounded retries and DLQ behavior are verified.
- Duplicate delivery does not duplicate side effects.
- Jenkins RabbitMQ integration tests pass.

### M9 --- Analytics, reporting, and hardening

- Organizer dashboard KPIs.
- Platform admin analytics.
- Ticket-type performance.
- Reservation and attendance trends.
- CSV exports.
- Background report generation and download.
- Activity log review.
- Security and performance review.
- Accessibility and responsive polish.
- Database query/index review.
- Operational health/observability.

Acceptance criteria:
- Analytics reconcile with underlying booking/ticket records.
- Financial figures are labeled simulated booking value.
- Large reports are generated asynchronously.
- Authorization and regression suites pass.
- Jenkins passes.

### M10 --- Production packaging, remote build, and deployment

- Root production Dockerfile for Next.js standalone runtime.
- Worker/scheduler process commands.
- Production environment validation.
- Remote Linux Jenkins agent.
- GHCR image build/tag/push.
- Neon production connection configuration.
- Production RabbitMQ configuration.
- HTTPS/reverse proxy.
- Controlled migration release step.
- Deployment and rollback documentation.
- Health checks and post-deploy smoke tests.

Acceptance criteria:
- Images build on a remote Linux host.
- No Docker is required on the Windows development machine.
- Secrets are injected at runtime.
- Web and worker processes run independently.
- Production database migrations are controlled and safe.
- Deployed app, database, and RabbitMQ workflows pass smoke tests.

## 14. Jenkinsfile implementation guidance

The Jenkinsfile must be introduced in M0 and expanded incrementally.

Use declarative pipeline where practical. The native Windows pipeline must use PowerShell-compatible steps.

Potential stages:

```text
Checkout
 ├── Node Toolchain
 ├── Frozen pnpm Install
 ├── ESLint
 ├── Prettier Check
 ├── TypeScript Check
 ├── Unit/Component Tests
 ├── PostgreSQL Integration Tests
 ├── RabbitMQ Integration Tests (when implemented)
 ├── Playwright Critical Flows (when provisioned)
 ├── Next.js Production Build
 └── Main/Release only
      ├── Remote Linux Docker Build
      ├── Push to GHCR
      ├── Controlled Migration/Deploy
      └── Smoke Tests
```

Implementation notes:

- Do not assume Bash/Linux shell syntax on a native Windows Jenkins agent; use PowerShell or explicitly provision a separate Linux agent for Linux-only work.
- Use Jenkins Credentials binding.
- Never echo secrets or print full connection strings.
- Use a dedicated Neon test branch/database, not the developer's or production database.
- Ensure test data is isolated and cleaned safely.
- RabbitMQ integration tests should use a dedicated test vhost/queues.
- Avoid concurrent production deployments and migrations.
- Keep CI usable even when remote deployment infrastructure is unavailable.
- Document required Jenkins plugins, Node/pnpm installation, credentials, and agent setup.
- Add branch/PR behavior and main-branch deployment gates.

------------------------------------------------------------------------

## 15. Security and operational requirements

- Use the selected authentication library's secure session/cookie mechanisms.
- Enforce CSRF/trusted-origin protections for state-changing operations.
- Validate every Server Action and Route Handler input.
- Perform server-side authorization for every protected resource and mutation.
- Never rely on client-side route guards or hidden controls for security.
- Rate-limit login, registration, invitations, booking, scanning, and sensitive endpoints.
- Validate upload MIME type, file size, and content; store uploads in non-executable storage.
- Use unguessable ticket tokens; never place personal data in QR payloads.
- Protect Neon, RabbitMQ, auth, and mail credentials.
- Use TLS in production.
- Keep secrets out of Git, browser bundles, Docker images, and logs.
- Use structured logs with correlation IDs.
- Avoid logging passwords, tokens, connection strings, or sensitive personal data.
- Implement database backup/restore guidance and test recovery procedures where feasible.
- Monitor Neon compute/connection usage, query latency, RabbitMQ queue depth, failed messages, and worker health.
- Provide health endpoints that do not disclose secrets or infrastructure details.
- Apply secure headers and a restrictive Content Security Policy where compatible with the app.
- Keep dependencies patched and run dependency/security audits in CI.
- Ensure public caching cannot expose personalized, reservation, or organizer-only data.

------------------------------------------------------------------------

## 16. Documentation requirements

Maintain these documents as implementation progresses:

- `README.md`: project overview, prerequisites, local setup, commands, testing.
- `project_plan.md`: this plan; milestone status and accepted decisions.
- `docs/TECH_STACK.md`: exact dependency/runtime versions and rationale.
- `docs/ARCHITECTURE.md`: Next.js server/client boundaries, Route Handlers, Server Actions, worker processes, and request/message flows.
- `docs/DATABASE.md`: ERD, Drizzle schema, migrations, Neon branches/pooling, constraints, indexes, inventory semantics.
- `docs/API.md`: Route Handler endpoints, schemas, authentication, authorization, and error conventions.
- `docs/RABBITMQ.md`: exchanges, queues, routing, message schemas, retries, DLQ, worker operations.
- `docs/DEPLOYMENT.md`: Docker image build, GHCR, remote Linux deployment, environment, migrations, rollback.
- `jenkins/README.md`: Jenkins setup, plugins, tools, credentials, Windows agents, webhook, and remote Linux agent.

Update documentation in the same milestone that changes behavior or architecture.

------------------------------------------------------------------------

## 17. Definition of done for every milestone

A milestone is complete only when:

1. All listed functional requirements are implemented.
2. Server and UI code follow the agreed Next.js modular-monolith architecture.
3. Relevant automated tests exist and pass.
4. Formatting, lint, typecheck, and applicable static/security analysis pass.
5. Jenkins pipeline is green.
6. No secrets or local-only files are committed.
7. Documentation is updated.
8. Manual smoke checks are completed for user-visible flows.
9. Database migrations work from a clean, isolated test database/branch.
10. A meaningful Git commit is created.
11. The working tree is clean, unless explicitly documented otherwise.
12. The milestone status and any deviations are recorded in `project_plan.md`.

Do not claim a feature is complete merely because the UI exists. Verify server-side authorization, persistence, failure states, and tests.

------------------------------------------------------------------------

## 18. Antigravity implementation instructions

Treat this document as the source of truth.

### Before implementation

- Inspect the repository, current branch, working tree, and existing project files before changing anything.
- Inspect installed Node.js, pnpm, Git, Jenkins, RabbitMQ, and available Neon configuration without printing secrets.
- Verify current official documentation and package compatibility for the exact Next.js, React, Drizzle, Neon, auth, and RabbitMQ versions.
- If the repository already contains work, preserve it and report conflicts before modifying files.
- Produce an M0 checklist and identify blockers before broad implementation.

### Non-negotiable architecture

- Full-stack Next.js App Router monolith; no Laravel/PHP backend, no Vite-based separate SPA, and no separately deployed backend.
- Neon PostgreSQL is the primary database.
- Drizzle ORM/Kit is the planned database layer; validate driver, pooling, transaction, and row-lock behavior.
- RabbitMQ remains a core asynchronous processing requirement.
- Jenkins is operational from M0 and maintained throughout.
- Windows-native local development. No local Docker or Docker Compose.
- Docker is reserved for remote Linux production image builds/deployment at M10.
- Use strict TypeScript and keep secrets/server-only modules out of browser bundles.
- Do not introduce microservices.
- Do not implement real payment processing or collect payment-card data.
- Preserve the Indigo & Violet visual direction and customize shadcn/ui.

### Implementation discipline

- Work on one milestone at a time.
- Implement M0 first. Do not begin M1 until M0 acceptance criteria pass and the user explicitly approves proceeding.
- Do not silently change stack, architecture, milestone scope, or product requirements.
- Verify package compatibility and current APIs before installing or coding against libraries.
- Prefer framework conventions and maintainable code over unnecessary abstractions.
- Treat every Server Action and Route Handler as an untrusted boundary: validate, authenticate, authorize, and rate-limit as appropriate.
- Never rely on frontend route guards for security.
- Keep PostgreSQL authoritative; RabbitMQ messages are not proof of business success.
- Use transactions, row locks/conditional updates, outbox, and idempotent consumers for critical workflows.
- Do not use stateless database access modes for operations requiring multi-statement transactions or row locks.
- Keep Neon credentials, auth secrets, RabbitMQ credentials, and mail credentials out of source control and browser bundles.
- Do not weaken, skip, or delete tests merely to make CI pass.
- Do not run migrations, seeders, or destructive commands against production without explicit approval and safeguards.
- Do not add Docker to local development or make it a prerequisite for local Jenkins.
- Update `project_plan.md`, documentation, and milestone status as work progresses.

### Required milestone report

At the end of each milestone, report:

1. Summary of completed work.
2. Important files/directories created or changed.
3. Database migrations/schema changes and the Neon branch/database used (never reveal credentials).
4. Dependencies and exact versions added/changed.
5. Tests/checks executed and results.
6. Jenkins build number/result and stages.
7. Manual verification steps/results.
8. Git commit hash and working-tree status.
9. Known limitations, risks, and follow-up work.
10. Updated milestone tracker and acceptance criteria.

Do not automatically continue to the next milestone. Stop and wait for the user's explicit approval.

------------------------------------------------------------------------

## 19. Milestone status tracker

Update this section as work progresses.

| Milestone | Description | Status |
|---|---|---|
| M0 | Repository, Next.js, Neon, native services, Jenkins foundation | Complete (awaiting Jenkins SCM job run & M1 approval) |
| M1 | Authentication and user management | Not started |
| M2 | Organizations and teams | Not started |
| M3 | Event management | Not started |
| M4 | Ticket types and inventory | Not started |
| M5 | Event discovery | Not started |
| M6 | Reservations and simulated checkout | Not started |
| M7 | QR tickets and check-in | Not started |
| M8 | RabbitMQ workflows | Not started |
| M9 | Analytics and hardening | Not started |
| M10 | Production images and deployment | Not started |

------------------------------------------------------------------------

## 20. Final acceptance criteria

EventFlow is complete when:

- Users can register, authenticate, and manage profiles.
- Organizers can create organizations and manage teams.
- Organizers can create, publish, and manage events.
- Events support multiple ticket types and inventory.
- Visitors can discover and search published events.
- Attendees can reserve tickets without overselling.
- Reservation expiration releases inventory correctly.
- Confirmed reservations generate unique QR tickets.
- Authorized staff can scan and validate tickets.
- Duplicate check-ins are rejected.
- RabbitMQ processes notifications and background work.
- Failed messages retry and eventually dead-letter.
- Consumers are idempotent.
- Analytics and CSV reports work.
- Application and browser tests pass.
- Jenkins validates every change.
- Production Docker images build on a remote Linux environment.
- Jenkins can deploy and verify the production application.
- Local development works on Windows using Node.js/pnpm, Neon, and native RabbitMQ/Jenkins without Docker.

**Project principle:** Build a reliable, well-tested full-stack modular monolith with meaningful asynchronous workflows. Prefer correctness, maintainability, and demonstrable engineering decisions over unnecessary complexity.
