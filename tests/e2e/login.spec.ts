// spec: specs/bookshop.md
import { test, expect } from '../../src/fixtures/test';
import { ShopPage } from '../../src/pages/shop.page';
import { user } from '../../src/test-data';

test.describe('1. Sign in', () => {
  test('1.1 valid credentials open the shop', async ({ page, loginPage }) => {
    await loginPage.signIn(user.email, user.password);
    await expect(new ShopPage(page).heading).toBeVisible();
    await expect(loginPage.heading).toBeHidden();
  });

  test('1.2 a wrong password shows an error', async ({ loginPage }) => {
    await loginPage.signIn(user.email, 'wrong');
    await expect(loginPage.error).toHaveText('Invalid email or password');
    await expect(loginPage.heading).toBeVisible();
  });
});
