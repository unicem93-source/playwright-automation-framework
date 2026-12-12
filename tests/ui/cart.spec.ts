import { test, expect } from '../../fixtures/test';
import checkoutData from '../../test-data/checkout.json';

test.describe('Cart', () => {
  test('shows the products that were added', async ({ loggedInPage, cartPage }) => {
    for (const product of checkoutData.products) {
      await loggedInPage.addToCart(product);
    }
    await loggedInPage.header.openCart();

    await expect(cartPage.title).toHaveText('Your Cart');
    await expect(cartPage.itemNames).toHaveText(checkoutData.products);
  });

  test('can remove a product from the cart', async ({ loggedInPage, cartPage }) => {
    const [first, second] = checkoutData.products;
    await loggedInPage.addToCart(first);
    await loggedInPage.addToCart(second);
    await loggedInPage.header.openCart();

    await cartPage.removeItem(first);

    await expect(cartPage.itemNames).toHaveText([second]);
    await expect(cartPage.header.cartBadge).toHaveText('1');
  });

  test('continue shopping goes back to products', async ({ loggedInPage, cartPage }) => {
    await loggedInPage.header.openCart();
    await cartPage.continueShopping();

    await expect(loggedInPage.title).toHaveText('Products');
  });
});
