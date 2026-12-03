# AI notes

How Claude was used to build this project. Updated as the work goes on.

## How I used Claude

- **Planning.** Claude read the brief and proposed the stack and a staged plan (foundation → landing → centrepiece → reservation flow → polish). I reviewed and approved each choice.
- **Foundation (stage 1).** Claude Code set up the monorepo, wrote `CLAUDE.md`, the design tokens, ESLint/Prettier and CI, committing in small steps.
- **Art direction and hero (stage 2).** Claude wrote the art direction (`docs/ART_DIRECTION.md`), a procedural WebGL Earth shader, the hero and the first chapter. It worked in a loop: change the shader or layout, take headless Chromium screenshots at 375, 768, 1280 × 800, 1440 and 1920, look at them, fix. Most of the fixes below came from that loop, not from the first draft.

## Key prompts

`CLAUDE.md` is the standing prompt for every session. Prompts that shaped the work so far:

1. _“Изучи задание и построй план выполнения”_ (study the brief and build a plan), with the full brief pasted. Produced the stack choice and the staged plan.
2. _Stage 2:_ “The task is the art direction and the hero section of the landing page: a strong first impression within 3 seconds (large typography plus a slow Earth or space scene), and the visual system for the following sections. Visuals can be generated or procedural (WebGL/R3F); don't use copyrighted images. Commit in small steps, keep CI green.”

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

## What I wrote or changed by hand

> _To be filled in by Peter._
