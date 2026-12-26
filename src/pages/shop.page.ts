import type { Locator, Page } from '@playwright/test';

export class ShopPage {
  readonly heading: Locator;
  readonly books: Locator;
  readonly cartItems: Locator;
  readonly shipping: Locator;
  readonly total: Locator;
  readonly confirmation: Locator;
  readonly error: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Catalog' });
    this.books = page.getByRole('list', { name: 'Books' }).getByRole('listitem');
    this.cartItems = page.getByRole('list', { name: 'Cart items' }).getByRole('listitem');
    this.shipping = page.getByTestId('shipping');
    this.total = page.getByTestId('total');
    this.confirmation = page.getByRole('status');
    this.error = page.getByRole('alert');
  }

  async goto() {
    await this.page.goto('/');
  }

  async search(text: string) {
    await this.page.getByLabel('Search books').fill(text);
  }

  async addToCart(title: string) {
    await this.page.getByRole('button', { name: `Add to cart: ${title}` }).click();
  }

  async removeFromCart(title: string) {
    await this.page.getByRole('button', { name: `Remove ${title}` }).click();
  }

  async placeOrder(name: string, address: string) {
    await this.page.getByLabel('Full name').fill(name);
    await this.page.getByLabel('Address').fill(address);
    await this.page.getByRole('button', { name: 'Place order' }).click();
  }
}
