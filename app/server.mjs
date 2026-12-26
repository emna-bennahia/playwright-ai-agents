// Demo bookshop used as the system under test. No dependencies, data in memory.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';

const PORT = Number(process.env.PORT ?? 3100);
// '' = normal, 'renamed-button' = harmless UI change, 'broken-total' = real bug
const VARIANT = process.env.APP_VARIANT ?? '';

const USER = { email: 'reader@example.com', password: 'demo-password' };
const FREE_SHIPPING_FROM = 5000;
const SHIPPING = 490;

// Prices are in cents.
const BOOKS = [
  { id: 1, title: 'The Patient Tester', author: 'A. Moreau', price: 1250 },
  { id: 2, title: 'Flaky Nights', author: 'J. Okafor', price: 2500 },
  { id: 3, title: 'Shift Left', author: 'M. Lindqvist', price: 1890 },
  { id: 4, title: 'Contracts Between Services', author: 'R. Haddad', price: 3200 },
  { id: 5, title: 'A Short Guide to Edge Cases', author: 'A. Moreau', price: 990 },
];

const sessions = new Map(); // session id -> Map(book id -> quantity)

const files = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/app.js': ['app.js', 'text/javascript; charset=utf-8'],
  '/style.css': ['style.css', 'text/css; charset=utf-8'],
};

function summary(cart) {
  const items = [...cart].map(([id, quantity]) => {
    const book = BOOKS.find((b) => b.id === id);
    return { ...book, quantity, lineTotal: book.price * quantity };
  });
  const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING;
  const total = VARIANT === 'broken-total' ? subtotal : subtotal + shipping;
  return { items, subtotal, shipping, total };
}

async function readJson(req) {
  let body = '';
  for await (const chunk of req) body += chunk;
  try {
    return JSON.parse(body) ?? {};
  } catch {
    return {};
  }
}

createServer(async (req, res) => {
  const send = (status, data, headers = {}) => {
    res.writeHead(status, { 'Content-Type': 'application/json', ...headers });
    res.end(data === undefined ? undefined : JSON.stringify(data));
  };
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const route = `${req.method} ${url.pathname}`;

  if (req.method === 'GET' && files[url.pathname]) {
    const [name, type] = files[url.pathname];
    res.writeHead(200, { 'Content-Type': type });
    return res.end(await readFile(new URL(`./public/${name}`, import.meta.url)));
  }
  if (route === 'GET /api/health') return send(200, { status: 'ok' });
  if (route === 'GET /api/config') {
    return send(200, { addLabel: VARIANT === 'renamed-button' ? 'Add to basket' : 'Add to cart' });
  }
  if (route === 'POST /api/login') {
    const { email, password } = await readJson(req);
    if (email !== USER.email || password !== USER.password) {
      return send(401, { error: 'Invalid email or password' });
    }
    const sid = randomUUID();
    sessions.set(sid, new Map());
    return send(200, { email }, { 'Set-Cookie': `sid=${sid}; HttpOnly; SameSite=Strict; Path=/` });
  }

  const sid = /(?:^|;\s*)sid=([^;]+)/.exec(req.headers.cookie ?? '')?.[1];
  const cart = sessions.get(sid);
  if (!cart) return send(401, { error: 'Authentication required' });

  if (route === 'GET /api/books') {
    const q = (url.searchParams.get('q') ?? '').trim().toLowerCase();
    return send(200, BOOKS.filter((b) => `${b.title} ${b.author}`.toLowerCase().includes(q)));
  }
  if (route === 'GET /api/cart') return send(200, summary(cart));
  if (route === 'POST /api/cart') {
    const { bookId, quantity = 1 } = await readJson(req);
    if (!BOOKS.some((b) => b.id === bookId)) return send(404, { error: 'Book not found' });
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
      return send(400, { error: 'Quantity must be between 1 and 10' });
    }
    cart.set(bookId, (cart.get(bookId) ?? 0) + quantity);
    return send(201, summary(cart));
  }
  const item = /^DELETE \/api\/cart\/(\d+)$/.exec(route);
  if (item) {
    cart.delete(Number(item[1]));
    return send(200, summary(cart));
  }
  if (route === 'POST /api/orders') {
    const { name, address } = await readJson(req);
    if (cart.size === 0) return send(409, { error: 'Your cart is empty' });
    if (typeof name !== 'string' || !name.trim() || typeof address !== 'string' || !address.trim()) {
      return send(400, { error: 'Name and address are required' });
    }
    const { total } = summary(cart);
    cart.clear();
    return send(201, { reference: `BK-${randomUUID().slice(0, 8).toUpperCase()}`, total });
  }
  return send(404, { error: 'Not found' });
}).listen(PORT, () => console.log(`Bookshop running on http://localhost:${PORT}`));
