import { type Page, type Locator } from '@playwright/test';

/**
 * Page Object for /order-confirmation, shown after a demo order.
 */
export class OrderConfirmationPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly orderNumber: Locator;
  readonly total: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { level: 1 });
    this.orderNumber = page.getByTestId('order-number');
    this.total = page.getByTestId('total');
  }
}
