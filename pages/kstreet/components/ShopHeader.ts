import { type Page, type Locator } from '@playwright/test';

/**
 * Header shown on every shop page: cart counter and (on phones) the menu.
 * A component object, like pages/components/Header.ts for SauceDemo.
 */
export class ShopHeader {
  readonly page: Page;
  readonly cartCount: Locator;
  readonly openMenuButton: Locator;
  readonly menuDrawer: Locator;

  constructor(page: Page) {
    this.page = page;
    // The counter can exist twice (header + drawer); the first one is the header.
    this.cartCount = page.getByTestId('cart-count').first();
    this.openMenuButton = page.getByRole('button', { name: 'Open menu' });
    this.menuDrawer = page.getByRole('dialog');
  }

  async openMenu() {
    await this.openMenuButton.click();
  }
}
