# Commerce onboarding API

NestJS + Prisma/PostgreSQL backend for the guided SaaS ecommerce onboarding flow.

## Feature modules

- `auth`: owner registration/login and JWT sessions
- `onboarding`: resumable eight-step onboarding state, product/payment/delivery/team drafts, optional-step skip, CSV import, and idempotent finalization
- `dashboard`: owner-scoped launch-readiness checklist, successful test-order action, and publish action
- `media`: authenticated image upload plus public image reads
- `storefront`: public read-only endpoint for published stores
- `common`: shared auth, decorators, filters, guards, response envelope, middleware, Swagger helpers, DTOs, and utilities
- `prisma`: database lifecycle and test mocks

## Important guarantees

- onboarding records are resolved from the authenticated owner, never a client-supplied owner/store identity;
- Business and Preferences are required and later onboarding steps cannot bypass them;
- optional steps keep explicit `COMPLETED`/`SKIPPED` status;
- finalization is one database transaction and `Store.onboardingSessionId` is unique; concurrent unique-conflict retries resolve to the already-created store;
- created stores include initial roles, owner membership, trial subscription, and launch checklist rows;
- post-onboarding edits update the existing store and preserve overall `COMPLETED` onboarding status;
- public storefront data is unavailable until `publishedAt` is set, and publishing requires a successful readiness test order.

## Local setup

```bash
cp .env.example .env
pnpm prisma:generate
pnpm prisma:migrate
pnpm dev
```

API: `http://localhost:5000/api/v1`  
Swagger: `http://localhost:5000/api/docs`

No demo account is seeded. Register through the web app so the real onboarding entry path is exercised.
