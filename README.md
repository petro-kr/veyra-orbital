# VEYRA ORBITAL

Launch site for a fictional company selling week-long stays on a private space station in low Earth orbit. First flights 2031.

## Stack

| Part              | Tech                                                      |
| ----------------- | --------------------------------------------------------- |
| `apps/web`        | Vite, React 19, TypeScript (strict), Tailwind CSS v4      |
| `apps/api`        | Node 22, Fastify 5, Drizzle ORM, PostgreSQL 17 (Docker)   |
| `packages/shared` | Zod schemas and domain constants used by both web and api |
| Tooling           | pnpm workspaces, ESLint (typed), Prettier, GitHub Actions |

GSAP + ScrollTrigger and Lenis drive the scroll storytelling; the hero Earth is a hand-written WebGL shader and the station a React Three Fiber scene. The reservation form uses React Hook Form with the shared Zod schema and Motion for step transitions.

## Getting started

You need Node 22, pnpm 10 and Docker (Docker Desktop on macOS).

```bash
pnpm install
cp apps/api/.env.example apps/api/.env   # local DATABASE_URL is already filled in
docker compose up -d                     # PostgreSQL 17 on localhost:5432
pnpm db:setup                            # apply migrations and seed the 2031 flights
pnpm dev                                 # web on :5173, api on :3001 (proxied at /api)
```

Open http://localhost:5173/#reserve and press “Reserve a seat”.

Useful extras:

```bash
pnpm test                                               # API tests (use a separate veyra_test database)
docker compose exec db psql -U veyra -c 'select * from reservations'
docker compose down                                     # stop; add -v to also delete the data
```

## API

| Route                    | What it does                                                                                            |
| ------------------------ | ------------------------------------------------------------------------------------------------------- |
| `GET /api/health`        | Liveness                                                                                                |
| `GET /api/flights`       | The six flights of 2031 with `seatsLeft`                                                                |
| `POST /api/reservations` | Holds seats. `201` with a reference, `400` with per-field messages, `409` if seats ran out or duplicate |

The body is validated with `reservationSchema` from `packages/shared`, the same schema the form uses. Seats are counted under a row lock on the flight (`SELECT … FOR UPDATE`), so concurrent requests cannot oversell; a test fires 20 requests at 12 seats. Errors always look like `{ "error": { "code", "message", "fields"? } }`.

In production, `DATABASE_URL` points at a hosted PostgreSQL (for example Neon's pooled connection string); the client runs without prepared statements so it also works behind PgBouncer-style poolers.

## Scripts

| Command          | What it does                             |
| ---------------- | ---------------------------------------- |
| `pnpm dev`       | Run web and api in watch mode            |
| `pnpm typecheck` | `tsc` across every workspace package     |
| `pnpm test`      | API integration tests (Vitest)           |
| `pnpm db:setup`  | Migrate and seed the local database      |
| `pnpm lint`      | ESLint with type information, 0 warnings |
| `pnpm format`    | Prettier (with Tailwind class sorting)   |
| `pnpm build`     | Production build of every package        |

## Design system

The look and feel, and how each section uses the system, is in [`docs/ART_DIRECTION.md`](docs/ART_DIRECTION.md). Tokens (colour, type scale, spacing, grid, easing) live in [`apps/web/src/styles/tokens.css`](apps/web/src/styles/tokens.css). The rules for using them are in [`CLAUDE.md`](CLAUDE.md).

## AI workflow

See [`AI_NOTES.md`](AI_NOTES.md).
