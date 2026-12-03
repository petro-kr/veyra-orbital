# AI notes

How Claude was used to build this project. Updated as the work goes on.

## How I used Claude

- **Planning.** Claude read the brief and proposed the stack and a staged plan (foundation → landing → centrepiece → reservation flow → polish). I reviewed and approved each choice.
- **Foundation (stage 1).** Claude Code set up the monorepo, wrote `CLAUDE.md`, the design tokens, ESLint/Prettier and CI, committing in small steps.
- **Art direction and hero (stage 2).** Claude wrote the art direction (`docs/ART_DIRECTION.md`), a procedural WebGL Earth shader, the hero and the first chapter. It worked in a loop: change the shader or layout, take headless Chromium screenshots at 375, 768, 1280 × 800, 1440 and 1920, look at them, fix. Most of the fixes below came from that loop, not from the first draft.
- **The rest of the landing (stage 3).** Claude first posted a plan (files to touch, new dependencies and why) and waited for “go”, as `CLAUDE.md` asks. Then it built, one commit per idea: Lenis on the GSAP ticker, the sticky header and a native `<dialog>` mobile menu, the pinned journey drawing with live telemetry, the station chapter, the 3D station in React Three Fiber, missions, FAQ, the closing CTA and the footer. The same screenshot loop ran for every section, plus checks with reduced motion, with WebGL disabled and with the keyboard only. The station stills are not photos or generated images: Claude rendered them from the hero’s own Earth shader with different camera and sunrise settings, so the whole site shares one light.
- **Booking with an API (stage 4).** Claude again posted a plan first and waited for “go”. I asked for PostgreSQL in a Docker container instead of the Neon database written in `CLAUDE.md`; Claude pointed out the conflict and updated `CLAUDE.md` and the README (Docker locally, any hosted Postgres in production). Then: `docker-compose.yml`, the flight schedule and pricing in `packages/shared`, one Zod schema for the form and the API, Drizzle tables and the first migration, `GET /api/flights` and `POST /api/reservations`, Vitest integration tests against a real database (and in CI against a Postgres service), then the four-step form. For the form it drove headless Chromium through every step at 1440 and 375 px, with reduced motion, with the keyboard only, with the API down and with a flight that ran out of seats mid-booking. Three of the fixes below were found that way, not by reading the code.

## Key prompts

`CLAUDE.md` is the standing prompt for every session. Prompts that shaped the work so far:

1. _“Изучи задание и построй план выполнения”_ (study the brief and build a plan), with the full brief pasted. Produced the stack choice and the staged plan.
2. _Stage 2:_ “The task is the art direction and the hero section of the landing page: a strong first impression within 3 seconds (large typography plus a slow Earth or space scene), and the visual system for the following sections. Visuals can be generated or procedural (WebGL/R3F); don't use copyrighted images. Commit in small steps, keep CI green.”

3. _Stage 3:_ “The rest of the landing page: scroll storytelling with GSAP ScrollTrigger + Lenis (launch → orbit → station → return); the station section (cabins, views, experiences); the interactive centrepiece, a 3D station in R3F that you can rotate, lazy-loaded with a fallback; three mission tiers; FAQ; footer; nav links and the mobile menu. Respect reduced motion, mobile layout and performance. Small commits.”
4. _Stage 3, follow-up (my words, in Russian):_ “Make two modes, the cabin plan and an inside view of the cabin in 3D, where you can look at different parts of the cabin with a mouse or touchpad. A button above the plan switches them: ‘Enter cabin’ and ‘Back to plan’, in English.” I attached a screenshot of the plan.

5. _Stage 4 (my words, in Russian):_ “Next stage: the PostgreSQL database in a Docker container.” Together with the agreed plan: a Fastify + Drizzle API with a reservation endpoint and migrations, shared Zod validation on the client and the server, a multi-step “Reserve a seat” form with React Hook Form, Framer Motion step transitions and loading, success and error states, replacing the mailto placeholder.

## Where Claude got it wrong, and the fix

| What happened                                                                                                                                                                                | Fix                                                                                                              |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Reached for the latest TypeScript (7.0), which `typescript-eslint` does not support yet (`<6.1`).                                                                                            | Pinned `typescript@~6.0.3` in every package.                                                                     |
| Used `baseUrl` for the `@/*` alias; TypeScript 6 rejects it as deprecated (TS5101).                                                                                                          | Removed `baseUrl`, `paths` resolve relative to the tsconfig.                                                     |
| Annotated the `haze` text colour as 4.5:1 contrast without measuring; the real value was 4.25:1, below WCAG AA.                                                                              | Measured every text token with a script and lifted `haze` to `#7e7c77` (4.8:1).                                  |
| `export *` from the shared package pulled the whole Zod schema into the landing bundle (300 kB → 220 kB once fixed).                                                                         | Marked `@veyra/shared` as `"sideEffects": false`.                                                                |
| Fastify 5 types the error handler argument as `unknown`; the first version assumed `FastifyError`, and then assumed `code` always exists.                                                    | Typed the handler as `Error & Partial<FastifyError>`.                                                            |
| First Earth shader lit the whole night side sepia: a “Fresnel rim” term (`pow(1 − n·v, 4)`) is not a rim at 1 000 km altitude, where most of the visible surface is seen at a grazing angle. | Sharpened the rim to `pow(…, 10)` and gated it by how sun-facing the surface is. Caught on the first screenshot. |
| City lights from one noise frequency rendered as big blocky blobs close to the camera.                                                                                                       | Product of two high-frequency noises inside a coarse “population” mask.                                          |
| The sun direction was a chain of four contradictory `normalize` calls.                                                                                                                       | Rewritten as azimuth + elevation measured from the horizon dip angle.                                            |
| Put the CTAs in the right column, right inside the sun glow, competing with the brightest thing on screen.                                                                                   | Moved the CTAs under the lead, left column; the right side belongs to the light.                                 |
| Fixed the hero at `h-svh`: on a 1280 × 800 laptop the telemetry strip was cut off.                                                                                                           | `min-h-svh` plus a hero type token capped by viewport height: `min(clamp(…), 15svh)`.                            |
| Slipped an arbitrary `tracking-[0.32em]` into a component, against its own `CLAUDE.md` rule.                                                                                                 | Added `--tracking-wordmark` to the theme.                                                                        |
| The eyebrow “Low Earth orbit · 400 km · First flights 2031” broke mid-phrase at 375 px.                                                                                                      | The last segment is hidden below `sm`; the year is still in the page title and copy.                             |

