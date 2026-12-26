import { test, expect } from '../src/fixtures/test';

// Starting point for the AI agents: a signed-in user on the shop page.
test('seed', async ({ shop }) => {
  await expect(shop.books).not.toHaveCount(0);
});
