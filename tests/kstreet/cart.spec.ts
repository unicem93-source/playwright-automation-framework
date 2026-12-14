import { test, expect } from '../../fixtures/kstreet';
import data from '../../test-data/kstreet/cart.json';

test.describe('Shop: cart', () => {
  test('quantity + and − update line total, subtotal and total', async ({ seedCart, cartPage }) => {
    await seedCart([{ productId: 'ringer-boxy-tee', size: 'M', quantity: 1 }]);
    await cartPage.goto();

    await cartPage.increaseButton('Ringer Boxy Tee').click();
    await expect(cartPage.lineQuantity('Ringer Boxy Tee')).toHaveText('2');
    await expect(cartPage.lineTotal('Ringer Boxy Tee')).toHaveText('₹998');
    await expect(cartPage.subtotal).toHaveText('₹998');

    await cartPage.decreaseButton('Ringer Boxy Tee').click();
    await expect(cartPage.lineQuantity('Ringer Boxy Tee')).toHaveText('1');
    await expect(cartPage.subtotal).toHaveText('₹499');
  });

  test('quantity stays between 1 and 10', async ({ seedCart, cartPage }) => {
    await seedCart([{ productId: 'cropped-rib-tee', size: 'S', quantity: 1 }]);
    await cartPage.goto();
    await expect(cartPage.decreaseButton('Cropped Rib Tee')).toBeDisabled();

    await seedCart([{ productId: 'cropped-rib-tee', size: 'S', quantity: 10 }]);
    await cartPage.goto();
    await expect(cartPage.increaseButton('Cropped Rib Tee')).toBeDisabled();
  });

  test('removing the last item empties the cart', async ({ seedCart, cartPage }) => {
    await seedCart([{ productId: 'everyday-oversized-tee', size: 'M', quantity: 1 }]);
    await cartPage.goto();

    await cartPage.remove('Everyday Oversized Tee');

    await expect(cartPage.heading).toHaveText('Your cart is empty');
    await expect(cartPage.header.cartCount).toHaveText('0');
  });

  // Free shipping from ₹999. Exactly ₹999 cannot be built (see cart.json "note"),
  // so the boundary is tested with the closest totals on each side.
  for (const scenario of data.shippingScenarios) {
    test(`shipping for ${scenario.case}`, async ({ seedCart, cartPage }) => {
      await seedCart(scenario.lines);
      await cartPage.goto();

      const amounts = await cartPage.getAmounts();
      expect(amounts).toEqual({
        subtotal: scenario.subtotal,
        shipping: scenario.shipping,
        total: scenario.total,
      });
      if (scenario.nudge) {
        await expect(cartPage.shippingNudge).toHaveText(scenario.nudge);
      } else {
        // With free shipping the app removes the nudge completely.
        await expect(cartPage.shippingNudge).toBeHidden();
      }
    });
  }

  test('total always equals subtotal + shipping', async ({ seedCart, cartPage }) => {
    await seedCart([
      { productId: 'satin-slip-midi', size: 'S', quantity: 1 },
      { productId: 'cropped-rib-tee', size: 'M', quantity: 1 },
    ]);
    await cartPage.goto();

    const { subtotal, shipping, total } = await cartPage.getAmounts();
    expect(subtotal).toBe(579 + 399);
    expect(total).toBe(subtotal + shipping);
  });

  test('cart is kept after a page reload', { tag: '@smoke' }, async ({ productPage, cartPage, page }) => {
    // Added through the UI on purpose: persistence of a real add is what we test.
    await productPage.goto('ribbon-baby-tee');
    await productPage.addToCart('S');
    await cartPage.goto();
    await expect(cartPage.line('Ribbon Baby Tee')).toBeVisible();

    await page.reload();

    await expect(cartPage.line('Ribbon Baby Tee')).toContainText('Size S');
    await expect(cartPage.header.cartCount).toHaveText('1');
  });
});
