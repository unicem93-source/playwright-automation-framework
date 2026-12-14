import { test, expect } from '../../fixtures/kstreet';

/** Phone-only checks: they run in kstreet-android and kstreet-iphone. */
test.describe('Shop: mobile layout', () => {
  test.beforeEach(({ isMobile }) => {
    test.skip(!isMobile, 'Mobile layout checks run only on phone projects');
  });

  test('menu opens and navigates to the shop', async ({ shopHeader, page }) => {
    await page.goto('/');
    await expect(shopHeader.openMenuButton).toBeVisible();

    await shopHeader.openMenu();
    await expect(shopHeader.menuDrawer).toBeVisible();
    await shopHeader.menuDrawer.getByRole('link', { name: 'Shop all' }).click();

    await expect(page).toHaveURL(/\/shop$/);
    await expect(shopHeader.menuDrawer).toBeHidden();
  });

  test('menu button tells screen readers whether it is open', async ({ shopHeader, page }) => {
    await page.goto('/');

    await shopHeader.openMenu();

    // A disclosure button should expose its state with aria-expanded.
    await expect(shopHeader.openMenuButton).toHaveAttribute('aria-expanded', 'true');
  });

  test('a customer can add to the cart on a phone', { tag: '@smoke' }, async ({ productPage, shopHeader }) => {
    await productPage.goto('cropped-rib-tee');
    await productPage.addToCart('S');

    await expect(shopHeader.cartCount).toHaveText('1');
  });

  test('product grid fits the screen width', async ({ shopPage, page }) => {
    await shopPage.goto();

    const card = await shopPage.productCards.first().boundingBox();
    const viewport = page.viewportSize()!;
    expect(card!.x).toBeGreaterThanOrEqual(0);
    expect(card!.x + card!.width).toBeLessThanOrEqual(viewport.width);
  });
});
