import { type Page, type Locator } from '@playwright/test';

/** The sizes the shop sells. */
export type Size = 'XS' | 'S' | 'M' | 'L' | 'XL';

/**
 * Page Object for a K Street product page, e.g. /product/everyday-oversized-tee
 */
export class ProductPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly price: Locator;
  readonly addToCartButton: Locator;
  readonly addStatus: Locator;
  readonly sizeError: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { level: 1 });
    this.price = page.getByTestId('product-detail-price');
    this.addToCartButton = page.getByRole('button', { name: 'Add to cart' });
    this.addStatus = page.getByTestId('add-status');
    // "Please choose a size." appears as an alert when no size is selected.
    this.sizeError = page.getByRole('alert').filter({ hasText: 'size' });
  }

  async goto(slug: string) {
    await this.page.goto(`/product/${slug}`);
  }

  async selectSize(size: Size) {
       await this.page.locator(`input[name="size"][value="${size}"]`).check();
  }

  async addToCart(size: Size) {
    await this.selectSize(size);
    await this.addToCartButton.click();
  }
}
