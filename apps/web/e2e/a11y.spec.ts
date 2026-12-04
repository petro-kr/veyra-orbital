import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { mockApi } from './mockApi';

const WCAG_AA = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

test.beforeEach(async ({ page }) => {
  await mockApi(page);
});

test('the landing page has no WCAG 2.2 AA violations', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#reserve')).toBeAttached();
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG_AA).analyze();
  expect(violations.map(({ id, nodes }) => `${id}: ${nodes.length}`)).toEqual([]);
});

test('the open reservation form has no WCAG 2.2 AA violations', async ({ page }) => {
  await page.goto('/#reserve');
  await page.getByRole('button', { name: 'Reserve a seat' }).click();
  await expect(page.getByRole('radio').first()).toBeAttached();
  const { violations } = await new AxeBuilder({ page })
    .include('#reserve')
    .withTags(WCAG_AA)
    .analyze();
  expect(violations.map(({ id, nodes }) => `${id}: ${nodes.length}`)).toEqual([]);
});

test('there is exactly one h1 and every section has a heading', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#reserve')).toBeAttached();
  await expect(page.locator('h1')).toHaveCount(1);
  for (const section of await page.locator('main section').all()) {
    await expect(section.locator('h1, h2, h3').first()).toBeAttached();
  }
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the hero shows its final state at once', async ({ page }) => {
    await page.goto('/');
    const headline = page.locator('h1');
    await expect(headline).toBeVisible();
    await expect(headline).toHaveCSS('opacity', '1');
  });
});