| The whole journey drawing on a 375 px screen was a thin strip with a tiny craft. | On narrow screens the SVG `viewBox` becomes a camera that pans along the route with the craft. |
| First launch curve went straight up and turned at a sharp elbow; the return looked like a wall. | Retuned the Bézier handles: a short vertical climb, a long pitch-over tangent to the orbit, a shallow entry. |
| Wrote “Ø 34 m · 2 rpm · 0.3 g” for the habitation ring. At 2 rpm a 17 m radius gives 0.08 g. | Recomputed (a = ω²r): 4 rpm gives 0.30 g. Also “eight km/s” became “nearly eight” (7.66 km/s at 400 km). |
| First station stills from the shader looked straight down: city lights read as blocky blobs. | Rendered a low-horizon frame and cropped it to 4:5 around the Sun; a separate night-pass frame for the schedule. |
| The cabin plan’s arcs bulged the wrong way (wrong SVG sweep flag) and the desk and storage went through the walls. | Fixed the sweep flag and placed furniture from the wall equations; caught on the first screenshot. |
| Mutated refs and materials inside R3F `useFrame`; the React Compiler lint rules (`react-hooks` v7) reject that, and the first “fix” (lazy refs read in JSX) was worse. | A tiny orientation store with methods shared by input and render loop, materials in `useState`, glow in a helper. |
| The 3D hull read as brass: a warm key light on an off-white material. | A near-white key light plus a low warm rim from behind, as in the art direction. |
| The journey HUD reset to “Launch · 0 km” when the scene was rebuilt mid-page: setup ended with `update(0)`. | Ends with `update(timeline.progress())`. |
| Two small unrelated fixes (copy, the HUD fix) slipped into the 3D station commit instead of their own. | Left as is (history is never rewritten); noted here. |
| My screenshot of the cabin plan showed a grey native tooltip: Claude had described the SVG with `<title>`, which browsers show on hover. | `aria-label` on the SVG instead; screen readers get the same text, mouse users get no tooltip. |
| First 3D cabin camera stood too close: “Desk” and “Storage” filled the frame with one dark box. | Moved the eye back to the door, widened the field of view, recomputed every look-at angle from the room data. |
| Set `texture.colorSpace` and `material.map` in an effect; the React Compiler lint rejects mutating hook values. | Declared the material in JSX with R3F’s `map-colorSpace` prop; R3F also disposes it. |
| Wrote the Zod 4 refinement with `message`, which Zod 4 deprecates; the typed lint rule `no-deprecated` caught it. | Uses `error`, in a separate fix commit. |
| Scheduled the six flights from March to November; the FAQ written in stage 3 says March to October. | Moved the launches to every six weeks from 14 March to 10 October. |
| Added an index on `reservations.flight_id` next to a unique index that already starts with that column. | Dropped it before the first migration was committed. |
| To show the row lock matters, Claude removed `FOR UPDATE` and ran the concurrency test: 20 requests sold 15 of 12 seats. | The lock stays; the test (20 requests, exactly 12 succeed) guards it in CI. |
| Focused each new step heading in AnimatePresence’s `onExitComplete`; with `mode="wait"` the new step mounts after that callback, so focus went to `<body>`. | A callback ref focuses the heading when it mounts and scrolls the card back into view. |
| “Continue” and “Hold my seat” were the same `<Button>` slot, so React turned the Continue node into a submit button in place and the review step opened with a consent error already showing. | Distinct `key`s on the two buttons. |
| Clicking Continue right after fixing a field did nothing: the error under the field cleared on blur, the button moved up one line between mousedown and mouseup, and the click was lost. Found by logging pointer events in Playwright. | Text fields always reserve their message line. |
| `GET /api/flights` had a 10 s cache; after a 409 the form refetches the seat counts and could have shown seats that were already gone. | `cache-control: no-store`. |
| Added `zod` to the web app’s `package.json` but not to the lockfile in the same commit. | A follow-up commit; CI installs with `--frozen-lockfile`, so that one commit alone would not install. |
| While debugging, ran `git checkout` on a file to drop a debug log and threw away uncommitted fixes in the same file. | Re-applied them; debug code now goes in a separate scratch change. |
| Docker Hub rate-limited the cloud sandbox (`429`), so `docker compose up` could not pull `postgres:17-alpine` there. | Pulled the same image from Google’s mirror for testing only; `docker-compose.yml` keeps the official image. |

## What I wrote or changed by hand

> _To be filled in by Peter._
