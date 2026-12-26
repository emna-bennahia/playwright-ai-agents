const $ = (selector) => document.querySelector(selector);
const money = (cents) => `€${(cents / 100).toFixed(2)}`;
let addLabel = 'Add to cart';

function showError(message) {
  $('#error').textContent = message;
  $('#error').hidden = !message;
}

async function api(method, path, body) {
  const res = await fetch(path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw Object.assign(new Error(data.error ?? 'Something went wrong, please try again'), { status: res.status });
  }
  return data;
}

// Runs a user action and shows any error in the alert area.
async function run(action) {
  showError('');
  try {
    await action();
  } catch (error) {
    showError(error.message);
  }
}

function row(text, buttonText, buttonLabel, onClick) {
  const li = document.createElement('li');
  const span = document.createElement('span');
  span.textContent = text;
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = buttonText;
  button.setAttribute('aria-label', buttonLabel);
  button.addEventListener('click', () => run(onClick));
  li.append(span, button);
  return li;
}

function renderCart({ items, subtotal, shipping, total }) {
  $('#cart').replaceChildren(
    ...items.map((i) =>
      row(`${i.title} × ${i.quantity}: ${money(i.lineTotal)}`, 'Remove', `Remove ${i.title}`, async () =>
        renderCart(await api('DELETE', `/api/cart/${i.id}`)),
      ),
    ),
  );
  $('#cart').hidden = items.length === 0;
  $('#cart-empty').hidden = items.length > 0;
  $('[data-testid=subtotal]').textContent = money(subtotal);
  $('[data-testid=shipping]').textContent = money(shipping);
  $('[data-testid=total]').textContent = money(total);
}

let lastSearch = 0;
async function loadBooks() {
  const current = ++lastSearch;
  const books = await api('GET', `/api/books?q=${encodeURIComponent($('#search').value)}`);
  if (current !== lastSearch) return; // a newer search is running
  $('#books').replaceChildren(
    ...books.map((b) =>
      row(`${b.title}, ${b.author}: ${money(b.price)}`, addLabel, `${addLabel}: ${b.title}`, async () => {
        $('#confirmation').textContent = '';
        renderCart(await api('POST', '/api/cart', { bookId: b.id }));
      }),
    ),
  );
  $('#books').hidden = books.length === 0;
  $('#no-result').hidden = books.length > 0;
}

async function openShop() {
  const cart = await api('GET', '/api/cart');
  $('#login').hidden = true;
  $('#shop').hidden = false;
  renderCart(cart);
  await loadBooks();
}

$('#login-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.target;
  run(async () => {
    await api('POST', '/api/login', Object.fromEntries(new FormData(form)));
    await openShop();
  });
});
$('#search').addEventListener('input', () => run(loadBooks));
$('#checkout').addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.target;
  run(async () => {
    const order = await api('POST', '/api/orders', Object.fromEntries(new FormData(form)));
    form.reset();
    renderCart(await api('GET', '/api/cart'));
    $('#confirmation').textContent = `Order ${order.reference} confirmed: ${money(order.total)}`;
  });
});

run(async () => {
  ({ addLabel } = await api('GET', '/api/config'));
  try {
    await openShop();
  } catch (error) {
    if (error.status !== 401) throw error;
    $('#login').hidden = false;
  }
});
