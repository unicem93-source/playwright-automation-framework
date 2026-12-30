# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: kstreet/pricing.spec.ts >> Shop: pricing rule >> lace-trim-slip-midi fully customized costs ₹650 or less
- Location: tests/kstreet/pricing.spec.ts:33:5

# Error details

```
Error: most expensive customization of lace-trim-slip-midi

expect(received).toBeLessThanOrEqual(expected)

Expected: <= 650
Received:    699
```

# Page snapshot

```yaml
- generic [ref=e2]:
  - link "Skip to content" [ref=e3] [cursor=pointer]:
    - /url: "#main"
  - paragraph [ref=e4]: "Free shipping on orders over ₹999 · Demo shop: no real payments"
  - banner [ref=e5]:
    - generic [ref=e6]:
      - link "StyleFit" [ref=e7] [cursor=pointer]:
        - /url: /
      - navigation "Main" [ref=e15]:
        - list [ref=e16]:
          - listitem [ref=e17]:
            - link "Home" [ref=e18] [cursor=pointer]:
              - /url: /
          - listitem [ref=e19]:
            - link "Shop all" [ref=e20] [cursor=pointer]:
              - /url: /shop
          - listitem [ref=e21]:
            - button "T-shirts" [ref=e22] [cursor=pointer]
          - listitem [ref=e25]:
            - button "Midi skirts" [ref=e26] [cursor=pointer]
          - listitem [ref=e29]:
            - link "Customize" [ref=e30] [cursor=pointer]:
              - /url: /customize
      - generic [ref=e31]:
        - search [ref=e33]:
          - generic [ref=e34]: Search products
          - searchbox "Search products" [ref=e35]
          - button "Search" [ref=e36] [cursor=pointer]
        - link "Log in" [ref=e40] [cursor=pointer]:
          - /url: /account/login
        - link "Cart, 0 items" [ref=e45] [cursor=pointer]:
          - /url: /cart
          - generic [ref=e49]: "0"
  - main [ref=e50]:
    - 'heading "Customize: Lace-Trim Slip Midi" [level=1] [ref=e51]'
    - paragraph [ref=e52]:
      - text: Change the colour and print, then style the hem and waist (style options are free).
      - link "Back to product" [ref=e53] [cursor=pointer]:
        - /url: /product/lace-trim-slip-midi
      - text: ·
      - link "Customize something else" [ref=e54] [cursor=pointer]:
        - /url: /customize
    - generic [ref=e55]:
      - 'img "Preview: Lace-Trim Slip Midi: Sage green · Y2K sparkles print" [ref=e57]'
      - generic [ref=e409]:
        - group "Colour" [ref=e410]:
          - generic [ref=e412]:
            - generic [ref=e413] [cursor=pointer]:
              - radio "Original (Dusty pink) Included" [ref=e414]
              - generic [ref=e416]: Original (Dusty pink)
              - generic [ref=e417]: Included
            - generic [ref=e418] [cursor=pointer]:
              - radio "White Included" [ref=e419]
              - generic [ref=e421]: White
              - generic [ref=e422]: Included
            - generic [ref=e423] [cursor=pointer]:
              - radio "Black Included" [ref=e424]
              - generic [ref=e426]: Black
              - generic [ref=e427]: Included
            - generic [ref=e428] [cursor=pointer]:
              - radio "Heather grey Included" [ref=e429]
              - generic [ref=e431]: Heather grey
              - generic [ref=e432]: Included
            - generic [ref=e433] [cursor=pointer]:
              - radio "Navy Included" [ref=e434]
              - generic [ref=e436]: Navy
              - generic [ref=e437]: Included
            - generic [ref=e438] [cursor=pointer]:
              - radio "Sage green +₹20" [checked] [ref=e439]
              - generic [ref=e441]: Sage green
              - generic [ref=e442]: +₹20
            - generic [ref=e443] [cursor=pointer]:
              - radio "Coral +₹20" [ref=e444]
              - generic [ref=e446]: Coral
              - generic [ref=e447]: +₹20
        - group "Print pattern" [ref=e448]:
          - generic [ref=e450]:
            - generic [ref=e451] [cursor=pointer]:
              - radio "None Included" [ref=e452]
              - generic [ref=e457]: None
              - generic [ref=e458]: Included
            - generic [ref=e459] [cursor=pointer]:
              - radio "Ribbon bow +₹30" [ref=e460]
              - generic [ref=e468]: Ribbon bow
              - generic [ref=e469]: +₹30
            - generic [ref=e470] [cursor=pointer]:
              - radio "Checkerboard +₹30" [ref=e471]
              - generic [ref=e489]: Checkerboard
              - generic [ref=e490]: +₹30
            - generic [ref=e491] [cursor=pointer]:
              - radio "Cherries +₹30" [ref=e492]
              - generic [ref=e501]: Cherries
              - generic [ref=e502]: +₹30
            - generic [ref=e503] [cursor=pointer]:
              - radio "Y2K sparkles +₹50" [checked] [ref=e504]
              - generic [ref=e513]: Y2K sparkles
              - generic [ref=e514]: +₹50
            - generic [ref=e515] [cursor=pointer]:
              - radio "Varsity 07 +₹50" [ref=e516]
              - img [aria-hidden] [ref=e517]:
                - generic [ref=e518]: "07"
              - generic [ref=e523]: Varsity 07
              - generic [ref=e524]: +₹50
            - generic [ref=e525] [cursor=pointer]:
              - radio "Butterfly +₹50" [ref=e526]
              - generic [ref=e535]: Butterfly
              - generic [ref=e536]: +₹50
        - group "Print layout" [ref=e537]:
          - generic [ref=e539]:
            - generic [ref=e540] [cursor=pointer]:
              - radio "All-over small Included" [checked] [ref=e541]
              - generic [ref=e542]: All-over small
              - generic [ref=e543]: Included
            - generic [ref=e544] [cursor=pointer]:
              - radio "All-over large Included" [ref=e545]
              - generic [ref=e546]: All-over large
              - generic [ref=e547]: Included
            - generic [ref=e548] [cursor=pointer]:
              - radio "Border print Included" [ref=e549]
              - generic [ref=e550]: Border print
              - generic [ref=e551]: Included
        - group "Hem detail" [ref=e552]:
          - generic [ref=e554]:
            - generic [ref=e555] [cursor=pointer]:
              - radio "Plain Included" [checked] [ref=e556]
              - generic [ref=e557]: Plain
              - generic [ref=e558]: Included
            - generic [ref=e559] [cursor=pointer]:
              - radio "Lace trim Included" [ref=e560]
              - generic [ref=e561]: Lace trim
              - generic [ref=e562]: Included
            - generic [ref=e563] [cursor=pointer]:
              - radio "Ruffle hem Included" [ref=e564]
              - generic [ref=e565]: Ruffle hem
              - generic [ref=e566]: Included
            - generic [ref=e567] [cursor=pointer]:
              - radio "Contrast band Included" [ref=e568]
              - generic [ref=e569]: Contrast band
              - generic [ref=e570]: Included
        - group "Waist detail" [ref=e571]:
          - generic [ref=e573]:
            - generic [ref=e574] [cursor=pointer]:
              - radio "Plain Included" [checked] [active] [ref=e575]
              - generic [ref=e576]: Plain
              - generic [ref=e577]: Included
            - generic [ref=e578] [cursor=pointer]:
              - radio "Ribbon bow Included" [ref=e579]
              - generic [ref=e580]: Ribbon bow
              - generic [ref=e581]: Included
            - generic [ref=e582] [cursor=pointer]:
              - radio "Belt & buckle Included" [ref=e583]
              - generic [ref=e584]: Belt & buckle
              - generic [ref=e585]: Included
            - generic [ref=e586] [cursor=pointer]:
              - radio "Contrast waistband Included" [ref=e587]
              - generic [ref=e588]: Contrast waistband
              - generic [ref=e589]: Included
        - group "Size" [ref=e590]:
          - generic [ref=e592]:
            - generic [ref=e593] [cursor=pointer]:
              - radio "XS" [ref=e594]
              - generic [ref=e595]: XS
            - generic [ref=e596] [cursor=pointer]:
              - radio "S" [ref=e597]
              - generic [ref=e598]: S
            - generic [ref=e599] [cursor=pointer]:
              - radio "M" [ref=e600]
              - generic [ref=e601]: M
            - generic [ref=e602] [cursor=pointer]:
              - radio "L" [ref=e603]
              - generic [ref=e604]: L
            - generic [ref=e605] [cursor=pointer]:
              - radio "XL" [ref=e606]
              - generic [ref=e607]: XL
        - generic [ref=e608]:
          - generic [ref=e609]:
            - generic [ref=e610]:
              - term [ref=e611]: Lace-Trim Slip Midi
              - definition [ref=e612]: ₹629
            - generic [ref=e613]:
              - term [ref=e614]: "Colour: Sage green"
              - definition [ref=e615]: ₹20
            - generic [ref=e616]:
              - term [ref=e617]: "Print: Y2K sparkles"
              - definition [ref=e618]: ₹50
            - generic [ref=e619]:
              - term [ref=e620]: "Hem: Plain"
              - definition [ref=e621]: ₹0
            - generic [ref=e622]:
              - term [ref=e623]: "Waist: Plain"
              - definition [ref=e624]: ₹0
          - paragraph [ref=e625]:
            - generic [ref=e626]: Total
            - strong [ref=e627]: ₹699
          - button "Add to cart" [ref=e628] [cursor=pointer]
          - status [ref=e629]
  - contentinfo [ref=e630]:
    - generic [ref=e631]:
      - generic [ref=e632]:
        - link "StyleFit" [ref=e633] [cursor=pointer]:
          - /url: /
        - paragraph [ref=e641]: K-street inspired tees and knee-length midi skirts, made yours.
      - 'navigation "Footer: shop" [ref=e642]':
        - heading "Shop" [level=2] [ref=e643]
        - list [ref=e644]:
          - listitem [ref=e645]:
            - link "T-shirts" [ref=e646] [cursor=pointer]:
              - /url: /shop?category=tshirts
          - listitem [ref=e647]:
            - link "Midi skirts" [ref=e648] [cursor=pointer]:
              - /url: /shop?category=skirts
          - listitem [ref=e649]:
            - link "Customize studio" [ref=e650] [cursor=pointer]:
              - /url: /customize
      - 'navigation "Footer: account" [ref=e651]':
        - heading "Account" [level=2] [ref=e652]
        - list [ref=e653]:
          - listitem [ref=e654]:
            - link "My profile" [ref=e655] [cursor=pointer]:
              - /url: /account
          - listitem [ref=e656]:
            - link "Cart" [ref=e657] [cursor=pointer]:
              - /url: /cart
    - paragraph [ref=e659]: "StyleFit is a fictional portfolio shop. Demo only: no real payments; accounts are stored only in your browser."
```

