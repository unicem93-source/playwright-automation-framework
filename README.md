# Playwright + TypeScript Test Automation Framework

[![Playwright Tests](https://github.com/unicem93-source/playwright-automation-framework/actions/workflows/playwright.yml/badge.svg)](https://github.com/unicem93-source/playwright-automation-framework/actions/workflows/playwright.yml)
[![Test run history](https://img.shields.io/badge/test%20run%20history-live-2ea44f)](https://unicem93-source.github.io/playwright-automation-framework/)

An end-to-end and API test automation framework built with **Playwright** and **TypeScript**.
It tests **three targets**:

1. **[SauceDemo](https://www.saucedemo.com)**: a demo e-commerce site, tested through the UI.
2. **[Restful Booker](https://restful-booker.herokuapp.com)**: a hotel booking REST API, tested directly.
3. **[K Street shop](https://k-street-shop.vercel.app)**: my own live clothing shop with a T-shirt
   customizer, tested through the UI plus quality checks (console errors, network, links, layout,
   accessibility).

It runs on every push and pull request in **GitHub Actions** across desktop and mobile browsers.
The shop suite also runs every night.

**📊 Test run history:** https://unicem93-source.github.io/playwright-automation-framework/

Every CI run (pushes, pull requests and the nightly run) is listed there with its totals (tests,
passed, failed, flaky, skipped) and a link to its full Playwright report. Highlights include the
[seeded-bug run](#do-the-tests-actually-catch-bugs-seeded-bug-demo), the run where flaky tests were
found, and the all-green run after bug triage.

---

## Tech stack

| Area | Tool |
|---|---|
| Test runner & browser automation | [Playwright Test](https://playwright.dev) |
| Language | TypeScript (strict mode, type-checked in CI) |
| UI design pattern | Page Object Model + component objects |
| Test setup | Playwright custom fixtures |
| API testing | Playwright `request` fixture (`APIRequestContext`) |
| Test data | JSON files (data-driven tests) |
| Accessibility | [`@axe-core/playwright`](https://github.com/dequelabs/axe-core-npm) (WCAG 2.1 AA) |
| CI/CD | GitHub Actions (parallel matrix per browser) |
| Reporting | Playwright HTML + JSON reports; test run history on GitHub Pages |

## What is tested

**UI – SauceDemo** (20 tests × 4 browser projects)

| Area | Scenarios |
|---|---|
| Login | valid login `@smoke`, 4 data-driven negative cases (empty fields, wrong password, locked-out user), logout, protected page without login |
| Products | 6 products shown `@smoke`, sort by name Z–A, price low→high and high→low, cart badge on add/remove |
| Cart | added products listed, remove product, continue shopping |
| Checkout | full purchase end-to-end `@smoke`, total = item prices + tax, 3 data-driven required-field errors |

**API – Restful Booker** (12 tests)

| Area | Scenarios |
|---|---|
| Health & auth | ping `@smoke`, token with valid credentials `@smoke`, no token with invalid credentials |
| Bookings (CRUD) | create `@smoke`, get by id, list, full update (PUT), partial update (PATCH), delete, 403 without token (update and delete), 404 for unknown id |

**Browsers:** Chromium, Firefox, WebKit (Safari engine) and a mobile viewport (Pixel 7).

**UI – K Street shop** (137 tests per project × 5 projects; some run only where they make sense)

| Area | Scenarios |
|---|---|
| Browse | all 12 products `@smoke`, 9 data-driven category/style filters, filter buttons update the URL, sort by price ↑ and ↓ |
| Product | name and price of every product, size is required, add to cart with a size `@smoke` |
| Customizer | every colour, sleeve and print changes the preview **and** the price, custom text and 20-character limit, full combo price `@smoke`, customized tee in the cart |
| Cart | quantity +/− (limits 1–10), remove, ₹999 free-shipping boundary (₹998 pays, ₹1028 is free), total = subtotal + shipping, cart survives a reload `@smoke` |
| Checkout | required-field errors, invalid email/PIN, demo order confirmation `@smoke`, empty cart |
| Deep links | 12 pages load directly and after a refresh, unknown URL shows "Page not found" |
| Mobile | menu opens and navigates, add to cart on a phone `@smoke`, grid fits the screen |
| Pricing rule | listed price ≤ ₹600, most expensive customization ≤ ₹650 |
| Quality (every page) | no console errors, no failed requests, no broken links, no sideways scroll at 375 px, axe WCAG 2.1 AA |

**Shop projects:** Chromium, Firefox, WebKit, Android (Pixel 7) and iPhone 14.
The address comes from `KSTREET_URL` (default: the live site), so the same tests can run against
a preview or local build.

**Bugs found:** 6 reported, written up with steps, expected vs actual and screenshots in
[docs/kstreet-bugs.md](docs/kstreet-bugs.md). After triage by the product owner, **3 are
confirmed** (pricing rule ×2, sideways scroll on phones) and 3 were closed as "won't fix". The
tests for the confirmed bugs are marked with `test.fail()`: CI stays green while the bug is open,
and the test turns red as soon as the bug is fixed, as a reminder to remove the mark. No load or performance tests are run against the live site.

## Do the tests actually catch bugs? (seeded-bug demo)

A green test suite only has value if it turns red when the app breaks. To prove that, the
[`demo/seeded-bug`](https://github.com/unicem93-source/playwright-automation-framework/tree/demo/seeded-bug)
branch introduces a known bug and shows the suite catching it.

**The seeded bug.** SauceDemo ships a `problem_user` that its creators deliberately built with
real defects. The demo branch changes **one line of test data** and **no test code**:

```diff
  "standardUser": {
-   "username": "standard_user",
+   "username": "problem_user",
```

**The result** ([failing CI run](https://github.com/unicem93-source/playwright-automation-framework/actions/runs/49044715938)):
the same **8 of 20 UI tests fail in every browser** (Chromium, Firefox, WebKit, mobile), failing
on every retry, so they are real, repeatable failures, not flakiness. The API tests, which don't use
SauceDemo, stay green.

| Defect in `problem_user`'s shop | Caught by | Failure message |
|---|---|---|
| Sorting has no effect | all 3 sorting tests | expected order ≠ order on the page |
| "Remove" doesn't remove the product | cart badge test | expected badge `"1"`, received `"2"` |
| Last Name field doesn't keep its value | purchase, order total and 2 required-field tests | stuck on "Your Information" with `Last Name is required` |

**What this proves**

- **The tests check behaviour, not just that pages load.** Login still works for `problem_user`,
  and the login tests correctly stay green. Only the tests for the broken features fail.
- **Failures point to the cause.** Each assertion compares an expected and an actual value
  (badge `1` vs `2`, sorted vs unsorted list), so the report explains *what* is wrong.
- **One test can't catch everything.** "Error when last name missing" *passes* with the bug, by
  coincidence, because the broken form always shows that message. Other tests catch the defect,
  which is why each feature is checked from more than one angle.
- **It also found a weak spot in the suite.** "Order total" timed out after 30 s instead of failing
  fast, because it read the price before confirming it had reached the overview page.
  Fixed in #8: the test now asserts the page title first, so it fails in 5 s with a clear message.

**Reproduce it yourself** (CI logs expire after 90 days):

```bash
git checkout demo/seeded-bug
npx playwright test --project=chromium   # expect: 8 failed, 12 passed
git checkout main
```

## Project structure

```
├── .github/workflows/playwright.yml  # CI pipeline
├── api/
│   ├── BookingApi.ts                 # API client (the "page object" for the API)
│   └── types.ts                      # TypeScript types for API data
├── docs/kstreet-bugs.md              # bugs the shop suite found (+ screenshots)
├── fixtures/
│   ├── test.ts                       # custom fixtures: page objects, logged-in state, API client
│   └── kstreet.ts                    # shop fixtures: page objects, seedCart
├── pages/
│   ├── kstreet/                      # K Street shop page objects (+ ShopHeader component)
│   ├── components/Header.ts          # header shared by all logged-in pages
│   ├── LoginPage.ts
│   ├── InventoryPage.ts
│   ├── CartPage.ts
│   └── CheckoutPage.ts
├── test-data/                        # JSON test data
│   ├── kstreet/                      # catalog, customizer, cart, checkout, pages, pricing rules
│   ├── users.json
│   ├── checkout.json
│   └── bookings.json
├── tests/
│   ├── ui/                           # UI specs (run in every browser project)
│   ├── api/                          # API specs (run once, no browser)
│   └── kstreet/                      # shop specs (5 shop projects)
├── scripts/publish-report.mjs        # adds a CI run to the test run history page
├── playwright.config.ts
└── tsconfig.json
```

## Design decisions

- **Page Object Model.** Locators and actions live in page classes; tests only describe behaviour and
  assertions. When the UI changes, one file is updated instead of many tests. Page objects never
  contain `expect` – assertions belong to tests.
- **Component object for the header.** The cart link, badge and menu appear on every logged-in page, so
  they are defined once in `Header` and reused by each page object (composition over inheritance).
- **Stable locators with `data-test`.** `testIdAttribute` is set to `data-test`, so `getByTestId()`
  uses attributes made for testing instead of CSS classes or text that change with design updates.
- **Custom fixtures instead of `beforeEach` boilerplate.** Tests ask for what they need
  (`{ loginPage, cartPage }`), and the `loggedInPage` fixture logs in before the test starts.
  Every test gets fresh objects, so tests stay independent and can run in parallel.
- **Data-driven tests.** Negative scenarios are rows in JSON files. Adding a case means adding data,
  not code.
- **Separate API project.** API tests don't need a browser, so they run once in their own project
  with their own `baseURL` and JSON headers – not once per browser.
- **Independent API tests.** Each test creates its own booking in `beforeEach`, so tests can run in
  any order and in parallel on a shared public API.
- **Assert real behaviour, document quirks.** Restful Booker returns `200` for bad credentials and
  `201` for delete. The tests assert what the API actually does and comment on it, the way a tester
  would report a finding.
- **One framework, three targets.** Each target has its own projects, `baseURL` and `testDir`.
  The shop uses `data-testid`, so its projects override `testIdAttribute`. The patterns
  (page objects, fixtures, JSON data) stay the same.
- **Set up state directly, test it through the UI.** Checkout tests put a cart into
  `localStorage` with `page.addInitScript` before the app loads, instead of clicking through the
  shop each time. The cart itself is still tested through the UI.
- **Quality checks on every page.** One data-driven spec visits every page and listens for console
  errors, failed requests and HTTP errors, checks sideways scrolling at 375 px and runs axe.
- **Different settings for local and CI.** Locally only Chromium, API and the shop's Chromium +
  Android projects run, with 2 workers (light on a laptop). On CI every project runs, with 2 retries and traces, screenshots and videos for failures.
- **Fast, parallel CI.** A type check runs first and fails in seconds on broken code. Then each
  browser runs as its own parallel job that installs only its browser. The results are merged into
  one HTML report.
- **A report history, not just the latest report.** Every run's report is kept in its own folder on
  the `gh-pages` branch, and a table page shows the totals of each run. A small Node script
  (no extra packages) reads Playwright's JSON report, keeps the newest 20 runs plus pinned
  highlights, and rebuilds the page. CI commits there as `github-actions[bot]`, never on `main`.

## Getting started

**Prerequisites:** Node.js 20+ and Git.

```bash
git clone https://github.com/unicem93-source/playwright-automation-framework.git
cd playwright-automation-framework
npm ci
npx playwright install chromium
```

## Running tests

| Command | What it does |
|---|---|
| `npm test` | All tests (locally: Chromium, API, shop Chromium + Android) |
| `npm run test:smoke` | Only tests tagged `@smoke` |
| `npm run test:api` | Only API tests |
| `npm run test:kstreet` | Only K Street shop tests (Chromium + Android) |
| `npm run test:ui-tests` | Only UI tests in Chromium |
| `npm run test:headed` | UI tests with a visible browser |
| `npm run test:debug` | Step through tests with the Playwright Inspector |
| `npm run ui` | Playwright UI mode (watch, time-travel debugging) |
| `npm run report` | Open the last HTML report |
| `npm run typecheck` | TypeScript type check |

Run every browser locally (like CI): install the browsers with `npx playwright install`, then
run with `CI=true npx playwright test` (in PowerShell: `$env:CI='true'; npx playwright test`).

### Sauce Demo login tests (3 cases)

These tests check that `standard_user` can log in, and that `locked_out_user` and a wrong password are refused with the right error message. The code is in [tests/ui/login.spec.ts](tests/ui/login.spec.ts) and the users and expected messages are in [test-data/users.json](test-data/users.json).

After the "Getting started" steps above, run:

```bash
npx playwright test tests/ui/login.spec.ts --project=chromium --grep "standard user can log in|wrong password|locked out user"
```

Expected result: `3 passed`.

| Test | User | What it checks |
|---|---|---|
| standard user can log in | standard_user / secret_sauce | Lands on the Products page |
| shows an error for wrong password | standard_user / wrong_password | Message: "Epic sadface: Username and password do not match any user in this service" |
| shows an error for locked out user | locked_out_user / secret_sauce | Message: "Epic sadface: Sorry, this user has been locked out." |

## CI pipeline

```
push / pull request / nightly (02:00 IST)
        │
   Type check ──► Tests      (chromium | firefox | webkit | mobile-chrome | api)      ← parallel jobs
              └─► Shop tests (kstreet-chromium | -firefox | -webkit | -android | -iphone)
                                   │
                 Merge into one HTML report + JSON totals
                                   │
                 Publish to test run history (gh-pages branch ──► GitHub Pages)
```

The nightly run catches changes on the live shop even on days with no code change. The shop URL
can be changed for a manual run (**Actions → Run workflow → kstreet_url**).

Each run's page in **Actions** links to its report in the history. The HTML report is also
attached to every run under **Actions → run → Artifacts** (kept for 30 days).

## Roadmap

- [ ] Load tests with k6
- [ ] Lighthouse performance and accessibility checks
- [ ] AI-generated summary of test results
