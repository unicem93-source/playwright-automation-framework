import { type Page, type Locator } from '@playwright/test';
import { ShopHeader } from './components/ShopHeader';

export type SortOption = 'featured' | 'price-asc' | 'price-desc';

/** What the tests need to know about one product card. */
export interface CardData {
  slug: string;
  category: string;
  style: string;
  price: number;
}

/**
 * Page Object for the shop listing: /shop, /shop?category=tshirts&style=crop, ...
 */
export class ShopPage {
  readonly page: Page;
  readonly header: ShopHeader;
  readonly main: Locator;
  readonly heading: Locator;
  readonly resultCount: Locator;
  readonly productCards: Locator;
  readonly sortSelect: Locator;

  constructor(page: Page) {
    this.page = page;
    this.header = new ShopHeader(page);
    // The header has buttons with the same names ("T-shirts"), so filters
    // are always looked up inside <main>.
    this.main = page.locator('main');
    this.heading = page.getByRole('heading', { level: 1 });
    this.resultCount = page.getByTestId('result-count');
    this.productCards = page.getByTestId('product-card');
    this.sortSelect = this.main.locator('select');
  }

  async goto(query = '') {
    await this.page.goto(`/shop${query}`);
  }

  async filterCategory(label: 'All' | 'T-shirts' | 'Midi skirts') {
    await this.main.getByRole('button', { name: label, exact: true }).click();
  }

  async filterStyle(label: string) {
    await this.main.getByRole('button', { name: label, exact: true }).click();
  }

  async sortBy(option: SortOption) {
    await this.sortSelect.selectOption(option);
  }

  /**
   * Reads every card's data-* attributes. data-price is in paise
   * (44900 = ₹449), so it is exact even for "From ₹449" cards.
   */
  async getCards(): Promise<CardData[]> {
    return this.productCards.evaluateAll((cards) =>
      cards.map((card) => ({
        slug: (card.getAttribute('href') ?? '').split('/').pop() ?? '',
        category: card.getAttribute('data-category') ?? '',
        style: card.getAttribute('data-style') ?? '',
        price: Number(card.querySelector('[data-price]')?.getAttribute('data-price')) / 100,
      })),
    );
  }
}
