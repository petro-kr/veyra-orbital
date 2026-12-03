# VEYRA ORBITAL

Launch site for a fictional company selling week-long stays on a private space station in low Earth orbit. First flights 2031.

**Live:** site — _link added after the first deploy_ · API — _link added after the first deploy_

> The API runs on Railway's free plan and sleeps after a few idle minutes, so the first seat count after a pause can take a few seconds.

## Stack

| Part              | Tech                                                      |
| ----------------- | --------------------------------------------------------- |
| `apps/web`        | Vite, React 19, TypeScript (strict), Tailwind CSS v4      |
| `apps/api`        | Node 22, Fastify 5, Drizzle ORM, PostgreSQL 17 (Docker)   |
| `packages/shared` | Zod schemas and domain constants used by both web and api |
| Tooling           | pnpm workspaces, ESLint (typed), Prettier, GitHub Actions |

GSAP + ScrollTrigger and Lenis drive the scroll storytelling; the hero Earth is a hand-written WebGL shader and the station a React Three Fiber scene. The reservation form uses React Hook Form with the shared Zod schema and Motion for step transitions.

### Why this stack

- **Vite + React, not a meta-framework.** It is one landing page and one form. There is nothing to render on a server, so a static build on a CDN is the fastest and simplest thing to host. The hero copy is plain HTML and paints before any WebGL arrives.
- **A hand-written shader for the hero, R3F for the 3D models.** The Earth is a single full-screen fragment shader (11 kB of code, no textures), so the first impression costs almost nothing. The station and the cabins need real geometry, cameras and input, which is what React Three Fiber is good at; both load lazily, only when you scroll near them.
- **GSAP + Lenis for scroll, Motion for UI.** ScrollTrigger is the most reliable tool for pinned, scrubbed storytelling, and Lenis runs on the same ticker so the two never disagree. Small component transitions (form steps) read better as declarative Motion.
- **Tailwind v4 with design tokens.** Every colour, size, spacing step and easing lives in one `@theme` file, so the components cannot drift from the art direction.
- **Fastify + Drizzle + PostgreSQL.** Fastify is small and fast, with good TypeScript types. Drizzle keeps SQL visible, generates plain SQL migrations and has no runtime engine. PostgreSQL gives a real row lock, which is how the API guarantees it never sells more seats than a flight has.
- **One Zod schema for both sides.** `packages/shared` holds the reservation schema, the schedule and the pricing. The form and the API import the same code, so they cannot disagree about what a valid booking is.

## Getting started

You need Node 22, pnpm 10 and Docker (Docker Desktop on macOS).

```bash
pkill -f vite                            # stop a dev server left over from an earlier run, if any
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

To try the production API image locally (the same one Railway runs):

```bash
docker build -t veyra-api .
docker run --rm -p 3001:3001 -e DATABASE_URL=postgresql://veyra:veyra@host.docker.internal:5432/veyra veyra-api
```

## Deployment

| Part     | Where              | How                                                                                                                                                                                                           |
| -------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Web      | Vercel             | Root directory `apps/web`. [`apps/web/vercel.json`](apps/web/vercel.json) proxies `/api/*` to the API, so the browser stays on one origin: no CORS, no API URL in the bundle. Hashed assets cache for a year. |
| API      | Railway            | Builds the root [`Dockerfile`](Dockerfile). On every start the container applies migrations and seeds the flights (both idempotent), then starts Fastify on Railway's `PORT`.                                 |
| Database | Railway PostgreSQL | `DATABASE_URL` on the API service is a reference: `${{Postgres.DATABASE_URL}}`.                                                                                                                               |

Every push to `main` redeploys both. Why these: both have a free tier with no card, deploy from GitHub with no config beyond the two files above, and keep the database next to the API. The image is plain Docker, so the API moves to Render or Fly unchanged, and `DATABASE_URL` can point at any hosted Postgres (Neon included: the client runs without prepared statements, which poolers need).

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
