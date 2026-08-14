# SaaS Ecommerce Onboarding

Full-stack implementation of the guided ecommerce store onboarding requirements in this repository, while preserving the repository's frontend, backend, architecture, and API-generation conventions.

## Stack

- **Workspace:** pnpm + Turborepo
- **Web:** Next.js 16 App Router, React 19, TanStack Query, Tailwind CSS v4, shared shadcn-style UI, Zustand only for the auth session
- **API:** NestJS 11, JWT, Swagger/OpenAPI, class-validator, Prisma 7, PostgreSQL
- **Typed API:** `@workspace/api` + Orval generation workflow
- **Quality:** shared ESLint/TypeScript/Prettier configuration, Vitest, Supertest, Prisma mocks

## Implemented onboarding journey

1. Business information
2. Store preferences
3. Store setup *(optional)*
4. Product setup *(optional; manual, CSV, or provider-neutral existing-platform reference)*
5. Payment configuration *(optional)*
6. Delivery configuration *(optional; can be intentionally unnecessary for services/digital goods)*
7. Team invitations *(optional)*
8. Review and idempotent completion
9. Owner dashboard with persistent launch checklist
10. Public storefront after the owner completes the test-order and publish actions

Progress is persisted in PostgreSQL after each successful step submission. Login resumes the saved current step. Required steps are enforced on the API, optional steps retain explicit skip state, and finalization creates the store/workspace records once inside a transaction. Post-onboarding settings update the existing store without reopening completed onboarding. Logo/product image uploads, a real test-order readiness action, and publish-gated public storefront rendering are included.

## Repository layout

```text
apps/
  web/       Next.js onboarding, settings, and dashboard UI
  server/    NestJS API + Prisma schema/migrations
packages/
  common/
    react/      shared cross-project React UI, hooks, and client utilities
    nestjs/     shared cross-project NestJS infrastructure
  api/          typed API contract/client + Orval workflow
  eslint-config/
  typescript-config/
docs/
  saas-ecommerce-onboarding-requirements.md
  web-convention.md
  server-convention.md
  architecture-convention.md
  workflow.md
  implementation-decisions.md
  implementation-status.md
```

## Local setup

```bash
pnpm install
cp apps/server/.env.example apps/server/.env
cp apps/web/.env.example apps/web/.env.local
pnpm db:generate
pnpm db:migrate
pnpm dev
```

Web: `http://localhost:3000`
API: `http://localhost:5000/api/v1`
Swagger: `http://localhost:5000/api/docs`

Register a new owner in the web app. No project-specific demo account or seed credential is required.

## Contract generation

The backend is the API source of truth. When endpoint DTOs or controllers change:

```bash
pnpm api:generate
```

This generates the OpenAPI document from NestJS and regenerates the typed web client through Orval. The checked-in API client module is the current contract snapshot so the repository remains inspectable before local generation.

## Verification commands

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

Database and API tooling:

```bash
pnpm db:migrate
pnpm db:test
pnpm db:studio
pnpm api:spec
pnpm api:generate
```

Read `docs/web-convention.md`, `docs/server-convention.md`, `docs/architecture-convention.md`, `docs/workflow.md`, `docs/implementation-decisions.md`, and `docs/implementation-status.md` before extending the implementation.
