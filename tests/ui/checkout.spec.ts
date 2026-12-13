import { test, expect } from '../../fixtures/test';
import checkoutData from '../../test-data/checkout.json';

test.describe('Checkout', () => {
  test.beforeEach(async ({ loggedInPage, cartPage }) => {
    for (const product of checkoutData.products) {
      await loggedInPage.addToCart(product);
    }
    await loggedInPage.header.openCart();
    await cartPage.checkout();
  });

  test('user can complete a purchase', { tag: '@smoke' }, async ({ checkoutPage }) => {
    await checkoutPage.fillInformation(checkoutData.customer);
    await expect(checkoutPage.title).toHaveText('Checkout: Overview');

    await checkoutPage.finish();

    await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
    // After the order the cart is empty again.
    await expect(checkoutPage.header.cartBadge).toBeHidden();
  });

  test('order total equals item prices plus tax', async ({ checkoutPage }) => {
    await checkoutPage.fillInformation(checkoutData.customer);
    await expect(checkoutPage.title).toHaveText('Checkout: Overview');

    const prices = await checkoutPage.getItemPrices();
    const subtotal = await checkoutPage.getSubtotal();
    const tax = await checkoutPage.getTax();
    const total = await checkoutPage.getTotal();

    const sumOfPrices = prices.reduce((sum, price) => sum + price, 0);
    // toBeCloseTo avoids floating point problems like 0.1 + 0.2 = 0.30000000000000004
    expect(subtotal).toBeCloseTo(sumOfPrices, 2);
    expect(total).toBeCloseTo(subtotal + tax, 2);
  });

  // Data-driven negative tests for the required fields.
  for (const data of checkoutData.missingFields) {
    test(`shows an error when ${data.case}`, async ({ checkoutPage }) => {
      await checkoutPage.fillInformation(data);

      await expect(checkoutPage.errorMessage).toHaveText(data.expectedError);
      await expect(checkoutPage.title).toHaveText('Checkout: Your Information');
    });
  }
});
