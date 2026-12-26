// spec: specs/bookshop.md
import { test, expect } from '@playwright/test';
import { books, user } from '../../src/test-data';

test.describe('4. Cart API', () => {
  test('4.1 the cart requires authentication', async ({ request }) => {
    const response = await request.get('/api/cart');
    expect(response.status()).toBe(401);
  });

  test.describe('signed in', () => {
    test.beforeEach(async ({ request }) => {
      expect((await request.post('/api/login', { data: user })).status()).toBe(200);
    });

    for (const quantity of [0, 11, 1.5, '2']) {
      test(`4.2 quantity ${JSON.stringify(quantity)} is rejected`, async ({ request }) => {
        const response = await request.post('/api/cart', { data: { bookId: books.contracts.id, quantity } });
        expect(response.status()).toBe(400);
        expect(await response.json()).toEqual({ error: 'Quantity must be between 1 and 10' });
      });
    }

    test('4.3 an unknown book returns 404', async ({ request }) => {
      const response = await request.post('/api/cart', { data: { bookId: 999 } });
      expect(response.status()).toBe(404);
    });

    test('4.4 totals are computed by the server', async ({ request }) => {
      const response = await request.post('/api/cart', { data: { bookId: books.patientTester.id, quantity: 3 } });
      expect(response.status()).toBe(201);
      expect(await response.json()).toMatchObject({ subtotal: 3750, shipping: 490, total: 4240 });
    });
  });
});
