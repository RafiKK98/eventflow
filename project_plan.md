# EventFlow --- Project Plan

> **Purpose:** This document is the implementation source of truth for
> OpenCode and contributors.
>
> **Product:** EventFlow --- a full-stack event discovery, reservation,
> ticketing, and check-in platform.
>
> **Development environment:** Windows with Laravel Herd. Do not require
> Docker for local development.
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

-   Build a maintainable Laravel modular monolith with a versioned REST
    API.
-   Build a separate React SPA using TypeScript and shadcn/ui.
-   Use PostgreSQL as the primary persistent database.
-   Use RabbitMQ for meaningful asynchronous workflows.
-   Establish Jenkins CI from the first milestone, not at the end.
-   Develop and run the application locally through Laravel Herd and
    native Windows services.
-   Provide Dockerfiles and deployment assets for remote Linux image
    builds and production deployment only.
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

Use compatible, stable releases at project initialization. Do not
blindly upgrade major versions during milestone implementation. Record
exact versions in the repository and update this plan if a deliberate
version change is required.

  -----------------------------------------------------------------------
  Area                                Technology
  ----------------------------------- -----------------------------------
  Backend                             PHP and Laravel

  Backend API                         Laravel REST API, API Resources,
                                      Form Requests

  Authentication                      Laravel Sanctum, first-party SPA
                                      cookie authentication

  Authorization                       Policies and Spatie Laravel
                                      Permission, if compatible and
                                      justified

  Database                            PostgreSQL

  Frontend                            React + TypeScript + Vite

  UI                                  shadcn/ui, Radix UI primitives,
                                      Tailwind CSS

  Icons                               Lucide React

  Routing                             React Router

  Server state                        TanStack Query

  Client state                        Zustand only where needed

  Forms                               React Hook Form

  Validation                          Zod on frontend; Laravel validation
                                      on backend

  HTTP                                Axios

  Charts                              Recharts

  Dates                               Day.js

  Backend tests                       Pest

  Frontend tests                      Vitest + React Testing Library

  PHP formatting                      Laravel Pint

  PHP static analysis                 PHPStan + Larastan

  API documentation                   OpenAPI / Swagger

  Message broker                      RabbitMQ

  Queue integration                   A Laravel-compatible RabbitMQ queue
                                      driver, verified against selected
                                      Laravel version

  CI/CD                               Jenkins

  Source control / image registry     GitHub + GitHub Container Registry
                                      (GHCR)

  Local PHP environment               Laravel Herd

  Production web serving              Nginx + PHP-FPM

  Production packaging                Docker images, built remotely
  -----------------------------------------------------------------------

### Version-selection rules

At M0:

1.  Inspect the currently supported Laravel and PHP versions.
2.  Choose a Laravel version supported by the PHP version
    installed/configured in Herd.
3.  Choose a supported Node.js LTS version and pin it in `.nvmrc` or the
    repository's chosen version manager configuration.
4.  Use pnpm and commit `pnpm-lock.yaml`.
5.  Verify the RabbitMQ Laravel queue driver supports the chosen
    Laravel/PHP versions before adopting it.
6.  Pin dependency versions through lockfiles.
7.  Record the chosen versions in `docs/TECH_STACK.md`.

Do not assume a particular RabbitMQ package API without checking its
current documentation and compatibility.

------------------------------------------------------------------------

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

Use a **modular monolith** for Laravel. Do not split the application
into microservices.

-   One Laravel application.
-   One PostgreSQL database.
-   One versioned REST API.
-   Logical modules organized by domain.
-   RabbitMQ-backed asynchronous workers.
-   Separate React SPA in the same repository.

### High-level request flow

1.  React sends HTTPS/JSON requests to the Laravel API.
2.  Laravel authenticates and authorizes the request.
3.  Laravel validates input and executes domain logic.
4.  PostgreSQL stores authoritative business state.
5.  For asynchronous side effects, Laravel records an outbox message in
    the same database transaction.
6.  An outbox publisher sends messages to RabbitMQ.
7.  Queue consumers process notifications, ticket generation, reminders,
    and reports.
8.  Consumers are idempotent and acknowledge messages only after
    successful processing.

### Repository layout

Use this as the target structure. Laravel's generated files should
remain in their conventional locations; do not force every file into
this example if it conflicts with framework conventions.

