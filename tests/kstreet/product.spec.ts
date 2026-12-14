import { test, expect } from '../../fixtures/kstreet';
import { rupees } from '../../pages/kstreet/money';
import catalog from '../../test-data/kstreet/catalog.json';

test.describe('Shop: product page', () => {
  // Data-driven: the product page shows the same name and price as the catalog.
  for (const product of catalog.products) {
    test(`${product.name} shows the right name and price`, async ({ productPage }) => {
      await productPage.goto(product.slug);

      await expect(productPage.heading).toHaveText(product.name);
      expect(rupees(await productPage.price.textContent())).toBe(product.price);
    });
  }

  test('adding to the cart requires a size', async ({ productPage, shopHeader }) => {
    await productPage.goto('everyday-oversized-tee');

    await productPage.addToCartButton.click();

    await expect(productPage.sizeError).toHaveText('Please choose a size.');
    await expect(shopHeader.cartCount).toHaveText('0');
  });

  test('adding with a size updates the status and the cart count', { tag: '@smoke' }, async ({ productPage, shopHeader }) => {
    await productPage.goto('everyday-oversized-tee');

    await productPage.addToCart('M');

    await expect(productPage.addStatus).toContainText('Added Everyday Oversized Tee (size M)');
    await expect(shopHeader.cartCount).toHaveText('1');
  });
});
