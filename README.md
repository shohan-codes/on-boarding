# SaaS Ecommerce Onboarding

Full-stack guided ecommerce store onboarding built as a pnpm/Turborepo monorepo. The backend owns the API contract, `@workspace/api` is generated from OpenAPI, and the web app consumes that generated client instead of duplicating DTOs.

## Stack

- **Workspace:** pnpm 11 + Turborepo
- **Web:** Next.js 16 App Router, React 19, TanStack Query, Tailwind CSS v4, Zustand for auth session state
- **Server:** NestJS 11, JWT, Swagger/OpenAPI, class-validator, Prisma 7, PostgreSQL
- **Typed API:** Orval-generated `@workspace/api`
- **Shared packages:** reusable React UI/hooks, reusable NestJS infrastructure, ESLint and TypeScript configs
- **Quality:** TypeScript, ESLint, Prettier, Vitest, Supertest, Prisma mocks

## Architecture at a glance

```mermaid
flowchart LR
    Web[apps/web] --> API[packages/api\n@workspace/api]
    Web --> React[packages/common/react\n@workspace/react]
    API -- HTTP calls --> Server[apps/server]
    Server --> Nest[packages/common/nestjs\n@workspace/nestjs]
    Server --> DB[(PostgreSQL)]
    Server -- OpenAPI --> Generator[Orval generation]
    Generator --> API
```

The contract loop is deliberate: **`apps/server -> OpenAPI -> packages/api -> apps/web`**. See [`docs/architecture.md`](./docs/architecture.md) for runtime, generation, and onboarding diagrams.

## Implemented onboarding journey

1. Business information
2. Store preferences
3. Store setup *(optional)*
4. Product setup *(optional; manual, CSV, or provider-neutral existing-platform reference)*
5. Payment configuration *(optional)*
6. Delivery configuration *(optional; can be unnecessary for services/digital goods)*
7. Team invitations *(optional)*
8. Review and idempotent completion
9. Owner dashboard with persistent launch checklist
10. Public storefront after test-order and publish readiness actions

Progress is persisted after each successful step. Login resumes the saved step. Required steps are enforced by the API, optional steps retain explicit skip state, and finalization creates the normalized store graph once inside a transaction.

## Repository layout

```text
apps/
  web/                     Next.js application
  server/                  NestJS API + Prisma schema/migrations
packages/
  api/                     generated typed API client + Orval tooling
  common/
    react/                 shared React UI, hooks, and client utilities
    nestjs/                shared NestJS infrastructure
  eslint-config/           shared ESLint flat configs
  typescript-config/       shared TypeScript configs
docs/                      product/repository-specific documentation
skills/                    reusable engineering skills and conventions
```

Every workspace package has its own detailed `README.md` with purpose, boundaries, commands, and package-specific flow.

## Documentation vs skills

- [`docs/`](./docs/README.md) contains requirements, implementation decisions/status, current architecture, and the [database ER diagram](./docs/database-schema.md).
- [`skills/`](./skills/README.md) contains reusable coding conventions and implementation guidance.

## Local setup

Requirements: Node.js `>=22.18.0`, pnpm `11.13.0`, and PostgreSQL.

```bash
pnpm install
cp apps/server/.env.example apps/server/.env
cp apps/web/.env.example apps/web/.env.local
pnpm db:generate
pnpm db:migrate
pnpm dev
```

Default local endpoints:

- Web: `http://localhost:3000`
- API: `http://localhost:5000/api/v1`
- Swagger: `http://localhost:5000/api/docs`

Register a new owner in the web app. No project-specific demo credential is required.

## API contract generation

The NestJS DTO/controller metadata is the source of truth. After changing an API contract:

```bash
pnpm api:generate
```

That command generates/serves the OpenAPI contract and runs Orval in `packages/api`. Do not hand-maintain duplicate request/response types in `apps/web`.

## Database workflow

Prisma is owned by `apps/server`; the root scripts are thin workspace aliases:

```bash
pnpm db:generate   # prisma generate
pnpm db:migrate    # prisma migrate dev
pnpm db:deploy     # prisma migrate deploy
pnpm db:seed       # current seed intentionally creates no demo data
pnpm db:studio
pnpm db:test
```

See [`docs/database-schema.md`](./docs/database-schema.md) for the ER diagram and persistence lifecycle.

## Verification

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

Useful focused commands:

```bash
pnpm --filter web typecheck
pnpm --filter server test
pnpm --filter @workspace/api build
pnpm --filter @workspace/react build
pnpm --filter @workspace/nestjs test
```

## Read before extending

Start with [`docs/README.md`](./docs/README.md) for product/repository facts and [`skills/README.md`](./skills/README.md) for reusable implementation conventions. The most relevant architecture references are [`docs/architecture.md`](./docs/architecture.md), [`skills/web-convention.md`](./skills/web-convention.md), [`skills/server-convention.md`](./skills/server-convention.md), and [`skills/workflow.md`](./skills/workflow.md).
