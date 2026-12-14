import { test, expect } from '../../fixtures/kstreet';
import { rupees } from '../../pages/kstreet/money';
import catalog from '../../test-data/kstreet/catalog.json';
import rules from '../../test-data/kstreet/pricing-rules.json';

/**
 * Business rule (pricing-rules.json): listed price <= ₹600, and even the most
 * expensive customization <= ₹650. The rule does not depend on the browser,
 * so it runs once, in kstreet-chromium.
 */

// Known bugs 1 and 2 (docs/kstreet-bugs.md): these products break the rule.
// test.fail() keeps CI green while the bug is open. When the price is fixed,
// the test "unexpectedly passes" and turns red: then remove the slug here.
const OVERPRICED = ['check-pleated-midi', 'lace-trim-slip-midi'];

test.describe('Shop: pricing rule', () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== 'kstreet-chromium', 'Business rule: browser-independent');
  });

  for (const product of catalog.products) {
    test(`${product.name} is listed at ₹${rules.maxListedPrice} or less`, async ({ productPage }) => {
      test.fail(OVERPRICED.includes(product.slug), 'Known bug 1: listed above the price limit (docs/kstreet-bugs.md)');
      await productPage.goto(product.slug);

      const listed = rupees(await productPage.price.textContent());
      expect(listed, `listed price of ${product.slug}`).toBeLessThanOrEqual(rules.maxListedPrice);
    });
  }

  for (const slug of catalog.customizable) {
    test(`${slug} fully customized costs ₹${rules.maxCustomizedPrice} or less`, async ({ customizerPage }) => {
      test.fail(OVERPRICED.includes(slug), 'Known bug 2: fully customized price above the limit (docs/kstreet-bugs.md)');
      await customizerPage.goto(slug);
      await customizerPage.chooseMostExpensiveOptions();

      const maxPrice = await customizerPage.getPrice();
      expect(maxPrice, `most expensive customization of ${slug}`).toBeLessThanOrEqual(rules.maxCustomizedPrice);
    });
  }
});
