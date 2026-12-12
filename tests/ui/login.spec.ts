import { test, expect } from '../../fixtures/test';
import users from '../../test-data/users.json';

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('standard user can log in', { tag: '@smoke' }, async ({ loginPage, inventoryPage, page }) => {
    await loginPage.login(users.standardUser.username, users.standardUser.password);

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(inventoryPage.title).toHaveText('Products');
  });

  // Data-driven: one test is generated for every row in users.json -> invalidLogins.
  // Adding a new negative case means adding JSON, not writing a new test.
  for (const data of users.invalidLogins) {
    test(`shows an error for ${data.case}`, async ({ loginPage, page }) => {
      await loginPage.login(data.username, data.password);

      await expect(loginPage.errorMessage).toHaveText(data.expectedError);
      await expect(page).not.toHaveURL(/inventory\.html/);
    });
  }

  test('user can log out', async ({ loginPage, inventoryPage }) => {
    await loginPage.login(users.standardUser.username, users.standardUser.password);
    await inventoryPage.header.logout();

    await expect(loginPage.loginButton).toBeVisible();
  });

  test('products page is protected without login', async ({ inventoryPage, loginPage }) => {
    await inventoryPage.goto();

    await expect(loginPage.errorMessage).toContainText(
      "You can only access '/inventory.html' when you are logged in",
    );
  });
});
