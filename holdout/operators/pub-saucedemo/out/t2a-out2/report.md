# trace-to-api settlement report

Heuristic library: `5+19` · runs: 26

**Fields settled: 2/5** · residue items: 15

## Flow `login: {row}`

Runs: 10 · rows: locked-out, missing-password, valid-std-then-logout, valid-then-logout, wrong-password

| # | Step | Status codes | Condition | Poll | Fields settled |
|---|---|---|---|---|---|
| 1 | `GET /#0` | 200 | always |  | 1/1 |
| 2 | `GET /inventory.html#0` | 404 | ⚠ no single feature explains when this step happens |  | 0/1 |
| 3 | `GET /#1` | 200 | ⚠ no single feature explains when this step happens |  | 0/2 |

### `GET /#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `""` | constant | core.explain.constant | 10 | 1 |

### `GET /inventory.html#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ⚠ constant "inventory.html" was only observed with one value of secret input "password" — it may be derived from that secret (e.g. a one-time code); supply it via a value hook or add rows with other password values |  |  |  | 4 | 1 |

### `GET /#1`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ⚠ constant "" was only observed with one value of secret input "password" — it may be derived from that secret (e.g. a one-time code); supply it via a value hook or add rows with other password values |  |  |  | 4 | 1 |
| `query./inventory.html` | ⚠ constant "" was only observed with one value of secret input "password" — it may be derived from that secret (e.g. a one-time code); supply it via a value hook or add rows with other password values |  |  |  | 4 | 1 |

### Outcomes (UI assertions → API assertions)

| Outcome | Status | Source |
|---|---|---|
| loginError | settled | `input.expect` |
| pageTitle | settled | `input.expect` |
| protectedPageError | settled | `"Epic sadface: You can only access '/" + req:GET /inventory.html#0:path[0] + "' when you are logged in."` |

### Not replayed

| Request | Reason | Count |
|---|---|---|
| `GET https://fonts.googleapis.com/css2#0` | static asset (stylesheet) [core.request.static] | 10 |
| `GET /assets/index-DnLqFcJI.js#0` | static asset (script) [core.request.static] | 10 |
| `GET /assets/index-aSZoiKGF.css#0` | static asset (stylesheet) [core.request.static] | 10 |
| `POST https://events.backtrace.io/api/unique-events/submit#0` | external origin https://events.backtrace.io (not replayed by default) [core.request.external] | 10 |
| `POST https://events.backtrace.io/api/summed-events/submit#0` | external origin https://events.backtrace.io (not replayed by default) [core.request.external] | 10 |
| `GET https://fonts.gstatic.com/s/dmsans/v17/rP2Yp2ywxg089UriI5-g4vlH9VoD8Cmcqbu0-K6z9mXg.woff2#0` | static asset (font) [core.request.static] | 10 |
| `GET https://fonts.gstatic.com/s/dmmono/v16/aFTU7PB1QTsUX8KYthqQBK6PYK0.woff2#0` | static asset (font) [core.request.static] | 10 |
| `GET https://fonts.gstatic.com/s/dmmono/v16/aFTR7PB1QTsUX8KYvumzEYOtbYf-Vlg.woff2#0` | static asset (font) [core.request.static] | 10 |
| `POST https://submit.backtrace.io/UNIVERSE/TOKEN/json#0` | external origin https://submit.backtrace.io (not replayed by default) [core.request.external] | 4 |
| `GET /assets/sauce-backpack-1200x1500-CjRW-Djj.jpg#0` | static asset (image) [core.request.static] | 2 |
| `GET /assets/bike-light-1200x1500-DxcZRFOA.jpg#0` | static asset (image) [core.request.static] | 2 |
| `GET /assets/bolt-shirt-1200x1500-mR0ldpVS.jpg#0` | static asset (image) [core.request.static] | 2 |
| `GET /assets/sauce-pullover-1200x1500-BfbI-PSd.jpg#0` | static asset (image) [core.request.static] | 2 |
| `GET /assets/red-onesie-1200x1500-BrSuq0ic.jpg#0` | static asset (image) [core.request.static] | 2 |
| `GET /assets/red-tatt-1200x1500-E-qp6aYf.jpg#0` | static asset (image) [core.request.static] | 2 |
| `GET https://fonts.googleapis.com/css2#1` | static asset (stylesheet) [core.request.static] | 4 |
| `GET /assets/index-DnLqFcJI.js#1` | static asset (script) [core.request.static] | 4 |
| `GET /assets/index-aSZoiKGF.css#1` | static asset (stylesheet) [core.request.static] | 4 |
| `GET https://fonts.gstatic.com/s/dmmono/v16/aFTU7PB1QTsUX8KYthqQBK6PYK0.woff2#1` | static asset (font) [core.request.static] | 4 |
| `GET https://fonts.gstatic.com/s/dmmono/v16/aFTR7PB1QTsUX8KYvumzEYOtbYf-Vlg.woff2#1` | static asset (font) [core.request.static] | 4 |
| `GET https://fonts.gstatic.com/s/dmsans/v17/rP2Yp2ywxg089UriI5-g4vlH9VoD8Cmcqbu0-K6z9mXg.woff2#1` | static asset (font) [core.request.static] | 4 |
| `GET /assets/sl-404-Cq1a9k9X.jpg#0` | static asset (image) [core.request.static] | 2 |

