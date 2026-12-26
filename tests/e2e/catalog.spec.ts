// spec: specs/bookshop.md
import { test, expect } from '../../src/fixtures/test';

test.describe('2. Catalog', () => {
  test('2.1 search by author ignores case', async ({ shop }) => {
    await shop.search('moreau');
    await expect(shop.books).toHaveText([/The Patient Tester/, /A Short Guide to Edge Cases/]);
  });

  test('2.2 search without a match shows a message', async ({ page, shop }) => {
    await shop.search('no such book');
    await expect(page.getByText('No books found')).toBeVisible();
    await expect(shop.books).toHaveCount(0);
  });

  test('2.3 a server error is shown to the user', async ({ page, shop }) => {
    await page.route('**/api/books?*', (route) =>
      route.fulfill({ status: 503, json: { error: 'Catalog unavailable' } }),
    );
    await shop.search('shift');
    await expect(shop.error).toHaveText('Catalog unavailable');
  });
});
