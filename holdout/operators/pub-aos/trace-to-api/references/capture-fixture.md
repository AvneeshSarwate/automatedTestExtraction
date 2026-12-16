# Capture fixture — instrumenting your Playwright UI tests

The capture fixture adds *semantics* to a UI test run so that trace-to-api can turn it into an API test
deterministically. It only **observes**: it never mocks, freezes the clock, seeds randomness, or changes app behaviour.

## Install

Copy (vendor) the fixture into your test folder — do not import it from the skill directory:

```bash
cp <skill>/capture/fixture.ts <your-tests>/t2a-capture.ts
```

Import `test`/`expect` from it instead of `@playwright/test`:

```ts
import { test, expect } from './t2a-capture';
```

Playwright config must record traces with network data:

```ts
use: { trace: { mode: 'on', screenshots: false, snapshots: true, sources: false } }
```

Each test then leaves `trace.zip` **and** `t2a-capture.json` in its output folder (`test-results/<test>/`).

## API (the `cap` fixture)

| Call | Use it for |
|---|---|
| `cap.row(row, { secret: ['password'] })` | **First line of every test.** The grid row = this run's inputs. `row.id` (or `dataId`) names the row. Secret values are stored only as sha256 + length. |
| `cap.step(name, async () => { ... })` | A named business step (login, search, checkout…). Also appears in the Playwright report. |
| `cap.fill(name, locator, value)` | Typing a value. `name` = the grid column it came from. |
| `cap.select(name, locator, value)` | Choosing an `<option>`. |
| `cap.choose(name, value, locator)` | A choice made by clicking (e.g. click the result whose name is `value`). Logs the choice, then clicks. |
| `cap.outcome(name, locator, expected?)` | A business outcome visible in the UI (status text, total, confirmation number). Asserts `expected` if given and always records the actual text. |
| `cap.note(kind, data)` | Free-form annotation, e.g. `cap.note('transaction', { name: 'Checkout', boundary: 'start' })`. |

Rules of thumb:

- Every value the test *types or chooses* should go through `cap.fill` / `cap.select` / `cap.choose`, using the grid column name.
- Every business assertion that matters should go through `cap.outcome`.
- Plain `page.click`, `page.goto`, `expect(...)` are fine for navigation and non-business checks.
- Do not mock the backend (`page.route(...).fulfill`) in capture runs; if you must, the fixture records it and the converter will refuse to use those requests.

## Running a grid

Drive each test from a grid file (one test per row) and run it at least twice so that incidental values
(server IDs, tokens, timestamps) can be told apart from input-driven ones:

```bash
npx playwright test --repeat-each=2
```

Set `T2A_APP_VERSION` (application build/release) and optionally `T2A_RUN_LABEL` in the environment; they are stored with each run.

## What is recorded automatically

From the browser (via init script): `crypto.randomUUID`, `crypto.getRandomValues`, the first 500 `Math.random` values,
WebCrypto `importKey`/`sign`/`digest` inputs and outputs, `localStorage`/`sessionStorage` writes, JS-set cookies,
`fetch`/XHR call sites, WebSocket frames, cross-frame `postMessage`; plus storage snapshots after each step,
cookie names (values hashed), and any route mocks. Network requests/responses come from Playwright's own trace.

## Response bodies (fixture ≥ 1.1)

Playwright traces occasionally omit response bodies (more often under load or for fast successive requests). The
fixture keeps its own copy of every fetch/XHR/document text response (≤ 1 MB) as `net.body` events; ingest uses them
only where the trace lost the body and reports how many it recovered. After updating the skill, re-run
`t2a install-fixture <tests-dir>` so your tests use the new fixture.
