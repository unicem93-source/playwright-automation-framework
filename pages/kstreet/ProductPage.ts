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

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { level: 1 });
    // TODO 1: price      -> data-testid "product-detail-price"
    // TODO 2: addToCartButton -> the button with the name "Add to cart"
    // TODO 3: addStatus  -> data-testid "add-status"
  }

  async goto(slug: string) {
    await this.page.goto(`/product/${slug}`);
  }

  async selectSize(size: Size) {
    // TODO 4: check the size radio input: input[name="size"][value="M"] (use the size variable)
  }

  async addToCart(size: Size) {
    await this.selectSize(size);
    await this.addToCartButton.click();
  }
}
