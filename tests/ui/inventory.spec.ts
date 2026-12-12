import { test, expect } from '../../fixtures/test';

test.describe('Products page', () => {
  test('shows all 6 products', { tag: '@smoke' }, async ({ loggedInPage }) => {
    await expect(loggedInPage.items).toHaveCount(6);
  });

  test('sorts products by name Z to A', async ({ loggedInPage }) => {
    await loggedInPage.sortBy('za');

    const names = await loggedInPage.getNames();
    // Build the expected order ourselves and compare with what the page shows.
    const expected = [...names].sort().reverse();
    expect(names).toEqual(expected);
  });

  test('sorts products by price low to high', async ({ loggedInPage }) => {
    await loggedInPage.sortBy('lohi');

    const prices = await loggedInPage.getPrices();
    const expected = [...prices].sort((a, b) => a - b);
    expect(prices).toEqual(expected);
  });

  test('sorts products by price high to low', async ({ loggedInPage }) => {
    await loggedInPage.sortBy('hilo');

    const prices = await loggedInPage.getPrices();
    const expected = [...prices].sort((a, b) => b - a);
    expect(prices).toEqual(expected);
  });

  test('cart badge counts added and removed products', async ({ loggedInPage }) => {
    const { header } = loggedInPage;

    await loggedInPage.addToCart('Sauce Labs Backpack');
    await expect(header.cartBadge).toHaveText('1');

    await loggedInPage.addToCart('Sauce Labs Onesie');
    await expect(header.cartBadge).toHaveText('2');

    await loggedInPage.removeFromCart('Sauce Labs Backpack');
    await expect(header.cartBadge).toHaveText('1');

    await loggedInPage.removeFromCart('Sauce Labs Onesie');
    // With an empty cart the badge disappears completely.
    await expect(header.cartBadge).toBeHidden();
  });
});