``` text
eventflow/
├── backend/
│   ├── app/
│   │   ├── Actions/
│   │   ├── Console/
│   │   ├── Enums/
│   │   ├── Events/
│   │   ├── Exceptions/
│   │   ├── Http/
│   │   │   ├── Controllers/Api/V1/
│   │   │   ├── Middleware/
│   │   │   ├── Requests/
│   │   │   └── Resources/
│   │   ├── Jobs/
│   │   ├── Listeners/
│   │   ├── Models/
│   │   ├── Notifications/
│   │   ├── Policies/
│   │   └── Services/
│   ├── database/
│   │   ├── factories/
│   │   ├── migrations/
│   │   └── seeders/
│   ├── routes/
│   ├── tests/
│   ├── Dockerfile
│   └── composer.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   │   ├── ui/
│   │   │   └── shared/
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   ├── organizations/
│   │   │   ├── events/
│   │   │   ├── tickets/
│   │   │   ├── reservations/
│   │   │   ├── check-in/
│   │   │   ├── notifications/
│   │   │   └── analytics/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── lib/
│   │   ├── routes/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── stores/
│   │   └── types/
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── infrastructure/
│   └── nginx/
│       ├── backend.conf
│       └── frontend.conf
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
├── .gitignore
├── README.md
└── project_plan.md
```

### Backend conventions

-   Keep controllers thin.
-   Use Form Requests for request validation.
-   Use API Resources for response serialization.
-   Use policies for resource authorization.
-   Put complex domain operations in Actions or Services.
-   Use enums for finite status values.
-   Use database transactions for multi-step business operations.
-   Avoid business logic in Eloquent model observers unless there is a
    clear reason.
-   Keep API routes versioned under `/api/v1`.
-   Return consistent error response structures.
-   Never trust frontend-provided user IDs, roles, prices, inventory,
    totals, or permissions.

### Frontend conventions

-   Organize by feature/domain.
-   Keep shared primitives in `components/ui` and reusable application
    components in `components/shared`.
-   Use TanStack Query for remote/server state.
-   Use Zustand only for genuinely shared client-only state.
-   Use React Hook Form + Zod for forms.
-   Keep API calls in feature service modules.
-   Keep shared API configuration and error handling in
    `lib`/`services`.
-   Avoid giant components and giant global stores.
-   Avoid making the entire application a client component
    unnecessarily.
-   Use route-level lazy loading where appropriate.
-   Keep TypeScript strict; avoid `any`.

------------------------------------------------------------------------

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

-   Registration and login.
-   Logout.
-   Email verification.
-   Password reset.
-   Profile editing.
-   Avatar upload.
-   Global platform roles.
-   Organization memberships.
-   Secure session handling.

Authentication:

-   Use Laravel Sanctum for first-party SPA cookie authentication.
-   Use secure, HttpOnly, SameSite cookies.
-   Configure Sanctum stateful domains, CORS, CSRF, and local
    development origins correctly.
-   Do not store long-lived bearer tokens in localStorage.
-   Use HTTPS in production.
-   Apply rate limits to authentication endpoints.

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

## 7. PostgreSQL data model

Proposed primary tables:

  -----------------------------------------------------------------------
  Table                               Purpose
  ----------------------------------- -----------------------------------
  `users`                             User accounts

  `organizations`                     Organizer organizations

  `organization_user`                 Organization membership and
                                      membership role

  `roles` / `permissions`             Global role/permission definitions
                                      if using package

  `events`                            Event records

  `event_categories`                  Event categories

  `event_staff`                       Event-specific staff assignments

  `ticket_types`                      Ticket type and inventory
                                      configuration

  `reservations`                      Reservation header

  `reservation_items`                 Ticket type, quantity, price
                                      snapshot

  `tickets`                           Individual ticket records

  `check_ins`                         Ticket check-in records

  `notifications`                     In-app notifications

  `media`                             Uploaded file metadata, if not
                                      using a suitable package

  `outbox_messages`                   Transactional outbox

  `processed_messages`                Consumer idempotency records

  `activity_logs`                     Important user/system actions

  `organization_invitations`          Secure organization invitations
  -----------------------------------------------------------------------

### Key relationships

-   User belongs to many organizations through `organization_user`.
-   Organization has many events.
-   Event belongs to a category.
-   Event has many ticket types.
-   Event has many assigned staff through `event_staff`.
-   User creates many reservations.
-   Event receives many reservations.
-   Reservation has many reservation items.
-   Reservation item references a ticket type.
-   Confirmed reservation produces individual tickets.
-   Ticket has at most one successful check-in.
-   User receives many notifications.

### Database engineering requirements

-   Use foreign keys.
-   Add unique constraints for slugs, ticket codes/tokens, and
    idempotency keys as appropriate.
-   Index foreign keys and frequently filtered columns.
-   Add composite indexes based on actual query patterns.
-   Use `numeric/decimal` for money, never floating-point.
-   Store timestamps consistently in UTC; preserve event time zone
    separately.
-   Use explicit enum/status strategy (document whether PHP enums +
    strings or PostgreSQL enums are used).
-   Use soft deletes only where they make sense; do not soft-delete
    inventory or financial history in a way that breaks invariants.
