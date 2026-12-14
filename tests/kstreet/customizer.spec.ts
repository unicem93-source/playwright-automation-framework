import { test, expect } from '../../fixtures/kstreet';
import data from '../../test-data/kstreet/customizer.json';

test.describe('Shop: T-shirt customizer', () => {
  test.beforeEach(async ({ customizerPage }) => {
    await customizerPage.goto(data.slug);
    await expect(customizerPage.price).toHaveText(`₹${data.basePrice}`);
  });

  // Each option must change BOTH the preview and the price correctly.
  for (const colour of data.colours) {
    test(`colour "${colour.label}" recolours the preview and costs +₹${colour.extra}`, async ({ customizerPage }) => {
      await customizerPage.chooseOption('colour', colour.label);

      await expect(customizerPage.garmentBody).toHaveAttribute('fill', colour.fill);
      await expect(customizerPage.preview).toHaveAttribute('aria-label', new RegExp(colour.label));
      expect(await customizerPage.getPrice()).toBe(data.basePrice + colour.extra);
    });
  }

  for (const sleeve of data.sleeves) {
    test(`sleeve "${sleeve.label}" changes the preview and costs +₹${sleeve.extra}`, async ({ customizerPage }) => {
      await customizerPage.chooseOption('sleeve', sleeve.label);

      await expect(customizerPage.preview.getByTestId(sleeve.previewTestId)).toBeVisible();
      await expect(customizerPage.preview).toHaveAttribute('aria-label', new RegExp(sleeve.label));
      expect(await customizerPage.getPrice()).toBe(data.basePrice + sleeve.extra);
    });
  }

  for (const design of data.designs) {
    test(`design "${design.label}" appears on the preview and costs +₹${design.extra}`, async ({ customizerPage }) => {
      await customizerPage.chooseOption('design', design.label);

      // Exactly one design layer, and it is the chosen one. ("None" is an
      // empty layer, so it is checked by its id, not by visibility.)
      const designLayer = customizerPage.preview.locator('[data-testid^="design-"]');
      await expect(designLayer).toHaveCount(1);
      await expect(designLayer).toHaveAttribute('data-testid', design.previewTestId);
      expect(await customizerPage.getPrice()).toBe(data.basePrice + design.extra);
    });
  }

  test('custom text shows on the preview, counts characters and costs +₹30', async ({ customizerPage }) => {
    await customizerPage.setText('HELLO');

    await expect(customizerPage.preview.getByTestId('preview-text')).toHaveText('HELLO');
    await expect(customizerPage.textCounter).toHaveText(`5/${data.textMaxLength}`);
    expect(await customizerPage.getPrice()).toBe(data.basePrice + data.textExtra);
  });

  test(`custom text is limited to ${data.textMaxLength} characters`, async ({ customizerPage }) => {
    await customizerPage.setText('ABCDEFGHIJKLMNOPQRSTUVWXYZ'); // 26 characters

    await expect(customizerPage.textInput).toHaveValue('ABCDEFGHIJKLMNOPQRST');
    await expect(customizerPage.textCounter).toHaveText(`${data.textMaxLength}/${data.textMaxLength}`);
  });

  test('combined options add up and the breakdown lists every extra', { tag: '@smoke' }, async ({ customizerPage }) => {
    const { combo } = data;
    await customizerPage.chooseOption('colour', combo.colour);
    await customizerPage.chooseOption('sleeve', combo.sleeve);
    await customizerPage.chooseOption('design', combo.design);
    await customizerPage.setText(combo.text);

    expect(await customizerPage.getPrice()).toBe(combo.expectedPrice);
    for (const part of [combo.colour, combo.sleeve, combo.design, 'Custom text']) {
      await expect(customizerPage.priceBreakdown).toContainText(part);
    }
  });

  test('customized tee goes into the cart with its options and price', async ({ customizerPage, cartPage }) => {
    const { combo } = data;
    await customizerPage.chooseOption('colour', combo.colour);
    await customizerPage.chooseOption('design', combo.design);
    await customizerPage.addToCart('L');
    await expect(customizerPage.addStatus).toContainText('Added your customized Design Your Own Tee (size L)');

    await cartPage.goto();
    const line = cartPage.line('Design Your Own Tee');
    await expect(line).toContainText('Size L');
    await expect(line).toContainText(combo.colour);
    await expect(line).toContainText(combo.design);
    // White base ₹449 + Coral ₹20 + Butterfly ₹50
    await expect(cartPage.lineTotal('Design Your Own Tee')).toHaveText('₹519');
  });
});
