# `@workspace/typescript-config`

Shared strict TypeScript compiler configurations for workspace applications and libraries.

## Configs

| File | Use case | Key behavior |
| --- | --- | --- |
| `base.json` | Node/general TypeScript base | strict mode, `noUncheckedIndexedAccess`, ES2022 target, declarations, NodeNext defaults |
| `nextjs.json` | Next.js app | extends base, bundler module resolution, JSX preserve, no emit, Next plugin |
| `react-library.json` | compiled React package | extends base, bundler module resolution, `react-jsx` |

## Usage

Next.js:

```json
{
  "extends": "@workspace/typescript-config/nextjs.json"
}
```

React library:

```json
{
  "extends": "@workspace/typescript-config/react-library.json"
}
```

A Node package can extend the base config and override only the compiler options required by its runtime/build tool.

## Shared guarantees

The base enables:

- `strict` type checking;
- `noUncheckedIndexedAccess` for safer indexed reads;
- isolated modules and forced module detection;
- declaration and declaration-map generation defaults for libraries;
- JSON module resolution;
- ES2022 + DOM library definitions used across the workspace.

## Boundary

Put compiler policy shared by multiple packages here. Keep package paths, app includes/excludes, framework-generated type directories, and build-tool-specific output settings in the consuming package's own `tsconfig` files.

This package contains configuration only and has no runtime/build command.