-   Add database constraints for important invariants where practical.
-   Use factories and seeders for repeatable development data.
-   Document schema and inventory counter semantics in
    `docs/DATABASE.md`.

------------------------------------------------------------------------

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

Use Laravel Scheduler to find due pending reservations and dispatch
expiration work. The worker must re-check state and expiration inside a
transaction. Do not rely solely on a delayed RabbitMQ message as the
authoritative expiration mechanism.

### Event reminders

Use the scheduler to identify upcoming events and eligible confirmed
attendees. Dispatch idempotent reminder messages. Ensure a reminder type
is not sent twice to the same reservation.

### Local RabbitMQ

Install RabbitMQ and its Erlang prerequisite natively on Windows. Enable
the Management Plugin. Use a dedicated local user/vhost for EventFlow
rather than the default guest account for application connections.

------------------------------------------------------------------------

## 9. Local development on Windows with Laravel Herd

**Docker must not be required for local development or local testing.**

Use Laravel Herd to open and run the Laravel project. Keep the backend
in the Herd-managed project directory and use Herd's PHP runtime.

### Local services

  Service       Local approach
  ------------- ---------------------------------------------
  Laravel/PHP   Laravel Herd
  Composer      Herd-provided or installed Composer
  Frontend      Node.js + pnpm
  PostgreSQL    Native Windows PostgreSQL service
  DB UI         pgAdmin or DBeaver
  RabbitMQ      Native Windows RabbitMQ + Erlang
  Jenkins       Native Windows Jenkins installation/service
  Git           Git for Windows
  Docker        Not installed/used locally

### Herd project layout

Keep the Laravel application in `backend/`. Configure Herd to
recognize/open that directory. The frontend remains in `frontend/` and
runs through Vite.

Use Herd's site/domain configuration for a stable local backend hostname
if desired. Do not assume `php artisan serve` is required when Herd is
serving the project.

### Suggested local URLs

These are defaults and may be changed to match Herd configuration:

  Service               Address
  --------------------- -------------------------------------------------
  Laravel API           Herd-managed local domain, documented in `.env`
  React/Vite            `http://localhost:5173`
  PostgreSQL            `127.0.0.1:5432`
  RabbitMQ AMQP         `127.0.0.1:5672`
  RabbitMQ Management   `http://localhost:15672`
  Jenkins               `http://localhost:8080`

### Local commands

Backend:

``` powershell
cd backend
composer install
php artisan key:generate
php artisan migrate
```

Use Herd to serve/open the Laravel project. If using Herd's terminal,
verify `php`, `composer`, and `php artisan` resolve to the expected Herd
runtime.

Frontend:

``` powershell
cd frontend
pnpm install
pnpm dev
```

Queue worker:

``` powershell
cd backend
php artisan queue:work rabbitmq
```

Scheduler during development:

``` powershell
cd backend
php artisan schedule:work
```

Run each long-running process in a separate terminal or configure a
suitable native Windows process manager later. Do not make a Docker
Compose file a prerequisite for any local workflow.

### Local environment configuration

Backend `.env.example` should document variables such as:

``` dotenv
APP_NAME=EventFlow
APP_ENV=local
APP_DEBUG=true
APP_URL=http://eventflow.test

DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=eventflow
DB_USERNAME=eventflow
DB_PASSWORD=

SESSION_DRIVER=database
QUEUE_CONNECTION=rabbitmq

RABBITMQ_HOST=127.0.0.1
RABBITMQ_PORT=5672
RABBITMQ_USER=eventflow
RABBITMQ_PASSWORD=
RABBITMQ_VHOST=eventflow

MAIL_MAILER=log
```

Frontend `.env.example` should document the API base URL and any
public-only build-time variables.

Do not commit `.env` files, credentials, SMTP passwords, or production
secrets.

### Sanctum local setup

Choose and document a stable local domain strategy. Configure:

-   `SANCTUM_STATEFUL_DOMAINS`.
-   Session cookie domain.
-   CORS allowed origins.
-   `supports_credentials`.
-   CSRF cookie initialization.
-   Axios `withCredentials`.
-   Axios `withXSRFToken` where supported by the chosen Axios version.

Prefer same-site local domains or a Vite proxy if that simplifies cookie
behavior. Verify login, CSRF, refresh, logout, and protected API calls
in a real browser.

------------------------------------------------------------------------

## 10. Jenkins CI from M0

Jenkins must be installed/configured during M0. The first Jenkinsfile
should exist before feature development.

### Local Jenkins approach

Run Jenkins natively on Windows. It should execute local CI using
installed tools and native services.

The Jenkins agent must have access to:

