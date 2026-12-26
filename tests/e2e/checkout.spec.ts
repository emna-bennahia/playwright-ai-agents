// spec: specs/bookshop.md
import { test, expect } from '../../src/fixtures/test';
import { books } from '../../src/test-data';

test.describe('3. Cart and checkout', () => {
  test('3.1 shipping is added below €50', async ({ shop }) => {
    await shop.addToCart(books.patientTester.title);
    await expect(shop.cartItems).toHaveCount(1);
    await expect(shop.shipping).toHaveText('€4.90');
    await expect(shop.total).toHaveText('€17.40');
  });

  test('3.2 shipping is free at exactly €50', async ({ shop }) => {
    await shop.addToCart(books.flakyNights.title);
    await expect(shop.total).toHaveText('€29.90');
    await shop.addToCart(books.flakyNights.title);
    await expect(shop.shipping).toHaveText('€0.00');
    await expect(shop.total).toHaveText('€50.00');
  });

  test('3.3 removing the last book empties the cart', async ({ page, shop }) => {
    await shop.addToCart(books.contracts.title);
    await shop.removeFromCart(books.contracts.title);
    await expect(page.getByText('Your cart is empty')).toBeVisible();
    await expect(shop.total).toHaveText('€0.00');
  });

  test('3.4 an order is confirmed and the cart is emptied', async ({ shop }) => {
    await shop.addToCart(books.contracts.title);
    await expect(shop.cartItems).toHaveCount(1);
    await shop.placeOrder('Jane Reader', '1 Library Street');
    await expect(shop.confirmation).toHaveText(/^Order BK-[0-9A-F]{8} confirmed: €36\.90$/);
    await expect(shop.cartItems).toHaveCount(0);
  });

  test('3.5 an empty cart cannot be ordered', async ({ shop }) => {
    await shop.placeOrder('Jane Reader', '1 Library Street');
    await expect(shop.error).toHaveText('Your cart is empty');
    await expect(shop.confirmation).toBeEmpty();
  });
});
