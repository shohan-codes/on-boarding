# `web`

Next.js App Router frontend for authentication, guided onboarding, store settings, launch-readiness dashboard, and the published storefront.

## Responsibilities

This app owns product-specific routes and UI composition. It does **not** own backend DTO definitions or reusable cross-project components.

- route rendering and navigation;
- feature-level TanStack Query hooks;
- onboarding form/controller state;
- auth-session state in Zustand;
- app-specific API adapters around generated `@workspace/api` operations;
- product-specific dashboard/settings/storefront presentation.

## Dependency flow

```mermaid
flowchart LR
    Route[App Router page] --> Feature[features/* hook/controller]
    Feature --> API[@workspace/api]
    Route --> UI[@workspace/react]
    Feature --> UI
    API -- fetch --> Server[apps/server /api/v1]
```

The server contract must flow through `@workspace/api`. Do not recreate server request/response interfaces in this app when generated types already exist.

## Route map

- `/` — onboarding/login entry routing.
- `/login` — owner registration/login.
- `/[step]` — eight-step guided onboarding flow.
- `/dashboard/[storeId]` — launch checklist, test-order, and publish actions.
- `/settings` and `/settings/[section]` — post-onboarding store settings.
- `/store/[slug]` — public storefront view.

## Structure

```text
app/                  route segments and route-level views
components/           app-specific shared components
features/
  auth/               auth API + hooks
  onboarding/         onboarding API, config, components, hooks, cache helpers
  dashboard/          dashboard API + hook
  storefront/         public storefront API + hook
lib/                  app-specific small utilities
store/                Zustand auth store
```

Reusable design-system primitives and generic hooks belong in `@workspace/react`, not here.

## State model

- **Server state:** TanStack Query through generated `@workspace/api` calls.
- **Auth session:** Zustand persisted-session primitives from the shared React package plus the app-owned auth store.
- **Form state:** local feature hooks; API validation errors are mapped through shared form-error helpers.
- **Onboarding cache:** feature-owned helpers keep query data coherent between step mutations.

## Environment

Copy `.env.example` to `.env.local`.

| Variable | Purpose | Local default |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Browser-reachable server origin; generated routes append `/api/v1` paths. | `http://localhost:5000` |
| `NEXT_PUBLIC_STOREFRONT_BASE_URL` | Base used when presenting storefront URLs. | `localhost:3000/store` |

## Commands

Run from the repository root:

```bash
pnpm --filter web dev
pnpm --filter web build
pnpm --filter web typecheck
pnpm --filter web lint
pnpm --filter web format
```

`pnpm dev` at the root starts workspace dev tasks through Turborepo after required dependency builds.

## Change workflow

For a UI-only change, stay inside this app unless a reusable UI primitive truly belongs in `@workspace/react`.

For an API-shape change:

1. change the DTO/controller in `apps/server`;
2. run `pnpm api:generate`;
3. consume the regenerated operation/type from `@workspace/api`;
4. update the feature hook/view;
5. run at least `pnpm --filter web typecheck`.

## Boundaries

Do not:

- import server files or Prisma types directly;
- hand-edit generated API modules in `packages/api/src/modules`;
- place product-specific components in `@workspace/react`;
- treat client-side role checks as authorization;
- build raw auth headers in components when the shared/generated API path already handles transport.

See [`../../docs/architecture.md`](../../docs/architecture.md) and [`../../skills/web-convention.md`](../../skills/web-convention.md).
