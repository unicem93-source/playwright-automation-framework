import { test, expect } from '../../fixtures/kstreet';
import data from '../../test-data/kstreet/pages.json';

/**
 * Single-page apps often break when a URL is opened directly or refreshed,
 * because the server must send the app for every route. These tests open
 * each page by URL (like a shared link), then refresh it.
 */
test.describe('Shop: deep links', () => {
  for (const target of data.pages) {
    test(`${target.name} (${target.path}) loads directly and after refresh`, async ({ page }) => {
      await page.goto(target.path);
      await expect(page.getByRole('heading', { level: 1 })).toContainText(target.heading);
      await expect(page).not.toHaveTitle(/Page not found/);

      await page.reload();
      await expect(page.getByRole('heading', { level: 1 })).toContainText(target.heading);
    });
  }

  test('an unknown URL shows the "Page not found" page', async ({ page }) => {
    await page.goto(data.unknownPath);

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
  });
});
