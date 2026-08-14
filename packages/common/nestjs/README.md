# `@workspace/nestjs`

Cross-project NestJS infrastructure shared by server applications. It contains framework plumbing and small schema-agnostic utilities, not ecommerce domain behavior.

## Responsibility boundary

```mermaid
flowchart LR
    Server[apps/server] --> Shared[@workspace/nestjs]
    Shared --> Nest[NestJS framework]

    Shared -. no product imports .-> DTO[feature DTOs]
    Shared -. no generated model imports .-> PrismaModels[generated Prisma models]
    Shared -. no app imports .-> App[apps/*]
```

The consuming server supplies app-specific configuration, allowed role values, Prisma client token/factory, DTOs, and domain services.

## Exports

| Export | Purpose |
| --- | --- |
| `@workspace/nestjs/auth` | Configurable JWT support module and auth constants. |
| `@workspace/nestjs/decorators` | `CurrentUser`, `Public`, `Roles`, `SkipEnvelope`. |
| `@workspace/nestjs/filters` | Standard HTTP exception envelope filter. |
| `@workspace/nestjs/guards` | JWT authentication and metadata-driven roles guards. |
| `@workspace/nestjs/http` | `ApiRoute`, validation exception, shared HTTP helpers. |
| `@workspace/nestjs/interceptors` | Standard success response envelope. |
| `@workspace/nestjs/media` | Reusable local image-storage primitives/service. |
| `@workspace/nestjs/middleware` | Request logger middleware. |
| `@workspace/nestjs/openapi` | OpenAPI document creation and deterministic operation IDs. |
| `@workspace/nestjs/pipes` | Strict DTO validation pipe. |
| `@workspace/nestjs/prisma` | Prisma lifecycle registration, safe error-filter factory, decimal/error helpers. |
| `@workspace/nestjs/prisma/testing` | Resettable typed Prisma deep-mock factory. |
| `@workspace/nestjs/security` | Password hashing/verification. |
| `@workspace/nestjs/types` | Generic authenticated principal types. |
| `@workspace/nestjs/utils` | Validation-tree, CSV, date, and slug/string helpers. |

## How the server uses it

`apps/server` registers the shared infrastructure once in its root module:

```mermaid
flowchart TD
    Config[ConfigModule] --> Prisma[PrismaModule.register]
    Config --> Auth[AuthSupportModule.registerAsync]
    Prisma --> Pipeline[AppModule]
    Auth --> Pipeline
    Pipeline --> Guards[JWT + roles + throttling]
    Pipeline --> Validation[ApiValidationPipe]
    Pipeline --> Envelope[ResponseEnvelopeInterceptor]
    Pipeline --> Features[Product feature modules]
```

Domain controllers/services then import only the small shared pieces they need.

## Prisma boundary

This package intentionally does not depend on a generated Prisma client. The app registers its own client class/token and creation factory. That keeps the package reusable across schemas while still centralizing connection lifecycle and common error handling.

Unit tests can use:

```ts
import { createPrismaMock } from "@workspace/nestjs/prisma/testing"
```

## Build and runtime

TypeScript declarations resolve from `src/`, while Node runtime exports resolve from compiled `dist/` JavaScript. Build before executing a consuming server:

```bash
pnpm --filter @workspace/nestjs build
```

The server's `shared:build` script already does this for dev/test/OpenAPI commands.

## Quality commands

```bash
pnpm --filter @workspace/nestjs build
pnpm --filter @workspace/nestjs typecheck
pnpm --filter @workspace/nestjs lint
pnpm --filter @workspace/nestjs test
pnpm --filter @workspace/nestjs format
pnpm --filter @workspace/nestjs dev
```

`lint` currently aliases TypeScript checking. Vitest tests cover non-trivial shared helpers such as Prisma error handling, password utilities, CSV parsing, and local image storage.

## What belongs here

Good candidates:

- framework-level guards/decorators/interceptors/filters;
- generic validation and OpenAPI helpers;
- schema-agnostic Prisma lifecycle/error infrastructure;
- generic security helpers;
- small reusable parsers/string/date utilities.

Keep in `apps/server` instead:

- onboarding/store/dashboard DTOs;
- role names or permissions specific to this product;
- Prisma model-specific queries;
- route-specific business rules;
- ecommerce provider integrations.

See [`../../../skills/server-convention.md`](../../../skills/server-convention.md), [`../../../skills/nestjs.md`](../../../skills/nestjs.md), and [`../../../docs/architecture.md`](../../../docs/architecture.md).