-   Git.
-   The selected PHP runtime and Composer.
-   Node.js and pnpm.
-   PostgreSQL test database.
-   RabbitMQ test vhost or test broker.
-   Required environment variables/credentials.

Do not make Docker Desktop, Docker Engine, or local container execution
a dependency of local Jenkins CI.

### Pipeline progression

  -----------------------------------------------------------------------
  Milestone                           Jenkins responsibility
  ----------------------------------- -----------------------------------
  M0                                  Checkout, dependency/config
                                      validation, initial
                                      backend/frontend checks

  M1                                  Backend auth tests and frontend
                                      validation/tests

  M2--M7                              Run all relevant backend/frontend
                                      tests on each change

  M8                                  RabbitMQ integration tests,
                                      worker/retry/idempotency checks

  M9                                  Full quality gates and production
                                      build checks

  M10                                 Remote Linux Docker image build,
                                      GHCR push, deployment, smoke tests
  -----------------------------------------------------------------------

### Suggested pipeline stages

1.  Checkout.
2.  Detect changed areas if useful, without skipping required full
    validation on main.
3.  Install backend dependencies.
4.  Install frontend dependencies.
5.  PHP formatting check (Pint test mode).
6.  PHP static analysis (Larastan).
7.  Backend unit/feature tests.
8.  Frontend lint.
9.  Frontend TypeScript check.
10. Frontend unit/component tests.
11. Frontend production build.
12. API/integration tests.
13. RabbitMQ integration tests when relevant.
14. Archive test reports/build artifacts.
15. On main/release branch: invoke remote Linux build/deployment agent.
16. Build and tag images.
17. Push to GHCR.
18. Deploy.
19. Health/smoke checks.
20. Report deployment result.

### CI requirements

-   Use Jenkins credentials store; never hardcode secrets in
    Jenkinsfile.
-   Pin tool versions where practical.
-   Use lockfile-based dependency installs.
-   Fail the pipeline on lint, type, test, or build errors.
-   Archive test reports.
-   Avoid exposing `.env` or secret values in logs.
-   Prevent unsafe concurrent deployments.
-   Use a protected main branch and pull requests.
-   Use GitHub webhooks where practical.
-   Keep Jenkinsfile in source control.
-   Document Jenkins installation, plugins, credentials, and agent setup
    in `jenkins/README.md`.

### Remote Docker builds

At M10, use a remote Linux Jenkins agent/build host with Docker
installed. It can build the Dockerfiles and push images to GHCR. The
Windows development machine does not need Docker.

If no remote host is available during early development, keep
image-build/deploy stages disabled or gated, but keep CI stages fully
operational.

------------------------------------------------------------------------

## 11. Docker and production packaging

Docker is for production packaging/deployment only. Do not add a local
Docker Compose dependency to developer instructions.

### Backend image

Create `backend/Dockerfile` for the Laravel PHP-FPM application.

Requirements:

-   Use a supported PHP base image compatible with the selected Laravel
    version.
-   Install required PHP extensions for PostgreSQL, intl, zip, bcmath,
    pcntl, and other verified requirements.
-   Install Composer dependencies from `composer.lock`.
-   Use `--no-dev` and optimized autoloading in production.
-   Do not copy `.env`.
-   Set correct writable permissions for Laravel storage/cache.
-   Run as a non-root user where practical.
-   Configure OPcache.
-   Provide a predictable PHP-FPM entrypoint.
-   Ensure the same image can run API PHP-FPM and queue/scheduler
    commands with different container commands.

### Backend Nginx image/configuration

Provide a separate Nginx configuration/image if the chosen deployment
topology requires it. Nginx should serve Laravel's `public` directory
and forward PHP requests to PHP-FPM. Deny access to sensitive files and
dotfiles.

### Frontend image

Create `frontend/Dockerfile` as a multi-stage build:

-   Node build stage.
-   Install with frozen pnpm lockfile.
-   Build Vite static output.
-   Nginx runtime stage.
-   SPA fallback routing.
-   Proxy `/api` and Sanctum endpoints to the backend web entry point
    when using a same-origin deployment.

Important: Vite `VITE_*` values are embedded at build time and are
public. Never put secrets in frontend build variables.

### Production topology

A possible deployment:

-   Public Nginx/reverse proxy with HTTPS.
-   Frontend static site served by Nginx.
-   Backend Nginx + PHP-FPM.
-   Laravel queue worker process using the backend image.
-   Laravel scheduler process using the backend image or host scheduler.
-   Managed PostgreSQL or separately hosted PostgreSQL.
-   Managed RabbitMQ or separately hosted RabbitMQ.
-   GHCR for images.
-   Jenkins on a separate CI host/agent.

Do not put database passwords or RabbitMQ credentials in images. Inject
secrets at runtime.

### Container process model

