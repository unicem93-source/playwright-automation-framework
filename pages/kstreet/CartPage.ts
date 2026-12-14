import { type Page, type Locator } from '@playwright/test';
import { ShopHeader } from './components/ShopHeader';
import { rupees } from './money';

/**
 * Page Object for the cart: /cart
 * Line buttons have accessible names that include the product name,
 * e.g. "Increase quantity of Ringer Boxy Tee", so each line is addressable.
 */
export class CartPage {
  readonly page: Page;
  readonly header: ShopHeader;
  readonly heading: Locator;
  readonly lines: Locator;
  readonly subtotal: Locator;
  readonly shipping: Locator;
  readonly total: Locator;
  readonly shippingNudge: Locator;
  readonly checkoutLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.header = new ShopHeader(page);
    this.heading = page.getByRole('heading', { level: 1 });
    this.lines = page.getByTestId('cart-line');
    this.subtotal = page.getByTestId('subtotal');
    this.shipping = page.getByTestId('shipping');
    this.total = page.getByTestId('total');
    this.shippingNudge = page.getByTestId('shipping-nudge');
    this.checkoutLink = page.getByRole('link', { name: 'Go to checkout' });
  }

  async goto() {
    await this.page.goto('/cart');
  }

  line(productName: string): Locator {
    return this.lines.filter({ hasText: productName });
  }

  lineQuantity(productName: string): Locator {
    return this.line(productName).getByTestId('line-qty');
  }

  lineTotal(productName: string): Locator {
    return this.line(productName).getByTestId('line-total');
  }

  increaseButton(productName: string): Locator {
    return this.page.getByRole('button', { name: `Increase quantity of ${productName}` });
  }

  decreaseButton(productName: string): Locator {
    return this.page.getByRole('button', { name: `Decrease quantity of ${productName}` });
  }

  async remove(productName: string) {
    await this.page.getByRole('button', { name: `Remove ${productName}` }).click();
  }

  async getAmounts() {
    return {
      subtotal: rupees(await this.subtotal.textContent()),
      shipping: rupees(await this.shipping.textContent()),
      total: rupees(await this.total.textContent()),
    };
  }
}
