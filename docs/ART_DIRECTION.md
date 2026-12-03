# Art direction

The rules in `CLAUDE.md` say _how_ to build. This page says _what it should feel like_ and how each section of the landing page uses the system. Read both before designing a new section.

## Idea: “the quiet side of the window”

Most space marketing is loud: rockets, countdowns, lens flares, superlatives. Veyra sells the opposite, the hours spent looking down at the planet in silence. The site behaves like the view from a cabin window: very dark, very still, with one source of warm light.

Three words to test every decision against: **calm, exact, warm.**

- **Calm.** Few elements, slow motion, a lot of black. Nothing competes with the headline or the light.
- **Exact.** Engineering details are real and precise: altitudes, orbit times, typographic characters, grid alignment. Precision is what makes the calm feel expensive rather than empty.
- **Warm.** The palette is cold (blue-black, ion blue), so the single warm accent (`solar`, the colour of a sunrise on the limb) carries all the emotion. Use it for the one thing per screen we want touched or remembered.

## The light

Every scene has one light source, and it is the Sun, low on the horizon. Imagery and WebGL follow the same grading:

| Element     | Treatment                                                                                   |
| ----------- | ------------------------------------------------------------------------------------------- |
| Shadows     | Never pure black: `void` (#05070c), with grain to stop banding                              |
| Key light   | Warm, from one side, low angle (`solar` / `solar-soft`)                                     |
| Fill / glow | Cool, thin, atmospheric (`ion`), only on edges and data                                     |
| Saturation  | Low. The Earth is mostly night side and city lights; continents read as texture, not colour |
| Highlights  | Allowed to bloom softly (the Sun, a window, a cabin lamp), never clipped hard white         |

Generated stills for later sections (cabins, views) must match: dark interiors lit by Earth-light and one warm lamp, no people looking at the camera, no logos, no sci-fi clichés (no neon, no holograms).

## Typography in practice

- Headlines are short and in Instrument Serif; one or two words in italic `solar-soft` carry the emotion (“Seven nights _above_ everything.”).
- Every chapter opens the same way (`SectionHeader`): a mono index in `solar` (`01`), a short hairline, a mono label, then the serif headline at `text-display-lg`, max 18ch.
- Data uses Geist Mono with tabular numbers: telemetry, prices, dates. Labels in `haze`, values in `bone`.
- Body copy stays in `mist`, never wider than 62ch, never centred in long blocks.

## Section system

The page is a journey in chapters. Each chapter picks **one** layout pattern below and **one** motion idea. If a section seems to need two, split it.

| #   | Section                       | Pattern                                      | Motion idea                                                      |
| --- | ----------------------------- | -------------------------------------------- | ---------------------------------------------------------------- |
| —   | Hero                          | Full-bleed scene + headline + data strip     | Sunrise in the shader, headline lines rise from masks            |
| 01  | The proposition               | Statement + offset paragraph + fact row      | House reveal (`useRevealOnScroll`)                               |
| 02  | The journey (launch → return) | Pinned scene, four captioned stages          | Scrubbed: camera climbs, orbits, docks, re-enters; captions swap |
| 03  | The station                   | Split: large image / short text, alternating | Image mask opens on enter, slow 1.04 → 1 scale                   |
| 04  | Centrepiece                   | Full-bleed interactive (3D station)          | User-driven; idle rotation off under reduced motion              |
| 05  | Missions                      | Three columns, one highlighted in `solar`    | House reveal, staggered                                          |
| 06  | FAQ                           | Index list with hairlines                    | 200 ms disclosure, `grid-template-rows` 0fr → 1fr                |
| —   | Reserve (closing CTA)         | Centred statement, one primary CTA           | House reveal; the dawn glow rises from the bottom edge           |
| —   | Footer                        | Wordmark, coordinates, small print           | None                                                             |

### Layout patterns

- **Full-bleed scene.** Content sits in the top two thirds; the lower third belongs to the image or the planet. Text never sits on the brightest area.
- **Statement.** One serif headline across 10 columns, a paragraph offset to columns 7–12. Asymmetry is deliberate.
- **Fact row.** Three to four values in display serif with mono labels above, separated by hairlines, never boxed in cards.
- **Split.** 7/5 or 5/7 columns. Images are tall (4:5) on desktop and full-bleed on mobile.
- **Index list.** Hairline-separated rows, mono numbers on the left; used for FAQ and the itinerary.

### Surfaces

Cards are rare. When needed: `abyss` background, `hairline` border, `radius-lg`, no shadow. The only glowing element on a page is the primary CTA (`shadow-glow-solar`).

## Motion

The motion language copies the physics of orbit: slow, continuous, nothing stops abruptly.

- **Reveals:** 1.0–1.4 s, `expo.out`, rise of 16–24 px. Stagger 80–120 ms.
- **UI feedback:** 200 ms, `ease-out-quart`; colour and shadow only.
- **Scroll scenes:** scrubbed, never time-based, so the reader controls the pace.
- **Reduced motion:** final states, 200 ms opacity fades, a still frame of every WebGL scene. Nothing pinned, nothing scrubbed.

## The hero, in detail

The first three seconds:

1. **0.0 s.** The page is already black with the CSS poster (a sketched limb and a warm glow), so there is never a white flash or an empty frame.
2. **0.15–1.6 s.** The two headline lines rise out of their masks, the eyebrow fades in.
3. **0.3–4.5 s.** The WebGL Earth fades in and the sunrise plays: the limb brightens, the ion rim appears, the Sun climbs to just below the horizon and its glow spills over.
4. **0.8–2.4 s.** Lead, CTAs and the telemetry strip settle in.

Then it keeps living very slowly: the planet and clouds drift (one full turn takes about 23 minutes), the telemetry counts down to the next of the sixteen daily sunrises. When the visitor scrolls, the copy fades and the camera tips toward the planet, handing over to chapter 01.

The Earth is fully procedural (`apps/web/src/sections/hero/earthShader.ts`): one ray–sphere intersection, value noise for continents, city lights and clouds, an exponential atmosphere shell. No textures, so no licensing questions and only ~5 kB gzipped.

## Chapters 02–06, as built

- **Journey.** The trajectory is an engineering drawing, not an illustration: a 140× altitude exaggeration so 400 km reads, the Kármán line and the orbit as dotted references, the route drawn in `bone` and the re-entry in a `bone → solar` gradient. The reader scrubs; telemetry (mission time, altitude, velocity) is computed from the same progress. On narrow screens the drawing becomes a camera that follows the craft.
- **Station.** Imagery comes from the hero shader itself (same light, same grade). The cabin is a plan drawing at 1:40 where the only warm line is the window.
- **Explore.** A white hull under one near-white key light, a warm rim from behind, cool Earth-light from below. Twelve warm cabin lamps on the ring are the only emissive detail. Selecting a module turns the station towards you and warms its hull slightly.
- **Missions.** The featured tier is the second element on the page allowed to glow (after the primary CTA it contains).
