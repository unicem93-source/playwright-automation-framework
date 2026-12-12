import { type Page, type Locator } from '@playwright/test';

/**
 * Page Object for the SauceDemo login page (https://www.saucedemo.com/).
 *
 * A page object only FINDS elements and DOES actions.
 * Assertions (expect) live in the tests, not here.
 */
export class LoginPage {
  readonly page: Page;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    // getByTestId reads the data-test attribute (set in playwright.config.ts)
    this.usernameInput = page.getByTestId('username');
    this.passwordInput = page.getByTestId('password');
    this.loginButton = page.getByTestId('login-button');
    this.errorMessage = page.getByTestId('error');
  }

  async goto() {
    // '/' is added to baseURL -> https://www.saucedemo.com/
    await this.page.goto('/');
  }

  async login(username: string, password: string) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }
}
