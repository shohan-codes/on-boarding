# `@workspace/eslint-config`

Shared ESLint flat configurations for the monorepo.

## Exports

| Export | Intended consumer | Includes |
| --- | --- | --- |
| `@workspace/eslint-config/base` | generic TypeScript/JavaScript packages | ESLint recommended, TypeScript recommended, Prettier compatibility, Turbo env-var rule, common ignores |
| `@workspace/eslint-config/next-js` | Next.js applications | base config + React + React Hooks + Next recommended/Core Web Vitals |
| `@workspace/eslint-config/react-internal` | internal React libraries | base config + React + React Hooks + browser globals |

## Usage

Next.js app:

```js
import { nextJsConfig } from "@workspace/eslint-config/next-js"

export default nextJsConfig
```

React library:

```js
import { config } from "@workspace/eslint-config/react-internal"

export default config
```

Generic package:

```js
import { config } from "@workspace/eslint-config/base"

export default config
```

## Policy

The shared base deliberately handles workspace-wide concerns once:

- recommended JavaScript/TypeScript rules;
- Prettier rule conflict suppression;
- warning on undeclared Turborepo environment variables;
- common generated-output ignores (`dist`, `.next`, `.turbo`, `coverage`).

React configs disable legacy `react/react-in-jsx-scope` and prop-types rules because this workspace uses the modern JSX transform and TypeScript.

## Boundary

Keep cross-workspace lint policy here. App-specific exceptions should remain in the consuming app unless multiple packages genuinely need the same rule change.

This package has no build step; consumers import the ESM config files directly.
