import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '../../fixtures/kstreet';
import data from '../../test-data/kstreet/pages.json';

/**
 * Bug-hunting checks on every page. Light by design: each page is opened a
 * few times and links are checked one at a time. This is NOT a load test.
 */
test.describe('Shop: quality checks on every page', () => {
  for (const target of data.pages) {
    test.describe(`${target.name} (${target.path})`, () => {
      test('has no console errors and no failed requests', async ({ page }) => {
        const problems: string[] = [];
        page.on('console', (msg) => {
          if (msg.type() === 'error') problems.push(`console error: ${msg.text()}`);
        });
        page.on('pageerror', (error) => problems.push(`uncaught exception: ${error.message}`));
        page.on('requestfailed', (request) =>
          problems.push(`request failed: ${request.url()} (${request.failure()?.errorText})`),
        );
        page.on('response', (response) => {
          if (response.status() >= 400) problems.push(`HTTP ${response.status()}: ${response.url()}`);
        });

        await page.goto(target.path, { waitUntil: 'networkidle' });

        expect(problems, problems.join('\n')).toEqual([]);
      });

      test('has no horizontal scrolling at 375px', async ({ page }) => {
        await page.setViewportSize({ width: 375, height: 812 });
        await page.goto(target.path, { waitUntil: 'networkidle' });

        const { scrollWidth, clientWidth } = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
        }));
        expect(scrollWidth, `page is ${scrollWidth}px wide on a ${clientWidth}px screen`).toBeLessThanOrEqual(clientWidth);
      });

      test('has no accessibility violations (axe, WCAG 2.1 AA)', async ({ page }, testInfo) => {
        test.skip(testInfo.project.name !== 'kstreet-chromium', 'axe rules are browser-independent');
        await page.goto(target.path, { waitUntil: 'networkidle' });

        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
          .analyze();

        // Full details go into the HTML report as an attachment.
        await testInfo.attach('axe-results.json', {
          body: JSON.stringify(results.violations, null, 2),
          contentType: 'application/json',
        });
        const summary = results.violations.map(
          (v) => `${v.id} (${v.impact}): ${v.help} - ${v.nodes.length} element(s)`,
        );
        expect(summary, summary.join('\n')).toEqual([]);
      });
    });
  }

  test('has no broken internal links', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'kstreet-chromium', 'Links are checked once, politely');
    test.setTimeout(180_000);

    // 1. Collect every internal link from every page.
    const links = new Set<string>();
    for (const target of data.pages) {
      await page.goto(target.path, { waitUntil: 'networkidle' });
      const hrefs = await page.locator('a[href^="/"]').evaluateAll((anchors) =>
        anchors.map((a) => (a.getAttribute('href') ?? '').split('#')[0]),
      );
      hrefs.filter(Boolean).forEach((href) => links.add(href));
    }

    // 2. Open each unique link once, one at a time.
    const broken: string[] = [];
    for (const href of links) {
      const response = await page.goto(href, { waitUntil: 'domcontentloaded' });
      const notFound = await page.getByRole('heading', { name: 'Page not found' }).count();
      if (!response || response.status() >= 400 || notFound > 0) {
        broken.push(`${href} -> ${notFound ? '"Page not found"' : `HTTP ${response?.status()}`}`);
      }
    }
    await testInfo.attach('links-checked.txt', { body: [...links].join('\n'), contentType: 'text/plain' });

    expect(broken, `${broken.length} of ${links.size} links are broken:\n${broken.join('\n')}`).toEqual([]);
  });

  test('an unknown URL returns HTTP 404, not 200', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'kstreet-chromium', 'Server behaviour, browser-independent');

    const response = await page.goto(data.unknownPath);

    // A "soft 404" (error page with status 200) makes search engines index error pages.
    expect(response?.status()).toBe(404);
  });
});