## Flow `purchase: {row}`

Runs: 16 · rows: error-user-finish-broken, perf-glitch-jacket, std-backpack-onesie, std-missing-postal, std-remove-in-cart, std-single-lohi, std-three-items-hilo, visual-user-two-items

| # | Step | Status codes | Condition | Poll | Fields settled |
|---|---|---|---|---|---|
| 1 | `GET /#0` | 200 | always |  | 1/1 |

### `GET /#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `""` | constant | core.explain.constant | 16 | 1 |

### Outcomes (UI assertions → API assertions)

| Outcome | Status | Source |
|---|---|---|
| cartBadge | flagged | no heuristic explains it (unexplained) |
| cartItemCount | flagged | no heuristic explains it (unexplained) |
| checkoutError | flagged | seen in only one grid row — cannot tell a constant from a row-specific value (best guess "Error: Postal Code is required") |
| completeHeader | flagged | constant UI text "Thank you for your order!" — not traced to any response (assert it via a response field override) |
| itemTotal | flagged | no heuristic explains it (unexplained) |
| orderTotal | flagged | no heuristic explains it (unexplained) |
| pageTitle | flagged | constant UI text "Products" — not traced to any response (assert it via a response field override) |
| paymentInfo | flagged | constant UI text "SauceCard #31337" — not traced to any response (assert it via a response field override) |
| stillOnOverview | flagged | seen in only one grid row — cannot tell a constant from a row-specific value (best guess "Checkout: Overview") |
| tax | flagged | no heuristic explains it (unexplained) |

### Not replayed

