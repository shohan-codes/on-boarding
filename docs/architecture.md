# Repository architecture

This document describes the current repository wiring. Reusable architecture rules live in [`../skills/architecture-convention.md`](../skills/architecture-convention.md).

## Workspace dependency map

The web application consumes generated API modules and shared React primitives. The server consumes shared NestJS infrastructure. `@workspace/api` is generated from the server's OpenAPI contract; it does not manually duplicate server DTOs.

```mermaid
flowchart LR
    Browser[Browser] --> Web[apps/web\nNext.js]

    Web --> ReactPkg[packages/common/react\n@workspace/react]
    Web --> ApiPkg[packages/api\n@workspace/api]

    ReactPkg --> ApiPkg

    Web -- HTTP /api/v1 --> Server[apps/server\nNestJS]
    Server --> NestPkg[packages/common/nestjs\n@workspace/nestjs]
    Server --> DB[(PostgreSQL)]

    Server -- OpenAPI document --> Spec[Swagger / OpenAPI]
    Spec -- Orval generation --> ApiPkg

    Web -. shared config .-> Eslint[packages/eslint-config]
    Web -. shared config .-> TsConfig[packages/typescript-config]
    ReactPkg -. shared config .-> Eslint
    ReactPkg -. shared config .-> TsConfig
    NestPkg -. shared config .-> TsConfig
```

The important contract path is therefore:

```text
apps/server -> OpenAPI -> packages/api -> apps/web
```

At runtime, `apps/web` calls `apps/server` over HTTP through the generated functions exported by `packages/api`.

## API contract generation

```mermaid
sequenceDiagram
    participant Dev as Developer
    participant Server as apps/server
    participant OpenAPI as OpenAPI document
    participant Orval as packages/api generator
    participant API as @workspace/api
    participant Web as apps/web

    Dev->>Server: Change DTO/controller contract
    Dev->>Server: pnpm api:generate
    Server->>OpenAPI: Generate Swagger/OpenAPI metadata
    OpenAPI->>Orval: Supply /api/docs-json contract
    Orval->>API: Generate tagged React Query modules + schemas
    Orval->>API: Generate static OpenAPI examples
    API->>API: Typecheck + build verification
    Web->>API: Import generated operations/types
```

`packages/api/scripts/generate.sh` can start the server when the docs endpoint is not already reachable, so there is one generation path instead of a manually maintained client layer.

## Runtime request flow

```mermaid
sequenceDiagram
    participant UI as apps/web UI
    participant Hook as Feature hook
    participant API as @workspace/api
    participant Server as NestJS controller
    participant Shared as @workspace/nestjs pipeline
    participant Service as Feature service
    participant Prisma as Prisma Client
    participant DB as PostgreSQL

    UI->>Hook: User action / route load
    Hook->>API: Generated query or mutation
    API->>Server: fetch /api/v1/*
    Server->>Shared: guards + validation + envelope pipeline
    Shared->>Service: validated request
    Service->>Prisma: domain persistence/query
    Prisma->>DB: SQL
    DB-->>Prisma: rows/result
    Prisma-->>Service: typed data
    Service-->>Server: DTO-shaped result
    Server-->>API: standard response envelope
    API-->>Hook: typed data/error
    Hook-->>UI: render state
```

## Onboarding lifecycle

Onboarding is resumable. Draft data stays attached to the authenticated owner's `OnboardingSession`; successful completion materializes the normalized store records once.

```mermaid
stateDiagram-v2
    [*] --> NOT_STARTED
    NOT_STARTED --> IN_PROGRESS: first saved step

    state IN_PROGRESS {
        [*] --> BUSINESS
        BUSINESS --> PREFERENCES
        PREFERENCES --> STORE
        STORE --> PRODUCTS
        PRODUCTS --> PAYMENTS
        PAYMENTS --> DELIVERY
        DELIVERY --> TEAM
        TEAM --> REVIEW
    }

    IN_PROGRESS --> COMPLETED: complete onboarding transaction
    COMPLETED --> COMPLETED: post-onboarding settings update
```

## Completion transaction

```mermaid
flowchart TD
    A[Authenticated owner] --> B[Load OnboardingSession]
    B --> C{Required steps valid?}
    C -- No --> D[Return validation error]
    C -- Yes --> E[Begin Prisma transaction]
    E --> F[Create Store]
    F --> G[Create default roles + owner membership]
    G --> H[Materialize products / payments / delivery / invitations]
    H --> I[Create trial subscription]
    I --> J[Create launch checklist]
    J --> K[Mark onboarding COMPLETED]
    K --> L[Commit transaction]
    L --> M[Return existing/new store]

    F -. unique onboardingSessionId conflict .-> N[Resolve already-created Store]
    N --> M
```

## Ownership rules

- `apps/web` owns routes, product UI composition, feature hooks, and app-specific client state.
- `packages/api` owns generated API operations/types plus the shared fetcher used by those operations.
- `apps/server` owns product/domain rules, NestJS feature modules, Prisma schema/migrations, and the OpenAPI source contract.
- `packages/common/react` owns domain-agnostic React UI and hooks.
- `packages/common/nestjs` owns domain-agnostic NestJS infrastructure.
- `packages/eslint-config` and `packages/typescript-config` own shared static-analysis/compiler policy.
