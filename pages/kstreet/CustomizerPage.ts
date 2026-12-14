import { type Page, type Locator } from '@playwright/test';
import { rupees } from './money';
import { type Size } from './ProductPage';

export type OptionGroup = 'colour' | 'sleeve' | 'design';

/**
 * Page Object for the customizer: /customize/<slug>
 * Every option is a radio inside a <label>, e.g. "Coral +₹20".
 */
export class CustomizerPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly preview: Locator;
  readonly garmentBody: Locator;
  readonly price: Locator;
  readonly priceBreakdown: Locator;
  readonly textInput: Locator;
  readonly textCounter: Locator;
  readonly addToCartButton: Locator;
  readonly addStatus: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { level: 1 });
    this.preview = page.getByTestId('garment-preview');
    this.garmentBody = page.getByTestId('garment-body');
    this.price = page.getByTestId('custom-price');
    this.priceBreakdown = page.getByTestId('price-breakdown');
    this.textInput = page.locator('#custom-text');
    this.textCounter = page.getByTestId('text-counter');
    this.addToCartButton = page.getByRole('button', { name: 'Add to cart' });
    this.addStatus = page.getByTestId('add-status');
  }

  async goto(slug = 'design-your-own-tee') {
    await this.page.goto(`/customize/${slug}`);
  }

  /** Selects an option by its visible label, e.g. chooseOption('colour', 'Coral'). */
  async chooseOption(group: OptionGroup, label: string) {
    await this.page
      .locator(`main label:has(input[name="${group}"])`)
      .filter({ hasText: label })
      .locator('input')
      .check();
  }

  async setText(text: string) {
    await this.textInput.fill(text);
  }

  async getPrice(): Promise<number> {
    return rupees(await this.price.textContent());
  }

  /**
   * Picks the most expensive option in every group (by reading "+₹N" from
   * the labels) and adds custom text if the product allows it. Generic, so
   * it works for tees and skirts, whose option groups differ.
   */
  async chooseMostExpensiveOptions() {
    const labels = this.page.locator('main label:has(input[type="radio"]:not([name="size"]))');
    const best = new Map<string, { index: number; extra: number }>();
    const count = await labels.count();
    for (let i = 0; i < count; i++) {
      const label = labels.nth(i);
      const group = (await label.locator('input').getAttribute('name')) ?? '';
      const match = ((await label.textContent()) ?? '').match(/\+₹(\d+)/);
      const extra = match ? Number(match[1]) : 0;
      if (!best.has(group) || extra > best.get(group)!.extra) best.set(group, { index: i, extra });
    }
    for (const { index } of best.values()) {
      await labels.nth(index).locator('input').check();
    }
    if (await this.textInput.count()) {
      await this.setText('MAX');
    }
  }

  async addToCart(size: Size) {
    await this.page.locator(`input[name="size"][value="${size}"]`).check();
    await this.addToCartButton.click();
  }
}
