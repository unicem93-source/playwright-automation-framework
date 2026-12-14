import { type Page, type Locator } from '@playwright/test';
import { ShopHeader } from './components/ShopHeader';

/** The fields of the checkout form, keyed the way the app names them. */
export interface ShopCustomer {
  name: string;
  email: string;
  address: string;
  city: string;
  pin: string;
}

export type CheckoutField = keyof ShopCustomer;

/**
 * Page Object for /checkout (demo checkout: no payment is taken).
 */
export class CheckoutPage {
  readonly page: Page;
  readonly header: ShopHeader;
  readonly heading: Locator;
  readonly fields: Record<CheckoutField, Locator>;
  readonly placeOrderButton: Locator;
  readonly errorSummary: Locator;

  constructor(page: Page) {
    this.page = page;
    this.header = new ShopHeader(page);
    this.heading = page.getByRole('heading', { level: 1 });
    // Fields are found by their visible <label>, the way a user finds them.
    this.fields = {
      name: page.getByLabel('Full name', { exact: true }),
      email: page.getByLabel('Email', { exact: true }),
      address: page.getByLabel('Address', { exact: true }),
      city: page.getByLabel('City', { exact: true }),
      pin: page.getByLabel('PIN code', { exact: true }),
    };
    this.placeOrderButton = page.getByRole('button', { name: 'Place demo order' });
    this.errorSummary = page.getByTestId('error-summary');
  }

  async goto() {
    await this.page.goto('/checkout');
  }

  fieldError(field: CheckoutField): Locator {
    return this.page.getByTestId(`error-${field}`);
  }

  async fill(customer: ShopCustomer) {
    for (const field of Object.keys(this.fields) as CheckoutField[]) {
      await this.fields[field].fill(customer[field]);
    }
  }

  async placeOrder() {
    await this.placeOrderButton.click();
  }
}
