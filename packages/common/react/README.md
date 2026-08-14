# `@workspace/react`

Cross-project React UI primitives, composed components, reusable hooks, and domain-agnostic client utilities.

## Responsibility boundary

This package exists to remove duplicated **generic** frontend code. It may know about React, browser behavior, styling, generic API errors, and reusable form/query mechanics. It must not know about ecommerce onboarding steps, store routes, dashboard business rules, or app-specific environment variables.

```mermaid
flowchart LR
    Web[apps/web] --> Shared[@workspace/react]
    Shared --> API[@workspace/api\ntransport error type only]
    Shared --> React[React / UI dependencies]

    Shared -. must not import .-> Routes[apps/web routes/features]
    Shared -. must not import .-> Server[apps/server]
```

## Public areas

- `@workspace/react/globals.css` — shared Tailwind/design-system globals.
- `@workspace/react/postcss.config` — shared PostCSS setup.
- `@workspace/react/components/shadcn/*` — low-level shadcn/base primitives.
- `@workspace/react/components/custom/*` — reusable composed components/providers.
- `@workspace/react/hooks/*` — reusable React behavior and state helpers.
- `@workspace/react/lib/*` — pure helpers and shared structural types.

Examples:

```ts
import { Button } from "@workspace/react/components/shadcn/button"
import { FormField } from "@workspace/react/components/custom/form-field"
import { cn } from "@workspace/react/lib/utils"
```

## Structure

```text
src/
  components/
    shadcn/        registry/design-system primitives
    custom/        domain-agnostic composed components/providers
  hooks/           reusable React hooks
  lib/             pure helpers and generic client utilities
  styles/          global styles and design tokens
scripts/           build verification
```

Keep shadcn-generated structure stable so registry updates remain easy to review. Do not place arbitrary component files directly under `src/components`.

## API dependency

The package depends on `@workspace/api` only for generic transport/error integration (`ApiError`). Product operation modules and endpoint-specific DTOs should stay in consuming features.

If a reusable hook starts requiring onboarding/store/dashboard types, it has crossed the package boundary and belongs in `apps/web` instead.

## Build model

`@workspace/react` is precompiled with `tsdown`.

```bash
pnpm --filter @workspace/react build
```

The build is ESM-only, targets browser consumers, preserves source module layout, and emits JavaScript/source maps plus TypeScript declarations/declaration maps. Runtime dependencies remain external.

`scripts/verify-build.mjs` validates the emitted module set and checks important build invariants such as preserved `use client` directives and absence of compiled self-imports through `@workspace/react`.

Development watch mode:

```bash
pnpm --filter @workspace/react dev
```

Turborepo builds upstream dependencies before persistent dev tasks, so consumers should import package exports rather than compile this package's source themselves.

## Quality commands

```bash
pnpm --filter @workspace/react typecheck
pnpm --filter @workspace/react lint
pnpm --filter @workspace/react format
pnpm --filter @workspace/react build
```

Small type-contract checks are kept as `.type-test.ts` files beside the generic helpers they protect.

## What belongs here

Good candidates:

- buttons, cards, dialogs, inputs, table primitives;
- generic form-field/error presentation;
- generic async loading/error containers;
- query/theme providers;
- hydration/session persistence mechanics that do not know product DTOs;
- string/URL/classname utilities.

Keep in `apps/web` instead:

- onboarding step components;
- store/dashboard-specific cards;
- route navigation policy;
- feature query keys and mutation invalidation rules;
- app auth-store policy;
- environment-specific endpoint construction.

See [`../../../skills/web-convention.md`](../../../skills/web-convention.md) and [`../../../docs/architecture.md`](../../../docs/architecture.md).