# Test source

```ts
  1  | import { test, expect } from '../../fixtures/kstreet';
  2  | import { rupees } from '../../pages/kstreet/money';
  3  | import catalog from '../../test-data/kstreet/catalog.json';
  4  | import rules from '../../test-data/kstreet/pricing-rules.json';
  5  | 
  6  | /**
  7  |  * Business rule (pricing-rules.json): listed price <= ₹600, and even the most
  8  |  * expensive customization <= ₹650. The rule does not depend on the browser,
  9  |  * so it runs once, in kstreet-chromium.
  10 |  */
  11 | 
  12 | // Known bugs 1 and 2 (docs/kstreet-bugs.md): these products break the rule.
  13 | // test.fail() keeps CI green while the bug is open. When the price is fixed,
  14 | // the test "unexpectedly passes" and turns red: then remove the slug here.
  15 | const OVERPRICED = ['check-pleated-midi', 'lace-trim-slip-midi'];
  16 | 
  17 | test.describe('Shop: pricing rule', () => {
  18 |   test.beforeEach(({}, testInfo) => {
  19 |     test.skip(testInfo.project.name !== 'kstreet-chromium', 'Business rule: browser-independent');
  20 |   });
  21 | 
  22 |   for (const product of catalog.products) {
  23 |     test(`${product.name} is listed at ₹${rules.maxListedPrice} or less`, async ({ productPage }) => {
  24 |       test.fail(OVERPRICED.includes(product.slug), 'Known bug 1: listed above the price limit (docs/kstreet-bugs.md)');
  25 |       await productPage.goto(product.slug);
  26 | 
  27 |       const listed = rupees(await productPage.price.textContent());
  28 |       expect(listed, `listed price of ${product.slug}`).toBeLessThanOrEqual(rules.maxListedPrice);
  29 |     });
  30 |   }
  31 | 
  32 |   for (const slug of catalog.customizable) {
  33 |     test(`${slug} fully customized costs ₹${rules.maxCustomizedPrice} or less`, async ({ customizerPage }) => {
  34 |       test.fail(OVERPRICED.includes(slug), 'Known bug 2: fully customized price above the limit (docs/kstreet-bugs.md)');
  35 |       await customizerPage.goto(slug);
  36 |       await customizerPage.chooseMostExpensiveOptions();
  37 | 
  38 |       const maxPrice = await customizerPage.getPrice();
> 39 |       expect(maxPrice, `most expensive customization of ${slug}`).toBeLessThanOrEqual(rules.maxCustomizedPrice);
     |                                                                   ^ Error: most expensive customization of lace-trim-slip-midi
  40 |     });
  41 |   }
  42 | });
  43 | 
```