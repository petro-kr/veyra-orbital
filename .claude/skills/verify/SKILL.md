---
name: verify
description: Run every check VEYRA ORBITAL's CI runs, locally, and report the results honestly. Use before saying a task is done, before committing a batch of changes, and before opening a pull request.
---

# Verify before done

`CLAUDE.md` says a task is not done until the checks pass. Run them in this order and stop at the first failure: fix it, then re-run only what failed.

1. `pnpm typecheck`
2. `pnpm lint` (0 warnings allowed)
3. `pnpm format:check` (the PostToolUse hook formats edited files, so this should already pass)
4. `pnpm test` — shared unit tests and API integration tests. Needs PostgreSQL: `docker compose up -d` first.
5. `pnpm test:e2e` — Playwright on the production build, desktop and Pixel 7, with axe and reduced motion. Only when `apps/web` or `packages/shared` changed.
6. For visual changes, the `screenshots` skill.
7. Before a pull request, `/code-review` on the diff, and `/security-review` when an API route, validation or env changed.

## Report

One line per check: passed, failed (with the failing test or rule), or skipped and why. Never call a skipped check passed.