Do not run unrelated long-lived processes under one improvised shell
command. Run PHP-FPM, queue worker, and scheduler as separate
processes/services using the same backend image and distinct commands.

### Docker ignore files

Create appropriate `.dockerignore` files for backend and frontend.
Exclude:

-   `.env` and secret files.
-   `.git`.
-   Local logs.
-   Local caches.
-   `node_modules` from frontend build context where appropriate.
-   `vendor` from backend build context where dependencies are installed
    inside the image.
-   Test artifacts not needed at runtime.

Validate image build and runtime configuration on the remote Linux build
agent.

------------------------------------------------------------------------

## 12. Testing strategy

Tests must be written as features are implemented, not deferred to the
end.

### Backend

-   Pest unit tests for domain logic.
-   Pest feature/API tests.
-   PostgreSQL integration tests.
-   Authorization and policy tests.
-   Transaction and concurrency tests.
-   Queue/consumer tests.
-   Outbox publisher tests.
-   Idempotency tests.

### Frontend

-   Vitest.
-   React Testing Library.
-   Component behavior tests.
-   Form validation tests.
-   Route/permission UX tests.
-   API state/error/loading tests.

### Critical scenarios

#### Inventory concurrency

Given one remaining ticket and two simultaneous reservation attempts,
exactly one reservation succeeds. The inventory must never become
negative or exceed capacity.

#### Reservation expiration

An expired pending reservation releases inventory once. A confirmed
reservation must never have inventory released by a late expiration job.

#### Confirmation/expiration race

If confirmation and expiration run concurrently, only one valid state
transition wins. Both operations must be transaction-safe and
idempotent.

#### Duplicate check-in

Two simultaneous scans of one valid ticket must result in at most one
successful check-in.

#### Duplicate message delivery

A message delivered more than once must not create duplicate tickets,
send duplicate business notifications, or repeat a non-idempotent
operation.

#### Worker failure

A failed consumer must retry according to policy and eventually
dead-letter the message. It must not loop forever or acknowledge failed
work.

#### Authorization isolation

Users must not access another user's reservations or another
organization's private resources by guessing IDs.

#### API validation

Invalid input, invalid state transitions, and unauthorized operations
must return consistent, appropriate error responses.

------------------------------------------------------------------------

## 13. Milestone roadmap

Every milestone must finish with:

-   Implemented scope.
-   Automated tests.
-   Passing Jenkins pipeline.
-   Updated documentation.
-   No known regressions in previous milestones.
-   A meaningful Git commit.
-   Updated completion status in this plan.

Do not start the next milestone until the current milestone's acceptance
criteria pass, unless a documented dependency requires otherwise.

### M0 --- Repository, local environment, and CI foundation

**Goal:** Both applications and all required local services are ready,
and Jenkins runs from the start.

Tasks:

1.  Create GitHub repository and initialize Git.
2.  Create monorepo structure.
3.  Configure Laravel Herd and PHP.
4.  Create Laravel backend.
5.  Create React + TypeScript + Vite frontend.
6.  Configure pnpm and commit lockfile.
7.  Install Tailwind and initialize shadcn/ui.
8.  Establish EventFlow design tokens, typography, light/dark theme, and
    base layouts.
9.  Install/configure native PostgreSQL.
10. Create local database/user.
11. Install Erlang and RabbitMQ natively.
12. Enable RabbitMQ Management Plugin and create dedicated user/vhost.
13. Install Jenkins natively.
14. Configure GitHub repository integration/webhook.
15. Create initial Jenkinsfile.
16. Configure backend/frontend environment examples.
17. Configure local CORS/Sanctum strategy.
18. Create initial docs and README.
19. Add backend/frontend health or smoke checks.

Acceptance criteria:

-   Herd serves the Laravel backend.
-   Vite starts the React frontend.
-   React can call a test API endpoint.
-   PostgreSQL connection works.
-   RabbitMQ connection and management UI work.
-   Jenkins checks out the repository and runs initial backend/frontend
    validation.
-   No local Docker installation is required.
-   `.env` and credentials are not committed.

### M1 --- Authentication and user management

Backend:

-   Registration.
-   Login/logout.
-   Sanctum SPA authentication.
-   Email verification.
-   Password reset.
-   Profile management.
-   Roles/permissions.
-   Policies.
-   Rate limits.

Frontend:

-   Login/register.
-   Forgot/reset password.
-   Profile page.
-   Protected routes.
-   Auth state and session handling.
-   Form validation and feedback.

Acceptance criteria:

-   Full browser-based login/logout flow works with CSRF/cookies.
-   Users can register and verify email through the configured
    local/test mail flow.
-   Protected endpoints reject unauthenticated users.
-   Authorization tests pass.
-   Jenkins passes.

