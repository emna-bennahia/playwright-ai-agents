// spec: specs/bookshop.md
import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from '../../src/fixtures/test';
import { books } from '../../src/test-data';

const scan = async (page: Page) =>
  (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()).violations;

test.describe('5. Accessibility (WCAG 2.1 A and AA, automated checks)', () => {
  test('5.1 sign-in page', async ({ page, loginPage }) => {
    await expect(loginPage.heading).toBeVisible();
    expect(await scan(page)).toEqual([]);
  });

  test('5.2 shop page with a filled cart', async ({ page, shop }) => {
    await shop.addToCart(books.contracts.title);
    await expect(shop.cartItems).toHaveCount(1);
    expect(await scan(page)).toEqual([]);
  });
});
