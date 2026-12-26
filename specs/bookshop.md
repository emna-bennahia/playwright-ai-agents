# Bookshop test plan

**Seed:** `tests/seed.spec.ts` (signed-in user, empty cart)

Business rules: shipping costs €4.90 and is free from €50. A single request adds 1 to 10 copies of a book.

## 1. Sign in (`tests/e2e/login.spec.ts`)

| ID | Scenario | Expected result |
| --- | --- | --- |
| 1.1 | Sign in with valid credentials | The shop opens, the sign-in form is hidden |
| 1.2 | Sign in with a wrong password | "Invalid email or password", the user stays on the form |

## 2. Catalog (`tests/e2e/catalog.spec.ts`)

| ID | Scenario | Expected result |
| --- | --- | --- |
| 2.1 | Search an author in lower case | Only that author's books are listed |
| 2.2 | Search a text with no match | "No books found" |
| 2.3 | The catalog API answers 503 (mocked) | The error is shown to the user |

## 3. Cart and checkout (`tests/e2e/checkout.spec.ts`)

| ID | Scenario | Expected result |
| --- | --- | --- |
| 3.1 | Add a €12.50 book | Shipping €4.90, total €17.40 |
| 3.2 | Reach exactly €50 | Shipping €0.00, total €50.00 |
| 3.3 | Remove the last book | The cart is empty, total €0.00 |
| 3.4 | Order a €32.00 book | Order reference and total €36.90 shown, cart emptied |
| 3.5 | Order with an empty cart | "Your cart is empty", no confirmation |

## 4. Cart API (`tests/api/cart.spec.ts`)

| ID | Scenario | Expected result |
| --- | --- | --- |
| 4.1 | Read the cart without a session | 401 |
| 4.2 | Add a quantity of 0, 11, 1.5 or "2" | 400 with a clear message |
| 4.3 | Add an unknown book | 404 |
| 4.4 | Add 3 copies of a €12.50 book | Subtotal 3750, shipping 490, total 4240 (cents) |

## 5. Accessibility (`tests/a11y/accessibility.spec.ts`)

| ID | Scenario | Expected result |
| --- | --- | --- |
| 5.1 | Scan the sign-in page with axe | No WCAG 2.1 A or AA violation found |
| 5.2 | Scan the shop with a filled cart | No WCAG 2.1 A or AA violation found |

## Not covered

Concurrent sessions, more than 10 copies through repeated requests, Firefox and WebKit, manual accessibility checks.