### M2 --- Organizations and teams

Backend:

-   Organization CRUD.
-   Membership pivot.
-   Invitations.
-   Invitation acceptance.
-   Membership roles.
-   Ownership rules.
-   Member removal.

Frontend:

-   Create organization.
-   Organization settings.
-   Member list.
-   Invite flow.
-   Invitation management.
-   Role assignment.

Acceptance criteria:

-   An organizer can create/manage an organization.
-   Members can join through secure invitations.
-   Cross-organization access is rejected.
-   Tests and Jenkins pass.

### M3 --- Event management

Backend:

-   Event CRUD.
-   Categories.
-   Venue/location and time zone.
-   Banner upload.
-   Draft/publish/cancel/complete transitions.
-   Staff assignments.
-   Event policies.

Frontend:

-   Organizer dashboard shell.
-   Event list.
-   Create/edit event forms.
-   Event details.
-   Category management.
-   Publishing controls.
-   Status/registration availability display.

Acceptance criteria:

-   Organizers can create and publish events.
-   Only authorized users can manage events.
-   Public API exposes only published, intentionally public fields.
-   Tests and Jenkins pass.

### M4 --- Ticket types and inventory

Backend:

-   Ticket type CRUD.
-   Price/currency.
-   Capacity.
-   Sale windows.
-   Purchase quantity limits.
-   Availability calculations.
-   Inventory constraints.

Frontend:

-   Ticket type management.
-   Create/edit ticket dialogs/forms.
-   Pricing and capacity display.
-   Availability status.

Acceptance criteria:

-   Events support multiple ticket types.
-   Invalid prices, capacities, and date windows are rejected.
-   Inventory invariants are tested.
-   Tests and Jenkins pass.

### M5 --- Event discovery

Backend:

-   Public listing.
-   Search.
-   Filters.
-   Sorting.
-   Pagination.
-   Event detail.
-   Featured events.

Frontend:

-   Landing page.
-   Discovery/listing page.
-   Event cards.
-   Search/filter controls.
-   Event details.
-   Responsive public navigation.

Acceptance criteria:

-   Visitors can discover published events without login.
-   Filters and pagination work.
-   Draft/cancelled/private data is not exposed.
-   Tests and Jenkins pass.

### M6 --- Reservations and simulated checkout

Backend:

-   Reservation and item models.
-   Temporary holds.
-   Transactional inventory locking.
-   Confirmation.
-   Expiration.
-   Cancellation policy.
-   Booking history.
-   Idempotent state transitions.

Frontend:

-   Ticket selection.
-   Booking summary.
-   Simulated checkout.
-   Countdown.
-   Confirmation.
-   Reservation history/details.

Acceptance criteria:

-   A user can reserve available tickets.
-   Inventory cannot oversell under concurrent requests.
-   Expiration releases inventory exactly once.
-   Confirmation/expiration race is handled.
-   Duplicate confirmation is safe.
-   No real payment data is collected.
-   Tests and Jenkins pass.

### M7 --- QR tickets and check-in

Backend:

-   Ticket issuance model/service.
-   Unique ticket token/code.
-   QR payload generation.
-   Ticket validation.
-   Atomic check-in.
-   Staff assignment enforcement.
-   Check-in history.

Frontend:

-   My Tickets.
-   Ticket detail/download.
-   QR display.
-   Check-in dashboard.
-   Camera scanner.
-   Manual code lookup.
-   Result states and statistics.

Acceptance criteria:

-   Confirmed reservations produce one ticket per unit.
-   Valid tickets can be checked in.
-   Duplicate scans are rejected.
-   Unauthorized staff cannot check in tickets for unassigned events.
-   Tests and Jenkins pass.

### M8 --- RabbitMQ asynchronous workflows

Backend:

-   Verify/install Laravel RabbitMQ driver.
-   Configure exchanges, queues, bindings, and DLX.
-   Implement transactional outbox.
-   Implement publisher.
-   Implement notification consumer.
-   Implement ticket-generation consumer.
-   Implement reminders.
-   Implement report consumer.
-   Implement retries and idempotency.
-   Add structured logging and monitoring.

Frontend:

-   Notification center.
-   Read/unread state.
-   Notification history.
-   Report status/download.

Acceptance criteria:

-   Important domain events are recorded in the outbox in the same DB
    transaction.
-   Publisher safely retries failed publishing.
-   Consumers acknowledge only successful work.
-   Duplicate deliveries are safe.
-   Retry limits and dead-letter behavior work.
-   Email/in-app notification workflows work.
-   Tests and Jenkins pass.

### M9 --- Analytics, reports, and hardening

Backend:

-   Organizer analytics.
-   Admin analytics.
-   Reservation/ticket/attendance aggregates.
-   CSV generation.
-   Activity logs.
-   Query/index optimization.
-   Security review.

