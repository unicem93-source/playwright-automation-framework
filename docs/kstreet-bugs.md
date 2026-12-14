# K Street shop: bugs found by the test suite

App under test: https://k-street-shop.vercel.app (my own app).
Found by the Playwright suite in `tests/kstreet/`, run locally and in GitHub Actions (PR #10).
The app was **not** changed. Every bug was reviewed by the product owner (me) on 2026-12-15.

| # | Title | Severity | Browsers | Caught by | Status |
|---|---|---|---|---|---|
| 1 | Two skirts are listed above the ₹600 price limit | Medium | All | `pricing.spec.ts` | **Confirmed** |
| 2 | Two skirts go above the ₹650 limit when fully customized | Medium | All | `pricing.spec.ts` | **Confirmed** |
| 3 | `/customize` scrolls sideways on a 375 px phone | Medium | All 5 (CI) | `quality.spec.ts` | **Confirmed** |
| 4 | Unknown URLs return HTTP 200 (soft 404) | Low | All | `quality.spec.ts` (test removed) | Won't fix |
| 5 | Mobile menu button never sets `aria-expanded` | Low | Android, iPhone | `mobile.spec.ts` (test removed) | Won't fix |
| 6 | Banner says "over ₹999", cart treats ₹999 as free | Low | All | Exploratory (cart tests) | Won't fix |

Severity scale: **High** blocks buying. **Medium** breaks a business rule or a page layout. **Low** is SEO, accessibility or copy.

**Statuses**
- **Confirmed:** a real bug. Its test stays, marked with `test.fail()` ("expected to fail"), so CI is
  green while the bug is open. When the app is fixed, the test unexpectedly passes and turns red,
  and the mark is removed.
- **Won't fix:** the product owner decided the current behaviour is acceptable. The report stays here for the record, and the test that flagged it was removed.

---

## 1. Two skirts are listed above the ₹600 price limit

- **Status:** Confirmed
- **Severity:** Medium (breaks the agreed pricing rule)
- **Browser:** All (checked in Chromium; price comes from the server)
- **Rule:** every listed price must be ₹600 or less.

**Steps**
1. Open `/product/check-pleated-midi`.
2. Read the price.
3. Repeat for `/product/lace-trim-slip-midi`.

**Expected:** price ≤ ₹600
**Actual:** both show **₹629**:
- Check Pleated Midi Skirt
- Lace-Trim Slip Midi

The other 9 products are within the limit.

![Listed price 629](kstreet-bugs/pricing-listed-629.png)

---

## 2. Two skirts go above the ₹650 limit when fully customized

- **Status:** Confirmed
- **Severity:** Medium (breaks the agreed pricing rule)
- **Browser:** All (checked in Chromium)
- **Rule:** the most expensive customization must cost ₹650 or less.

**Steps**
1. Open `/customize/check-pleated-midi`.
2. Pick the most expensive option in every group: colour **Sage green (+₹20)** and print **Y2K sparkles (+₹50)**.
3. Read the price.
4. Repeat for `/customize/lace-trim-slip-midi`.

**Expected:** price ≤ ₹650
**Actual:** both show **₹699** (629 + 20 + 50).

This is caused by bug 1: the base price is already too high. The other 10 customizable items stay at ₹650 or less.

![Customized price 699](kstreet-bugs/pricing-customized-699.png)

---

## 3. `/customize` scrolls sideways on a 375 px phone

- **Status:** Confirmed
- **Severity:** Medium (the main feature page has horizontal scrolling on phones)
- **Browser:**
  - CI (Linux): all 5 projects (Chromium, Firefox, WebKit, Android, iPhone)
  - Windows: shows at 340 px wide (fonts are slightly narrower)

**Steps**
1. Set the screen to 375 × 812.
2. Open `/customize`.
3. Compare the page width with the screen width.

**Expected:** page width = 375 px (no sideways scroll)
**Actual:** page width = **383 px** (8 px too wide).

The "Design your own tee" card is too wide. These three parts stick out past the right edge (red outlines in the screenshot):
- the title
- the grey description text
- the **Start designing** button

The screenshot was taken at 340 px on Windows, where the same overflow is 348 px vs 340 px. Every other page fits.

![Customize page overflow](kstreet-bugs/customize-overflow.png)

---

## 4. Unknown URLs return HTTP 200 (soft 404)

- **Status:** Won't fix (product owner: the "Page not found" page is enough for this shop). Test removed.
- **Severity:** Low (SEO: search engines may index error pages; monitoring can't detect broken links)
- **Browser:** All (server response)

**Steps**
1. Open `/this-page-does-not-exist`.
2. Check the HTTP status of the response (DevTools → Network).

**Expected:** status **404** with the "Page not found" page
**Actual:** status **200** with the "Page not found" page.

![Soft 404](kstreet-bugs/soft-404.png)

---

## 5. Mobile menu button never sets `aria-expanded`

- **Status:** Won't fix (product owner decision). Test removed.
- **Severity:** Low (accessibility: screen reader users are not told the menu is open)
- **Browser:** Android (Pixel 7) and iPhone 14 viewports. The button only shows on mobile.

**Steps**
1. Open `/` on a phone-sized screen.
2. Tap the **Open menu** button.
3. Inspect the button.

**Expected:** `aria-expanded="true"` while the menu is open, `"false"` when it is closed (WCAG 4.1.2)
**Actual:**
- The button has `aria-haspopup="dialog"`.
- It has **no** `aria-expanded` attribute, open or closed.

![Menu aria-expanded](kstreet-bugs/menu-aria-expanded.png)

---

## 6. Banner says "over ₹999", but the cart treats ₹999 as free

- **Status:** Won't fix (product owner decision; no cart can total exactly ₹999 today)
- **Severity:** Low (copy mismatch)
- **Browser:** All

**Steps**
1. Read the top banner: "Free shipping on orders **over** ₹999".
2. Add one Everyday Oversized Tee (₹449) to the cart.
3. Read the shipping message in the cart.

**Expected:** the banner and the cart say the same thing.
**Actual:** the cart says "Add ₹550 more for free shipping." 449 + 550 = **₹999**, so the cart treats ₹999 itself as free, which is not "over ₹999".

Today no cart can total exactly ₹999 (every price ends in 9), so customers can't hit it yet. The copy should still match the code.

No screenshot (text mismatch).

---

## Checks that passed on every page

- No console errors.
- No failed network requests.
- No broken internal links.
- No axe WCAG 2.1 AA violations.
- No horizontal scroll at 375 px, except `/customize` (bug 3).
