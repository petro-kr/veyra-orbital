# VEYRA ORBITAL

Launch site for a fictional company selling week-long stays on a private space station in low Earth orbit. First flights 2031.

## Stack

| Part              | Tech                                                      |
| ----------------- | --------------------------------------------------------- |
| `apps/web`        | Vite, React 19, TypeScript (strict), Tailwind CSS v4      |
| `apps/api`        | Node 22, Fastify 5, Drizzle ORM, PostgreSQL (Neon)        |
| `packages/shared` | Zod schemas and domain constants used by both web and api |
| Tooling           | pnpm workspaces, ESLint (typed), Prettier, GitHub Actions |

GSAP + ScrollTrigger drive the hero and section reveals; the hero Earth is a hand-written WebGL shader. Planned: Lenis for scroll storytelling, Framer Motion for UI transitions, React Three Fiber for the interactive centrepiece, React Hook Form for the reservation flow.

## Getting started

```bash
pnpm install
cp apps/api/.env.example apps/api/.env   # add DATABASE_URL when the database is wired
pnpm dev                                 # web on :5173, api on :3001 (proxied at /api)
```

## Scripts

| Command          | What it does                             |
| ---------------- | ---------------------------------------- |
| `pnpm dev`       | Run web and api in watch mode            |
| `pnpm typecheck` | `tsc` across every workspace package     |
| `pnpm lint`      | ESLint with type information, 0 warnings |
| `pnpm format`    | Prettier (with Tailwind class sorting)   |
| `pnpm build`     | Production build of every package        |

## Design system

The look and feel, and how each section uses the system, is in [`docs/ART_DIRECTION.md`](docs/ART_DIRECTION.md). Tokens (colour, type scale, spacing, grid, easing) live in [`apps/web/src/styles/tokens.css`](apps/web/src/styles/tokens.css). The rules for using them are in [`CLAUDE.md`](CLAUDE.md).

## AI workflow

See [`AI_NOTES.md`](AI_NOTES.md).
