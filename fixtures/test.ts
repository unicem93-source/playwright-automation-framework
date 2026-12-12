import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { BookingApi } from '../api/BookingApi';
import users from '../test-data/users.json';

/**
 * Custom fixtures.
 *
 * Instead of writing `const loginPage = new LoginPage(page)` in every test,
 * a test just asks for what it needs:
 *
 *   test('...', async ({ loginPage, inventoryPage }) => { ... })
 *
 * Playwright creates only the fixtures a test asks for, and gives every test
 * its own fresh copy, so tests never share state.
 */
type Fixtures = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  /** Already logged in as standard_user, on the products page. */
  loggedInPage: InventoryPage;
  /** API client for Restful Booker, built on Playwright's `request` fixture. */
  bookingApi: BookingApi;
};

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },

  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },

  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },

  // Setup runs before `use`, so every test that asks for loggedInPage
  // starts already logged in. Tests that are not about login skip that work.
  loggedInPage: async ({ loginPage, inventoryPage }, use) => {
    await loginPage.goto();
    await loginPage.login(users.standardUser.username, users.standardUser.password);
    await expect(inventoryPage.title).toHaveText('Products');
    await use(inventoryPage);
  },

  bookingApi: async ({ request }, use) => {
    await use(new BookingApi(request));
  },
});

export { expect };
