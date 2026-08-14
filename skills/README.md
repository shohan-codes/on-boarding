# Engineering skills and conventions

This directory contains reusable engineering guidance for contributors and coding agents. These files describe how code should be written and how cross-cutting workflows should be handled; they are intentionally separate from product-specific documentation in [`../docs`](../docs/README.md).

## Skills

- [`ponytail.md`](./ponytail.md) — minimum-diff, reuse-first senior development rules.
- [`javascript.md`](./javascript.md) — modern JavaScript language and collection guidance.
- [`nestjs.md`](./nestjs.md) — NestJS implementation expectations.
- [`web-convention.md`](./web-convention.md) — frontend architecture and code-writing conventions.
- [`server-convention.md`](./server-convention.md) — backend architecture and code-writing conventions.
- [`architecture-convention.md`](./architecture-convention.md) — reusable monorepo and dependency-boundary conventions.
- [`workflow.md`](./workflow.md) — generic generated-client ↔ NestJS request and contract workflow.

## Boundary

Keep product requirements, current implementation status, concrete schema documentation, and repository-specific architecture under `docs/`. Keep reusable instructions, coding policies, and implementation conventions here.