Frontend:

-   Organizer dashboard charts.
-   Admin dashboard.
-   Date filters.
-   KPI cards.
-   CSV/report interface.
-   Empty/loading/error states.

Quality:

-   Full authorization audit.
-   Upload validation/security.
-   Rate-limit review.
-   Logging/error review.
-   Accessibility review.
-   Responsive UI review.
-   Performance review.
-   Full regression suite.

Acceptance criteria:

-   Analytics match underlying database records.
-   CSV exports are correct and authorized.
-   No known critical/high security issues remain.
-   Full test suite and Jenkins pass.

### M10 --- Production images and continuous deployment

Tasks:

1.  Finalize backend Dockerfile.
2.  Finalize backend Nginx configuration/image.
3.  Finalize frontend Dockerfile.
4.  Add `.dockerignore` files.
5.  Configure production runtime environment.
6.  Provision remote Linux build/deployment host.
7.  Configure Jenkins remote agent/credentials.
8.  Build versioned images.
9.  Push images to GHCR.
10. Deploy backend/frontend.
11. Configure PostgreSQL and RabbitMQ endpoints.
12. Run migrations safely.
13. Start queue workers.
14. Configure scheduler.
15. Configure HTTPS and reverse proxy.
16. Run health/smoke checks.
17. Verify queue processing.
18. Document backup and rollback procedures.

Acceptance criteria:

-   Images build on remote Linux without Docker on the developer's
    Windows machine.
-   Images are pushed to GHCR.
-   Production deployment is automated by Jenkins.
-   Secrets are injected at runtime.
-   Health checks pass.
-   API, frontend, database, and RabbitMQ connectivity work.
-   Queue workers and scheduler operate.
-   Rollback procedure is documented and tested where feasible.

------------------------------------------------------------------------

## 14. Jenkinsfile implementation guidance

The Jenkinsfile should be introduced in M0 and expanded incrementally.

Use declarative pipeline where practical. Prefer named stages and clear
failure messages.

Potential stages:

``` text
Checkout
 ├── Backend Dependencies
 ├── Frontend Dependencies
 ├── PHP Formatting
 ├── PHP Static Analysis
 ├── Backend Tests
 ├── Frontend Lint
 ├── Frontend Typecheck
 ├── Frontend Tests
 ├── Frontend Production Build
 ├── API / Integration Tests
 ├── RabbitMQ Integration Tests
 └── Main/Release only
      ├── Remote Docker Build
      ├── Push to GHCR
      ├── Deploy
      └── Smoke Tests
```

Implementation notes:

-   Do not assume Linux shell syntax on a native Windows Jenkins agent;
    use PowerShell or explicitly provision a suitable agent.
-   Use Jenkins credentials binding.
-   Do not echo secrets.
-   Use PostgreSQL test database credentials separate from development
    credentials.
-   Ensure test data is isolated and cleaned.
-   RabbitMQ integration tests should use a dedicated test vhost/queues.
-   Avoid concurrent production deployments.
-   Keep CI usable even when remote deployment infrastructure is
    unavailable.
-   Document all required Jenkins plugins and tool installations.
-   Add branch/PR behavior and main-branch deployment gates.

------------------------------------------------------------------------

## 15. Security and operational requirements

-   Sanctum cookie-based SPA authentication.
-   CSRF protection.
-   Strict CORS configuration.
-   Backend authorization for every protected resource.
-   Request validation through Form Requests.
-   Rate limiting on login, registration, booking, and sensitive
    endpoints.
-   Safe upload MIME/type/size validation.
-   Store uploads outside executable paths.
-   Use unguessable ticket tokens.
-   Never place personal data in QR payloads.
-   Protect RabbitMQ management credentials.
-   Use TLS in production.
-   Keep secrets out of Git, frontend bundles, Docker images, and logs.
-   Use structured logs with correlation IDs.
-   Avoid logging passwords, tokens, or sensitive personal data.
-   Implement database backup/restore guidance.
-   Monitor queue depth, failed jobs/messages, and worker health.
-   Provide health endpoints that do not disclose secrets or
    infrastructure details.

------------------------------------------------------------------------

## 16. Documentation requirements

Maintain these documents as implementation progresses:

-   `README.md`: project overview, prerequisites, local setup, commands,
    testing.
-   `project_plan.md`: this plan; milestone status and accepted
    decisions.
-   `docs/TECH_STACK.md`: exact dependency/runtime versions and
    rationale.
-   `docs/ARCHITECTURE.md`: system boundaries and request/message flows.
-   `docs/DATABASE.md`: ERD, schema, constraints, indexes, inventory
    semantics.
