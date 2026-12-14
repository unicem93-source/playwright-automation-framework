import { test, expect } from '../../fixtures/kstreet';
import catalog from '../../test-data/kstreet/catalog.json';

test.describe('Shop: browse, filter and sort', () => {
  test('shop lists every product', { tag: '@smoke' }, async ({ shopPage }) => {
    await shopPage.goto();

    await expect(shopPage.heading).toHaveText('All products');
    await expect(shopPage.resultCount).toHaveText('12 items');
    await expect(shopPage.productCards).toHaveCount(12);
  });

  // Data-driven: one test per filter in catalog.json.
  for (const filter of catalog.filters) {
    test(`filter "${filter.heading}" shows only matching products`, async ({ shopPage }) => {
      await shopPage.goto(filter.query);

      await expect(shopPage.heading).toHaveText(filter.heading);
      await expect(shopPage.resultCount).toHaveText(filter.count);

      const cards = await shopPage.getCards();
      expect(cards.length).toBe(Number(filter.count.split(' ')[0]));
      for (const card of cards) {
        if (filter.category) expect(card.category, card.slug).toBe(filter.category);
        if (filter.style) expect(card.style, card.slug).toBe(filter.style);
      }
    });
  }

  test('clicking the filter buttons updates the list and the URL', async ({ shopPage, page }) => {
    await shopPage.goto();

    await shopPage.filterCategory('Midi skirts');
    await expect(shopPage.heading).toHaveText('Midi skirts');
    await expect(page).toHaveURL(/category=skirts/);

    await shopPage.filterStyle('Denim');
    await expect(shopPage.heading).toHaveText('Midi skirts: Denim');
    await expect(page).toHaveURL(/style=denim/);
    await expect(shopPage.resultCount).toHaveText('2 items');

    await shopPage.filterCategory('All');
    await expect(shopPage.resultCount).toHaveText('12 items');
  });

  test('sort by price: low to high', async ({ shopPage, page }) => {
    await shopPage.goto();
    await shopPage.sortBy('price-asc');
    await expect(page).toHaveURL(/sort=price-asc/);

    // The URL can update a moment before the cards re-order (seen on WebKit),
    // so poll until the list is sorted instead of reading it once.
    await expect
      .poll(async () => {
        const prices = (await shopPage.getCards()).map((card) => card.price);
        return prices.every((price, i) => i === 0 || prices[i - 1] <= price);
      })
      .toBe(true);
  });

  test('sort by price: high to low', async ({ shopPage, page }) => {
    await shopPage.goto();
    await shopPage.sortBy('price-desc');
    await expect(page).toHaveURL(/sort=price-desc/);

    await expect
      .poll(async () => {
        const prices = (await shopPage.getCards()).map((card) => card.price);
        return prices.every((price, i) => i === 0 || prices[i - 1] >= price);
      })
      .toBe(true);
  });
});
