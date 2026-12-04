import { test } from '@playwright/test';
import { mockApi } from './mockApi';

/**
 * Screenshots for review, not assertions: `pnpm --filter @veyra/web screens`.
 * Used by the `screenshots` skill in .claude/skills. Skipped in normal runs.
 */
const WIDTHS = [375, 768, 1280, 1920] as const;

test.describe('screens', () => {
  test.skip(!process.env.SCREENS, 'Set SCREENS=1 to take review screenshots');

  for (const width of WIDTHS) {
    test(`page at ${width}px`, async ({ page }, info) => {
      test.skip(info.project.name !== 'desktop', 'One run per width is enough');
      await mockApi(page);
      await page.setViewportSize({ width, height: width < 768 ? 812 : 900 });
      await page.goto(process.env.SCREENS_PATH ?? '/');
      await page.waitForLoadState('networkidle');
      await page.screenshot({
        path: `screenshots/${width}.png`,
        fullPage: process.env.SCREENS_FULL === '1',
      });
    });
  }
});
