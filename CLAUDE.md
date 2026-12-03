# VEYRA ORBITAL — working rules for Claude

Launch site for a fictional company selling week-long stays on a private station in low Earth orbit (first flights 2031).
Audience: wealthy, design-conscious travellers. The site must feel **premium, calm and cinematic**.
Quality bar: arianatmar.com, linear.app, stripe.com. Take inspiration, never copy layouts, copy or assets.

Read this file before every task. If a request conflicts with it, say so before writing code.

## Repository map

```
apps/web         Vite + React 19 + TypeScript (strict) + Tailwind v4 — the landing page and the reservation flow
apps/api         Fastify + TypeScript + Drizzle ORM — REST API, PostgreSQL (Docker locally, any hosted Postgres such as Neon in production)
packages/shared  Zod schemas and domain constants shared by web and api (single source of truth)
```

Commands (run from the repo root):

| Task                 | Command                                     |
| -------------------- | ------------------------------------------- |
| Install              | `pnpm install`                              |
| Database (Docker)    | `docker compose up -d` then `pnpm db:setup` |
| Dev (web + api)      | `pnpm dev`                                  |
| Typecheck everything | `pnpm typecheck`                            |
| Lint                 | `pnpm lint`                                 |
| API tests            | `pnpm test` (needs the database running)    |
| Format               | `pnpm format`                               |
| Build                | `pnpm build`                                |

Before saying a task is done, run `pnpm typecheck && pnpm lint` and report the result honestly.

## Code rules

- TypeScript strict, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`. No `any`, no `@ts-ignore`; use `unknown` + narrowing. `@ts-expect-error` only with a comment explaining why.
- Validation lives in `packages/shared` as Zod schemas. The web form (React Hook Form + `zodResolver`) and the API (Fastify route) import **the same** schema. Never duplicate a type that can be inferred with `z.infer`.
- React: function components, named exports, one component per file. File names `PascalCase.tsx` for components, `camelCase.ts` for hooks and utilities. Hooks start with `use`.
- Feature folders in `apps/web/src`: `sections/` (landing sections), `features/reserve/` (booking flow), `components/ui/` (primitives), `lib/` (helpers), `styles/`.
- No default exports except where a tool requires it (Vite config, lazy routes).
- Keep components dumb; side effects (fetch, GSAP timelines) go in hooks. Clean up every GSAP timeline, ScrollTrigger and R3F resource on unmount (`gsap.context().revert()`, `useGSAP`).
- Heavy things are lazy: the 3D centrepiece and the reservation flow are code-split with `React.lazy`. The hero must render without waiting for WebGL.
- Schema changes: edit `apps/api/src/db/schema.ts`, run `pnpm --filter @veyra/api db:generate`, commit the SQL in `apps/api/drizzle/`. Never edit an applied migration.
- API: every route has a Zod-validated body, returns typed JSON, and errors have the shape `{ error: { code, message, fields? } }`. Secrets only via env, validated at boot.
- Commits: small, one idea each, Conventional Commits (`feat(web): …`, `fix(api): …`, `chore: …`). Never squash history.

## Design system

Tokens live in `apps/web/src/styles/tokens.css` (Tailwind v4 `@theme`). **Use tokens, never raw hex values or arbitrary pixel sizes** in components. If a token is missing, add it to the theme first.

### Typography

- **Display — Instrument Serif** (regular + italic). Headlines only, from `text-display-*` sizes. Tight tracking (`-0.02em`), line-height 0.95–1.05. Italic is used for one or two emphasised words per headline, never whole paragraphs.
- **Text — Inter Tight Variable**. Body, UI, buttons. Body copy 17–19px, line-height 1.55, max width ~62ch.
- **Mono — Geist Mono**. Small uppercase labels, coordinates, telemetry, prices (`text-eyebrow`, tracking `0.14em`).
- Fluid sizes with `clamp()`; the type scale must hold from 375px to 1920px without breakpoints-only jumps.
- Use real typographic characters: `’` `“ ”` `—` `–` `×` `·`, non-breaking space before units (`7 days`, `400 km`).

### Colour

Dark, nearly monochrome, with one warm accent. Colour is used sparingly so that imagery and light carry the mood.

| Token         | Role                                                    |
| ------------- | ------------------------------------------------------- |
| `void`        | Page background, deep blue-black                        |
| `abyss`       | Raised surfaces, cards                                  |
| `hull`        | Borders, dividers (always at low opacity)               |
| `bone`        | Primary text, warm off-white (never pure #fff)          |
| `mist`        | Secondary text                                          |
| `haze`        | Tertiary text, captions, disabled                       |
| `solar`       | Single accent: CTAs, focus, key highlights. Use rarely. |
| `ion`         | Cool secondary, for atmosphere glow and data only       |
| `danger`/`ok` | Form states only                                        |

Text contrast must pass WCAG AA (4.5:1 body, 3:1 large). `haze` is for non-essential text only.

### Layout & spacing

- 12-column grid, `--gutter` and `--margin` are fluid. Content max width `--container` (1440px); prose max ~62ch.
- Spacing on a 4px base. Sections breathe: vertical rhythm uses `section-*` spacing tokens, never ad-hoc `py-[137px]`.
- Prefer generous negative space over more elements. If a section feels empty, improve the typography before adding decoration.

### Motion

- Calm and physical: long eases (`--ease-out-expo`, `--ease-in-out-quint`), durations 0.6–1.4s for reveals, 150–250ms for UI feedback. No bounces, no spins, no parallax on body text.
- Scroll storytelling with GSAP ScrollTrigger + Lenis; small UI transitions with Framer Motion. Never animate `width/height/top/left`; animate `transform` and `opacity`.
- **`prefers-reduced-motion: reduce` is a first-class mode**, not an afterthought: disable Lenis smoothing, pinning and scrubbed timelines, show final states, keep only opacity fades ≤200ms. Use the shared `useReducedMotion` hook.
- 60fps on a mid-range phone is the target. Check that nothing animates off-screen.

### Accessibility & detail

- Semantic landmarks, one `h1`, logical heading order, visible `:focus-visible` ring in `solar`.
- Every interactive element is reachable by keyboard; the 3D centrepiece has a non-WebGL fallback and keyboard controls.
- Images: AVIF/WebP with explicit width/height, `loading="lazy"` below the fold, meaningful `alt`.
- Touch targets ≥44px. Test at 375, 768, 1280, 1920.

## Working with Claude in this repo

- Plan first for anything larger than one file: list files to touch and wait for "go".
- Prefer editing existing files to creating new ones. Don't add a dependency without saying why.
- Note anything surprising (a wrong suggestion, a fix done by hand) so it can go into `AI_NOTES.md`.
