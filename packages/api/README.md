# `@workspace/api`

Generated, typed API client package for the workspace. It is the compile-time bridge between the NestJS OpenAPI contract and frontend consumers.

## Source of truth

This package does **not** define the product API by hand. The source contract is the Swagger/OpenAPI document produced by `apps/server` DTOs and controllers.

```mermaid
flowchart LR
    Server[apps/server DTOs + controllers] --> OpenAPI[Swagger / OpenAPI]
    OpenAPI --> Transform[openapi-transformer.ts]
    Transform --> Orval[Orval]
    Orval --> Modules[src/modules/*]
    OpenAPI --> Examples[generate-openapi-examples.ts]
    Examples --> Modules
    Modules --> Build[tsdown + verify-build]
    Build --> Web[apps/web]
```

## What is generated

`src/modules/` contains tag-split React Query operations, API schemas, examples, and the generated barrel. Generated module files should be treated as outputs.

`src/fetcher.ts` is the hand-maintained transport boundary used by generated functions.

Public exports:

- `@workspace/api` — generated operation functions, hooks/types/schemas/examples through `dist/modules/index.js`;
- `@workspace/api/fetcher` — the shared fetcher and transport error surface.

## Generation

From the repository root:

```bash
pnpm api:generate
```

Or for this package only:

```bash
pnpm --filter @workspace/api generate
```

`generate.sh` checks `API_DOCS_URL` (default `http://localhost:5000/api/docs-json`). If the docs endpoint is unavailable, it starts the server dev task long enough to expose Swagger, then runs Orval. The post-generation hook creates static examples, rebuilds the module barrel, formats output, and typechecks the package.

Override the source document when necessary:

```bash
API_DOCS_URL=http://localhost:5000/api/docs-json pnpm --filter @workspace/api generate
```

## Build

```bash
pnpm --filter @workspace/api build
```

`tsdown` emits the ESM runtime/declaration output. `scripts/verify-build.mjs` checks that expected modules were emitted so a partial build cannot silently pass.

Other commands:

```bash
pnpm --filter @workspace/api typecheck
pnpm --filter @workspace/api lint
pnpm --filter @workspace/api format
pnpm --filter @workspace/api dev
```

`lint` currently aliases TypeScript checking; there is no separate package-local ESLint pass.

## Change workflow

When an endpoint changes:

1. edit server DTO/controller metadata in `apps/server`;
2. run `pnpm api:generate`;
3. review the generated diff in `src/modules/`;
4. fix consumers rather than patching generated code;
5. run `pnpm --filter @workspace/api build` and the relevant web check.

When transport behavior changes, edit `src/fetcher.ts` because that is the shared hand-maintained boundary.

## Boundaries

Do not:

- manually duplicate a server DTO here;
- hand-edit generated operation modules as the long-term fix;
- make this package import from `apps/web`;
- hide a server contract bug with a client-only type assertion.

See [`../../docs/architecture.md`](../../docs/architecture.md) and [`../../skills/workflow.md`](../../skills/workflow.md).
