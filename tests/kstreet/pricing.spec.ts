import { test, expect } from '../../fixtures/kstreet';
import { rupees } from '../../pages/kstreet/money';
import catalog from '../../test-data/kstreet/catalog.json';
import rules from '../../test-data/kstreet/pricing-rules.json';

/**
 * Business rule (pricing-rules.json): listed price <= ₹600, and even the most
 * expensive customization <= ₹650. The rule does not depend on the browser,
 * so it runs once, in kstreet-chromium.
 */
test.describe('Shop: pricing rule', () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== 'kstreet-chromium', 'Business rule: browser-independent');
  });

  for (const product of catalog.products) {
    test(`${product.name} is listed at ₹${rules.maxListedPrice} or less`, async ({ productPage }) => {
      await productPage.goto(product.slug);

      const listed = rupees(await productPage.price.textContent());
      expect(listed, `listed price of ${product.slug}`).toBeLessThanOrEqual(rules.maxListedPrice);
    });
  }

  for (const slug of catalog.customizable) {
    test(`${slug} fully customized costs ₹${rules.maxCustomizedPrice} or less`, async ({ customizerPage }) => {
      await customizerPage.goto(slug);
      await customizerPage.chooseMostExpensiveOptions();

      const maxPrice = await customizerPage.getPrice();
      expect(maxPrice, `most expensive customization of ${slug}`).toBeLessThanOrEqual(rules.maxCustomizedPrice);
    });
  }
});
