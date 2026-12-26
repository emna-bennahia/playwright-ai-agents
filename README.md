# Playwright + AI agents

[![Tests](https://github.com/emna-bennahia/playwright-ai-agents/actions/workflows/tests.yml/badge.svg)](https://github.com/emna-bennahia/playwright-ai-agents/actions/workflows/tests.yml)

A Playwright and TypeScript test framework where AI agents help plan, write and repair tests, and a person reviews the result.

It includes a small demo bookshop, so everything runs locally with no external site and no API key.

## What it covers

| Layer | What is tested |
| --- | --- |
| E2E | Sign in, search, cart, shipping rules, checkout |
| API | Authentication, input validation, totals |
| Network mocking | How the page handles a failing API |
| Accessibility | WCAG 2.1 A and AA automated checks with axe |

## The agents

The three [Playwright Test Agents](https://playwright.dev/docs/test-agents) are set up for Claude Code in `.claude/agents/`.

| Agent | Input | Output |
| --- | --- | --- |
| Planner | The running app | A test plan in `specs/` |
| Generator | A test plan | Tests in `tests/` |
| Healer | A failing test | A proposed fix |

[`CLAUDE.md`](CLAUDE.md) adds the project rules. The most important one: **the healer may fix a locator, but must never change an expected result to make a test pass.**

## Try the healer: harmless change or real bug?

The demo app has two switches that make tests fail for different reasons.

| Command | What changes in the app | What the healer should do |
| --- | --- | --- |
| `APP_VARIANT=renamed-button npm test` | "Add to cart" becomes "Add to basket" | Update the page object |
| `APP_VARIANT=broken-total npm test` | Shipping is missing from the total | Report a bug and leave the test alone |

CI also runs the second case on purpose and fails if the tests do *not* catch the bug.

On Windows PowerShell, use `$env:APP_VARIANT='renamed-button'; npm test`, then `Remove-Item Env:APP_VARIANT`.

## Run it

Requires Node.js 20 or later.

```bash
npm ci
npx playwright install chromium
npm test
npm run report
```

To see the demo app, run `npm run app` and open http://localhost:3100. Sign in with `reader@example.com` and `demo-password`.

## Use the agents

Open the project in [Claude Code](https://code.claude.com/docs) and approve the `playwright-test` MCP server. Then ask, for example:

- "Use the planner agent to plan tests for the search feature and save the plan in specs/."
- "Use the generator agent to write the tests for section 2 of specs/bookshop.md."
- "Use the healer agent to fix the failing tests with APP_VARIANT=renamed-button."

After a Playwright update, run `npm run agents:update` to refresh the agent definitions.

## Structure

```text
app/              Demo bookshop (system under test)
specs/            Test plans
src/pages/        Page objects
src/fixtures/     Shared fixtures
tests/            E2E, API and accessibility tests
.claude/agents/   Planner, generator and healer
CLAUDE.md         Rules the agents must follow
```

This project was built with AI assistance (Claude).
