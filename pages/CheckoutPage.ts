import { type Page, type Locator } from '@playwright/test';
import { Header } from './components/Header';

/** Data typed into the "Your Information" form. */
export interface CustomerInfo {
  firstName: string;
  lastName: string;
  postalCode: string;
}

/**
 * Page Object for the 3 checkout screens:
 *  1. /checkout-step-one.html  - "Your Information" form
 *  2. /checkout-step-two.html  - "Overview" with prices
 *  3. /checkout-complete.html  - "Thank you for your order!"
 *
 * They are small and always used together, so one class keeps them simple.
 */
export class CheckoutPage {
  readonly page: Page;
  readonly header: Header;
  readonly title: Locator;

  // Step 1: Your Information
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly postalCodeInput: Locator;
  readonly continueButton: Locator;
  readonly cancelButton: Locator;
  readonly errorMessage: Locator;

  // Step 2: Overview
  readonly itemPrices: Locator;
  readonly subtotalLabel: Locator;
  readonly taxLabel: Locator;
  readonly totalLabel: Locator;
  readonly finishButton: Locator;

  // Step 3: Complete
  readonly completeHeader: Locator;
  readonly backHomeButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.header = new Header(page);
    this.title = page.getByTestId('title');

    this.firstNameInput = page.getByTestId('firstName');
    this.lastNameInput = page.getByTestId('lastName');
    this.postalCodeInput = page.getByTestId('postalCode');
    this.continueButton = page.getByTestId('continue');
    this.cancelButton = page.getByTestId('cancel');
    this.errorMessage = page.getByTestId('error');

    this.itemPrices = page.getByTestId('inventory-item-price');
    this.subtotalLabel = page.getByTestId('subtotal-label');
    this.taxLabel = page.getByTestId('tax-label');
    this.totalLabel = page.getByTestId('total-label');
    this.finishButton = page.getByTestId('finish');

    this.completeHeader = page.getByTestId('complete-header');
    this.backHomeButton = page.getByTestId('back-to-products');
  }

  async fillInformation(info: CustomerInfo) {
    await this.firstNameInput.fill(info.firstName);
    await this.lastNameInput.fill(info.lastName);
    await this.postalCodeInput.fill(info.postalCode);
    await this.continueButton.click();
  }

  async finish() {
    await this.finishButton.click();
  }

  /** "Item total: $39.98" -> 39.98 */
  private async readAmount(label: Locator): Promise<number> {
    const text = (await label.textContent()) ?? '';
    return Number(text.split('$')[1]);
  }

  async getSubtotal(): Promise<number> {
    return this.readAmount(this.subtotalLabel);
  }

  async getTax(): Promise<number> {
    return this.readAmount(this.taxLabel);
  }

  async getTotal(): Promise<number> {
    return this.readAmount(this.totalLabel);
  }

  async getItemPrices(): Promise<number[]> {
    const texts = await this.itemPrices.allTextContents();
    return texts.map((text) => Number(text.replace('$', '')));
  }
}