| Request | Reason | Count |
|---|---|---|
| `GET https://fonts.googleapis.com/css2#0` | static asset (stylesheet) [core.request.static] | 16 |
| `GET /assets/index-DnLqFcJI.js#0` | static asset (script) [core.request.static] | 16 |
| `GET /assets/index-aSZoiKGF.css#0` | static asset (stylesheet) [core.request.static] | 16 |
| `POST https://events.backtrace.io/api/unique-events/submit#0` | external origin https://events.backtrace.io (not replayed by default) [core.request.external] | 16 |
| `POST https://events.backtrace.io/api/summed-events/submit#0` | external origin https://events.backtrace.io (not replayed by default) [core.request.external] | 16 |
| `GET https://fonts.gstatic.com/s/dmsans/v17/rP2Yp2ywxg089UriI5-g4vlH9VoD8Cmcqbu0-K6z9mXg.woff2#0` | static asset (font) [core.request.static] | 15 |
| `GET https://fonts.gstatic.com/s/dmmono/v16/aFTU7PB1QTsUX8KYthqQBK6PYK0.woff2#0` | static asset (font) [core.request.static] | 16 |
| `GET https://fonts.gstatic.com/s/dmmono/v16/aFTR7PB1QTsUX8KYvumzEYOtbYf-Vlg.woff2#0` | static asset (font) [core.request.static] | 16 |
| `GET /assets/sauce-backpack-1200x1500-CjRW-Djj.jpg#0` | static asset (image) [core.request.static] | 14 |
| `GET /assets/bike-light-1200x1500-DxcZRFOA.jpg#0` | static asset (image) [core.request.static] | 16 |
| `GET /assets/bolt-shirt-1200x1500-mR0ldpVS.jpg#0` | static asset (image) [core.request.static] | 16 |
| `GET /assets/sauce-pullover-1200x1500-BfbI-PSd.jpg#0` | static asset (image) [core.request.static] | 16 |
| `GET /assets/red-onesie-1200x1500-BrSuq0ic.jpg#0` | static asset (image) [core.request.static] | 16 |
| `GET /assets/red-tatt-1200x1500-E-qp6aYf.jpg#0` | static asset (image) [core.request.static] | 16 |
| `POST https://submit.backtrace.io/UNIVERSE/TOKEN/json#0` | external origin https://submit.backtrace.io (not replayed by default) [core.request.external] | 2 |
| `POST https://submit.backtrace.io/UNIVERSE/TOKEN/json#1` | external origin https://submit.backtrace.io (not replayed by default) [core.request.external] | 2 |
| `GET https://fonts.gstatic.com/l/font#0` | static asset (font) [core.request.static] | 1 |
| `GET /assets/checkmark-VLWQafip.png#0` | static asset (image) [core.request.static] | 12 |
| `GET /assets/sl-404-Cq1a9k9X.jpg#0` | static asset (image) [core.request.static] | 2 |

## Residue (needs a heuristic, more grid rows, or an override)

- **field** `login: {row}|GET /inventory.html#0|path[0]` — constant "inventory.html" was only observed with one value of secret input "password" — it may be derived from that secret (e.g. a one-time code); supply it via a value hook or add rows with other password values · samples: `inventory.html`
- **branch** `login: {row}|GET /inventory.html#0|<branch>` — no single feature explains when this step happens
- **field** `login: {row}|GET /#1|path[0]` — constant "" was only observed with one value of secret input "password" — it may be derived from that secret (e.g. a one-time code); supply it via a value hook or add rows with other password values · samples: ``
- **field** `login: {row}|GET /#1|query./inventory.html` — constant "" was only observed with one value of secret input "password" — it may be derived from that secret (e.g. a one-time code); supply it via a value hook or add rows with other password values · samples: ``
- **branch** `login: {row}|GET /#1|<branch>` — no single feature explains when this step happens
- **outcome** `purchase: {row}|<outcome>|cartBadge` — no heuristic explains it (unexplained) · samples: `2`, `1`, `3`
- **outcome** `purchase: {row}|<outcome>|cartItemCount` — no heuristic explains it (unexplained) · samples: `2`, `1`, `3`
- **outcome** `purchase: {row}|<outcome>|checkoutError` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "Error: Postal Code is required") · samples: `Error: Postal Code is required`
- **outcome** `purchase: {row}|<outcome>|completeHeader` — constant UI text "Thank you for your order!" — not traced to any response (assert it via a response field override) · samples: `Thank you for your order!`
- **outcome** `purchase: {row}|<outcome>|itemTotal` — no heuristic explains it (unexplained) · samples: `Item total: $37.98`, `Item total: $49.99`, `Item total: $23.98`, `Item total: $9.99`
- **outcome** `purchase: {row}|<outcome>|orderTotal` — no heuristic explains it (unexplained) · samples: `Total: $41.02`, `Total: $53.99`, `Total: $25.90`, `Total: $10.79`
- **outcome** `purchase: {row}|<outcome>|pageTitle` — constant UI text "Products" — not traced to any response (assert it via a response field override) · samples: `Products`
- **outcome** `purchase: {row}|<outcome>|paymentInfo` — constant UI text "SauceCard #31337" — not traced to any response (assert it via a response field override) · samples: `SauceCard #31337`
- **outcome** `purchase: {row}|<outcome>|stillOnOverview` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "Checkout: Overview") · samples: `Checkout: Overview`
- **outcome** `purchase: {row}|<outcome>|tax` — no heuristic explains it (unexplained) · samples: `Tax: $3.04`, `Tax: $4.00`, `Tax: $1.92`, `Tax: $0.80`
