import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { ShopPage } from '../pages/shop.page';
import { user } from '../test-data';

type Fixtures = {
  loginPage: LoginPage;
  /** Shop opened with a signed-in user and an empty cart. */
  shop: ShopPage;
};

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await use(loginPage);
  },
  shop: async ({ page }, use) => {
    // Sign in through the API: faster, and each test gets its own session.
    const response = await page.request.post('/api/login', { data: user });
    expect(response.ok()).toBeTruthy();
    const shop = new ShopPage(page);
    await shop.goto();
    await expect(shop.heading).toBeVisible();
    await use(shop);
  },
});

export { expect };
