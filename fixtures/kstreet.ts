import { test as base, expect } from '@playwright/test';
import { ShopPage } from '../pages/kstreet/ShopPage';
import { ProductPage } from '../pages/kstreet/ProductPage';
import { CustomizerPage } from '../pages/kstreet/CustomizerPage';
import { CartPage } from '../pages/kstreet/CartPage';
import { CheckoutPage } from '../pages/kstreet/CheckoutPage';
import { OrderConfirmationPage } from '../pages/kstreet/OrderConfirmationPage';
import { ShopHeader } from '../pages/kstreet/components/ShopHeader';

/** One cart line, in the format the shop stores in localStorage. */
export interface CartLine {
  productId: string;
  size: string;
  quantity: number;
}

/**
 * Fixtures for the K Street shop. Kept in their own file so the shop suite
 * stays separate from SauceDemo (fixtures/test.ts).
 *
 * Every test gets a brand-new browser context, so the cart always starts
 * empty: no cleanup is needed between tests.
 */
type ShopFixtures = {
  shopPage: ShopPage;
  productPage: ProductPage;
  customizerPage: CustomizerPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  confirmationPage: OrderConfirmationPage;
  shopHeader: ShopHeader;
  /**
   * Puts items straight into the cart (localStorage "shop-cart-v1") instead
   * of clicking through product pages. Fast, reliable setup for tests whose
   * subject is the cart or checkout, not adding to the cart.
   */
  seedCart: (lines: CartLine[]) => Promise<void>;
};

export const test = base.extend<ShopFixtures>({
  shopPage: async ({ page }, use) => use(new ShopPage(page)),
  productPage: async ({ page }, use) => use(new ProductPage(page)),
  customizerPage: async ({ page }, use) => use(new CustomizerPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
  confirmationPage: async ({ page }, use) => use(new OrderConfirmationPage(page)),
  shopHeader: async ({ page }, use) => use(new ShopHeader(page)),

  seedCart: async ({ page }, use) => {
    let seedId = 0;
    await use(async (lines) => {
      // addInitScript runs BEFORE any app code on the next page load, so the
      // app starts with this cart. (Writing it after the page had loaded was
      // a race: on WebKit the app saved its empty cart over ours.)
      // Each seed is applied once, so the app can change the cart afterwards.
      const id = `seed-${++seedId}`;
      await page.addInitScript(
        ({ cartLines, seedKey }) => {
          if (sessionStorage.getItem(seedKey)) return;
          localStorage.setItem('shop-cart-v1', JSON.stringify({ version: 1, lines: cartLines }));
          sessionStorage.setItem(seedKey, 'done');
        },
        { cartLines: lines, seedKey: id },
      );
    });
  },
});

export { expect };