-   `docs/API.md`: endpoint documentation and authentication behavior.
-   `docs/RABBITMQ.md`: exchanges, queues, routing, message schemas,
    retries, DLQ.
-   `docs/DEPLOYMENT.md`: image build, GHCR, deployment, environment,
    migrations, rollback.
-   `jenkins/README.md`: Jenkins setup, plugins, tools, credentials,
    agents, webhook.

Update documentation in the same milestone that changes the behavior or
architecture.

------------------------------------------------------------------------

## 17. Definition of done for every milestone

A milestone is complete only when:

1.  All listed functional requirements are implemented.
2.  Backend and frontend code follow the agreed architecture.
3.  Relevant automated tests exist and pass.
4.  Formatting, lint, typecheck, and static analysis pass.
5.  Jenkins pipeline is green.
6.  No secrets or local-only files are committed.
7.  Documentation is updated.
8.  Manual smoke checks are completed for user-visible flows.
9.  Database migrations work from a clean database.
10. A meaningful Git commit is created.
11. The working tree is clean, unless explicitly documented otherwise.
12. The milestone status and any deviations are recorded in
    `project_plan.md`.

Do not claim a feature is complete merely because the UI exists. Verify
backend authorization, persistence, failure states, and tests.

------------------------------------------------------------------------

## 18. Instructions for OpenCode

Treat this document as the source of truth.

### Working method

-   Work on one milestone at a time.
-   Before implementation, inspect the existing repository and current
    milestone status.
-   Do not overwrite existing work or make broad unrelated refactors.
-   Do not silently change the stack or architecture.
-   If a required package is incompatible, investigate alternatives and
    document the decision before proceeding.
-   Do not invent environment values, credentials, or external service
    availability.
-   Ask the user only when a decision genuinely blocks safe progress.
-   Prefer complete, production-minded implementations over placeholder
    code.
-   Do not add Docker as a local development prerequisite.
-   Use Laravel Herd as the expected local way to open and run the
    backend.
-   Keep Jenkins functional from M0 onward.
-   Add tests alongside each feature.
-   Run the relevant checks before declaring a task complete.
-   Do not skip failing tests or weaken assertions to obtain a green
    pipeline.
-   Never commit `.env`, credentials, generated secrets, or private
    keys.
-   Do not add real payment processing.
-   Keep RabbitMQ workflows idempotent and failure-safe.
-   Update this plan's milestone status and documentation after
    completing work.

### Required milestone report

At the end of each milestone, report:

1.  Summary of completed work.
2.  Important files/modules added or changed.
3.  Database migrations and schema changes.
4.  Tests/checks executed and their results.
5.  Jenkins build result.
6.  Manual verification performed.
7.  Commit hash and working-tree status.
8.  Known limitations or deferred work.
9.  Updated milestone status in this file.

Do not start the next milestone automatically unless the user explicitly
asks OpenCode to continue.

------------------------------------------------------------------------

## 19. Milestone status tracker

Update this section as work progresses.

  -----------------------------------------------------------------------
  Milestone               Description             Status
  ----------------------- ----------------------- -----------------------
  M0                      Repository, Herd, local In progress
                          services, Jenkins       
                          foundation              

  M1                      Authentication and user Not started
                          management              

  M2                      Organizations and teams Not started

  M3                      Event management        Not started

  M4                      Ticket types and        Not started
                          inventory               

  M5                      Event discovery         Not started

  M6                      Reservations and        Not started
                          simulated checkout      

  M7                      QR tickets and check-in Not started

  M8                      RabbitMQ workflows      Not started

  M9                      Analytics and hardening Not started

  M10                     Production images and   Not started
                          CD                      
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 20. Final acceptance criteria

EventFlow is complete when:

-   Users can register, authenticate, and manage profiles.
-   Organizers can create organizations and manage teams.
-   Organizers can create, publish, and manage events.
-   Events support multiple ticket types and inventory.
-   Visitors can discover and search published events.
-   Attendees can reserve tickets without overselling.
-   Reservation expiration releases inventory correctly.
-   Confirmed reservations generate unique QR tickets.
-   Authorized staff can scan and validate tickets.
-   Duplicate check-ins are rejected.
-   RabbitMQ processes notifications and background work.
-   Failed messages retry and eventually dead-letter.
-   Consumers are idempotent.
-   Analytics and CSV reports work.
-   Backend and frontend automated tests pass.
-   Jenkins validates every change.
-   Production Docker images build on a remote Linux environment.
-   Jenkins can deploy and verify the production application.
-   Local development remains possible using Laravel Herd and native
    Windows services without Docker.

**Project principle:** Build a reliable, well-tested modular monolith
with meaningful asynchronous workflows. Prefer correctness,
maintainability, and demonstrable engineering decisions over unnecessary
complexity.
