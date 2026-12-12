import { type Page, type Locator } from '@playwright/test';
import { Header } from './components/Header';

/** The values of the sort dropdown on the products page. */
export type SortOption = 'az' | 'za' | 'lohi' | 'hilo';

/**
 * Page Object for the products page (/inventory.html).
 */
export class InventoryPage {
  readonly page: Page;
  readonly header: Header;
  readonly title: Locator;
  readonly sortDropdown: Locator;
  readonly items: Locator;
  readonly itemNames: Locator;
  readonly itemPrices: Locator;

  constructor(page: Page) {
    this.page = page;
    this.header = new Header(page);
    this.title = page.getByTestId('title');
    this.sortDropdown = page.getByTestId('product-sort-container');
    this.items = page.getByTestId('inventory-item');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.itemPrices = page.getByTestId('inventory-item-price');
  }

  async goto() {
    await this.page.goto('/inventory.html');
  }

  /**
   * SauceDemo builds button ids from the product name:
   * "Sauce Labs Backpack" -> add-to-cart-sauce-labs-backpack
   */
  private toSlug(productName: string): string {
    return productName.toLowerCase().replace(/ /g, '-');
  }

  async addToCart(productName: string) {
    await this.page.getByTestId(`add-to-cart-${this.toSlug(productName)}`).click();
  }

  async removeFromCart(productName: string) {
    await this.page.getByTestId(`remove-${this.toSlug(productName)}`).click();
  }

  async sortBy(option: SortOption) {
    await this.sortDropdown.selectOption(option);
  }

  /** All product names, in the order they are shown on the page. */
  async getNames(): Promise<string[]> {
    return this.itemNames.allTextContents();
  }

  /** All prices as numbers: "$29.99" -> 29.99 */
  async getPrices(): Promise<number[]> {
    const texts = await this.itemPrices.allTextContents();
    return texts.map((text) => Number(text.replace('$', '')));
  }
}
