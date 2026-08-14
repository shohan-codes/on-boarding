# `server`

NestJS + Prisma/PostgreSQL backend for authentication, resumable ecommerce onboarding, store launch readiness, media uploads, and published storefront reads.

## Responsibilities

The server is the product-domain and API-contract source of truth. It owns:

- NestJS controllers/DTOs/services;
- authentication and authorization rules;
- onboarding state transitions and finalization;
- store/dashboard readiness rules;
- Prisma schema, migrations, and generated client;
- Swagger/OpenAPI metadata consumed by `@workspace/api`.

Generic NestJS infrastructure is imported from `@workspace/nestjs` rather than duplicated here.

## Request pipeline

```mermaid
flowchart LR
    HTTP[HTTP request] --> Logger[RequestLoggerMiddleware]
    Logger --> Throttle[ThrottlerGuard]
    Throttle --> Auth[JwtAuthGuard]
    Auth --> Roles[RolesGuard]
    Roles --> Validate[ApiValidationPipe]
    Validate --> Controller[Feature controller]
    Controller --> Service[Feature service]
    Service --> Prisma[Prisma Client]
    Prisma --> DB[(PostgreSQL)]
    Service --> Envelope[ResponseEnvelopeInterceptor]
    Envelope --> HTTP2[HTTP response]
```

Shared guards/pipes/interceptors/Prisma lifecycle helpers come from `@workspace/nestjs`; domain services stay in this app.

## Feature modules

- `auth` — owner registration/login and JWT sessions.
- `onboarding` — eight-step resumable onboarding, optional-step skip, CSV import, draft state, and idempotent finalization.
- `dashboard` — owner-scoped launch checklist, successful test-order action, and publish action.
- `media` — authenticated local image upload plus public image reads.
- `storefront` — public read-only published-store endpoint.
- root app module — global config, throttling, shared auth/roles/validation/envelope pipeline, Prisma registration, and request logging.

## Persistence

- Prisma schema: `prisma/schema.prisma`
- Migrations: `prisma/migrations/`
- Seed: `prisma/seed.ts`

Onboarding draft collections are stored as JSON on `OnboardingSession`. Completion validates that session and materializes the normalized `Store` graph in one transaction. See [`../../docs/database-schema.md`](../../docs/database-schema.md).

Important guarantees:

- onboarding is resolved from the authenticated owner, never from client-supplied ownership identity;
- Business and Preferences are required before later steps can complete;
- optional steps retain explicit `COMPLETED`/`SKIPPED` state;
- `Store.onboardingSessionId` is unique, making completion idempotent and safe against concurrent duplicate creation;
- initial store roles, owner membership, subscription, and launch checklist are created with the store;
- post-onboarding settings update the existing store without reopening onboarding;
- public storefront data is gated by `publishedAt`, and publishing requires readiness/test-order rules.

## Environment

Copy `.env.example` to `.env`.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string. |
| `PORT` | HTTP port, default `5000`. |
| `CORS_ORIGIN` | Allowed web origin, default `http://localhost:3000`. |
| `JWT_SECRET` | JWT signing secret used by `AuthSupportModule`. |
| `API_TITLE` / `API_DESCRIPTION` / `API_VERSION` | Optional Swagger metadata. |
| `TRIAL_DAYS` | Optional trial duration; empty means no configured end date. |
| `UPLOAD_DIR` | Local image storage path. |

## Commands

Run from the repository root:

```bash
pnpm --filter server dev
pnpm --filter server build
pnpm --filter server typecheck
pnpm --filter server lint
pnpm --filter server test
pnpm --filter server test:e2e
```

Database commands:

```bash
pnpm --filter server prisma:generate
pnpm --filter server prisma:migrate
pnpm --filter server prisma:deploy
pnpm --filter server prisma:seed
pnpm --filter server prisma:studio
pnpm --filter server db:test
```

OpenAPI:

```bash
pnpm --filter server openapi:generate
```

That writes `apps/server/openapi.json`. Root `pnpm api:generate` additionally regenerates `@workspace/api` through the live Swagger JSON endpoint.

## Tests

- service/unit tests live beside server source files;
- e2e coverage lives under `test/`;
- Prisma unit tests use `@workspace/nestjs/prisma/testing` mocks rather than a real database;
- database connectivity can be checked separately with `db:test`.

## Boundaries

Do not:

- import from `apps/web`;
- move product DTOs/domain rules into `@workspace/nestjs`;
- query Prisma directly from controllers when the feature service owns the use case;
- manually maintain a second client contract for the web app;
- seed hardcoded demo credentials unless the product explicitly requires them.

See [`../../docs/architecture.md`](../../docs/architecture.md), [`../../skills/server-convention.md`](../../skills/server-convention.md), and [`../../skills/nestjs.md`](../../skills/nestjs.md).
