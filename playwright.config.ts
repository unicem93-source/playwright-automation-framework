import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright configuration.
 * Docs: https://playwright.dev/docs/test-configuration
 *
 * process.env.CI is set to "true" automatically by GitHub Actions,
 * so the same file behaves differently on CI and on a local machine.
 */
const isCI = !!process.env.CI;

const UI_BASE_URL = 'https://www.saucedemo.com';
const API_BASE_URL = 'https://restful-booker.herokuapp.com';

/* K Street shop: my own web app. Override with KSTREET_URL to test another
   deploy (preview, staging, localhost) without changing any code. */
const KSTREET_BASE_URL = process.env.KSTREET_URL || 'https://k-street-shop.vercel.app';

/* Projects that run on a local laptop. Everything else runs only on CI. */
const LOCAL_PROJECTS = ['chromium', 'api', 'kstreet-chromium', 'kstreet-android'];

export default defineConfig({
  testDir: './tests',

  /* Run tests inside a file in parallel, not only files in parallel. */
  fullyParallel: true,

  /* Fail the CI build if someone leaves test.only in the code. */
  forbidOnly: isCI,

  /* Retry flaky tests on CI only; locally we want to see failures immediately. */
  retries: isCI ? 2 : 0,

  /* 2 parallel workers: light enough for an 8 GB laptop and a GitHub runner. */
  workers: 2,

  /* Fail a single test after 30 s; fail an assertion (expect) after 5 s. */
  timeout: 30_000,
  expect: { timeout: 5_000 },

  /* "list" prints progress in the terminal, "html" builds the report.
     On CI: "github" shows failures inline in the PR, and "blob" saves raw
     results that the workflow merges into ONE html report for all browsers. */
  reporter: isCI
    ? [['list'], ['github'], ['blob']]
    : [['list'], ['html', { open: 'on-failure' }]],

  /* Settings shared by every project below. */
  use: {
    /* getByTestId('login-button') will look for data-test="login-button". */
    testIdAttribute: 'data-test',

    /* Evidence for debugging failures. */
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    /* ---------- UI tests (SauceDemo) ---------- */
    {
      name: 'chromium',
      testDir: './tests/ui',
      use: { ...devices['Desktop Chrome'], baseURL: UI_BASE_URL },
    },
    {
      name: 'firefox',
      testDir: './tests/ui',
      use: { ...devices['Desktop Firefox'], baseURL: UI_BASE_URL },
    },
    {
      name: 'webkit',
      testDir: './tests/ui',
      use: { ...devices['Desktop Safari'], baseURL: UI_BASE_URL },
    },
    {
      name: 'mobile-chrome',
      testDir: './tests/ui',
      use: { ...devices['Pixel 7'], baseURL: UI_BASE_URL },
    },

    /* ---------- API tests (Restful Booker) ---------- */
    /* No browser is needed, so API tests run once, not once per browser. */
    {
      name: 'api',
      testDir: './tests/api',
      use: {
        baseURL: API_BASE_URL,
        extraHTTPHeaders: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
      },
    },

    /* ---------- K Street shop (my own app) ---------- */
    /* Kept separate from SauceDemo: own folder, own baseURL, own projects.
       The shop uses data-testid (SauceDemo uses data-test), so override it. */
    {
      name: 'kstreet-chromium',
      testDir: './tests/kstreet',
      use: { ...devices['Desktop Chrome'], baseURL: KSTREET_BASE_URL, testIdAttribute: 'data-testid' },
    },
    {
      name: 'kstreet-firefox',
      testDir: './tests/kstreet',
      use: { ...devices['Desktop Firefox'], baseURL: KSTREET_BASE_URL, testIdAttribute: 'data-testid' },
    },
    {
      name: 'kstreet-webkit',
      testDir: './tests/kstreet',
      use: { ...devices['Desktop Safari'], baseURL: KSTREET_BASE_URL, testIdAttribute: 'data-testid' },
    },
    {
      name: 'kstreet-android',
      testDir: './tests/kstreet',
      use: { ...devices['Pixel 7'], baseURL: KSTREET_BASE_URL, testIdAttribute: 'data-testid' },
    },
    {
      name: 'kstreet-iphone',
      testDir: './tests/kstreet',
      use: { ...devices['iPhone 14'], baseURL: KSTREET_BASE_URL, testIdAttribute: 'data-testid' },
    },
  ].filter((project) =>
    /* Locally (weak laptop) run only the Chromium-based projects + api.
       On CI run everything. */
    isCI ? true : LOCAL_PROJECTS.includes(project.name),
  ),
});
