---
name: screenshots
description: Take screenshots of the VEYRA ORBITAL site at 375, 768, 1280 and 1920 px and review them against the art direction. Use after any visual change (layout, type, colour, motion end states) and before saying a UI task is done.
---

# Screenshot review loop

The loop that found most of the visual bugs listed in `AI_NOTES.md`. Reading code is not enough for this site: check what a person sees.

## Take them

```bash
pnpm --filter @veyra/web screens                                  # top of the page, 4 widths
SCREENS_PATH='/#reserve' pnpm --filter @veyra/web screens         # any section by anchor
SCREENS_FULL=1 pnpm --filter @veyra/web screens                   # whole page (long, slow)
```

Files land in `apps/web/screenshots/{375,768,1280,1920}.png` (git-ignored). The API is mocked, so no database is needed.

## Look at every width, then check

1. **Type** — headlines in Instrument Serif with one or two italic words at most; no orphaned single word on the last line; body ≤ ~62ch; nothing breaks mid-phrase (eyebrows, prices, “7 days”).
2. **Colour** — `solar` only on the primary CTA, focus and one highlight per view; no pure white; captions in `haze` only when non-essential.
3. **Layout** — content sits on the 12-column grid; nothing touches the viewport edge at 375; nothing is cut off at 1280 × 800.
4. **Light** — the brightest thing in the frame is the Earth or the sun, not UI.
5. **States** — repeat once with reduced motion (`test.use({ reducedMotion: 'reduce' })`) and once with an open form or menu when the change touches them.

## Report

For each problem: width, what is wrong, the fix. Fix, re-shoot only the widths that changed, and note anything Claude got wrong at first in the corrections table of `AI_NOTES.md`.
