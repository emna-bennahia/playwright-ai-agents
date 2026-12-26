# Rules for AI agents

The app in `app/` is the system under test. The expected behaviour is described in `specs/`.

## Writing tests

- Import `test` and `expect` from `src/fixtures/test`. API-only tests may import from `@playwright/test`.
- Put page interactions in `src/pages/`, not in the tests. Keep assertions in the tests.
- Locate elements by role or label. Use `getByTestId` only when there is no accessible name. No CSS or XPath selectors.
- No `waitForTimeout` and no `networkidle`. Use web-first assertions such as `toHaveText`.
- Each test must run alone and in any order.
- Start each test title with its ID from the plan, for example `3.2`.

## Healing tests

- First decide whether the test or the app is wrong, using the plan in `specs/`.
- If only a label or the page structure changed, update the page object.
- If the app no longer follows the plan, stop and report a bug. Do not change the expected value, and do not use `test.skip` or `test.fixme` to hide it.
- Never edit `app/` or `specs/` while healing.

## Before finishing

Run `npm run typecheck` and `npm test`, then summarise what changed and why. A person reviews every change before it is merged.
