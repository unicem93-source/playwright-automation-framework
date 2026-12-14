import { test, expect } from '../../fixtures/kstreet';
import { type CheckoutField } from '../../pages/kstreet/CheckoutPage';
import data from '../../test-data/kstreet/checkout.json';

test.describe('Shop: checkout', () => {
  test.beforeEach(async ({ seedCart, checkoutPage }) => {
    await seedCart([{ productId: 'everyday-oversized-tee', size: 'M', quantity: 1 }]);
    await checkoutPage.goto();
  });

  test('empty form shows an error for every required field', async ({ checkoutPage }) => {
    await checkoutPage.placeOrder();

    await expect(checkoutPage.errorSummary).toHaveText(data.requiredErrors.summary);
    for (const field of ['name', 'email', 'address', 'city', 'pin'] as CheckoutField[]) {
      await expect(checkoutPage.fieldError(field)).toHaveText(data.requiredErrors[field]);
    }
  });

  // Data-driven negative tests: one invalid value, everything else valid.
  for (const input of data.invalidInputs) {
    test(`rejects ${input.case}`, async ({ checkoutPage, page }) => {
      await checkoutPage.fill({ ...data.customer, [input.field]: input.value });
      await checkoutPage.placeOrder();

      await expect(checkoutPage.fieldError(input.field as CheckoutField)).toHaveText(input.error);
      await expect(page).toHaveURL(/\/checkout$/);
    });
  }

  test('valid order shows a confirmation and empties the cart', { tag: '@smoke' }, async ({ checkoutPage, confirmationPage, page }) => {
    await checkoutPage.fill(data.customer);
    await checkoutPage.placeOrder();

    await expect(page).toHaveURL(/\/order-confirmation$/);
    await expect(confirmationPage.heading).toContainText(`Thank you, ${data.customer.name}`);
    await expect(confirmationPage.orderNumber).toHaveText(/^ORD-\d+$/);
    await expect(confirmationPage.total).toHaveText('₹498'); // ₹449 + ₹49 shipping
    await expect(checkoutPage.header.cartCount).toHaveText('0');
  });
});

test('checkout with an empty cart says so', async ({ checkoutPage }) => {
  await checkoutPage.goto();

  await expect(checkoutPage.heading).toHaveText('Your cart is empty');
  await expect(checkoutPage.placeOrderButton).toHaveCount(0);
});
