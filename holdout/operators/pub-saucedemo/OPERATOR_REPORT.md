# Operator report: trace-to-api on saucedemo.com

Skill copy used: `holdout/operators/pub-saucedemo/trace-to-api` (engine/ and heuristics/core/ untouched).
Outputs: `holdout/operators/pub-saucedemo/out/`.

**Bottom line.** saucedemo.com is effectively 100% client-side. The only first-party requests in any trace are the HTML
shell document (`GET /`), static assets, a static-host 404 for a deep link, and third-party telemetry (backtrace.io).
Login checks, the cart (in `localStorage['cart-contents']`), sorting, checkout validation, prices, tax, totals and
"order complete" all happen in the browser. The tool reported this correctly in substance: 2 of 5 request fields
settled, and the purchase flow reduces to one `GET /`. Its verdict labels hide this, though. Replay shows **PASS** for
every purchase row even though 0/10 outcomes were checked. An API or load test built from this model would only fetch
the static page.

---

## 1. Commands run

All from `holdout/operators/pub-saucedemo` unless noted (`S=trace-to-api/bin/t2a.mjs`, `R=../../apps/pub-saucedemo/test-results`).
`npm install` was not needed because `node_modules` was already present.

```bash
# Round 1: on the pre-existing 24 runs (2 repeats x 12 rows)
$S settle  $R --out out/t2a-out
$S predict $R --out out/t2a-out
$S replay --model out/t2a-out/model.json --grid ../../apps/pub-saucedemo/grid.json --runs $R --out out/t2a-out --base-url https://www.saucedemo.com
#   -> only the purchase rows were replayed (see section 7, item 1), so I split the grid:
python3 -c "...write grid['login'] to out/grid-login.json..."
$S replay --model out/t2a-out/model.json --grid out/grid-login.json --runs $R --out out/t2a-out-login-replay --base-url https://www.saucedemo.com

# Improvement loop, step 1 (explain)
$S explain $R --item "purchase: {row}|<outcome>|cartBadge"        --out out/explain/cartBadge.json   # empty runs (wrong id form, section 7 item 2)
$S explain $R --item "purchase: {row}|<outcome>|outcome.cartBadge" --out out/explain/cartBadge.json   # works
#   (same for itemTotal and completeHeader; and "login: {row}|GET /#1|query./inventory.html")

# Evidence fix: add one grid row, rerun the suite
cp -R ../../apps/pub-saucedemo/test-results out/test-results-orig ; cp ../../apps/pub-saucedemo/grid.json out/grid.orig.json
#   CHANGE LOG: grid.json, appended login row
#   {"id":"valid-std-then-logout","username":"standard_user","password":"secret_sauce","expect":"Products"}
cd ../../apps/pub-saucedemo && T2A_APP_VERSION=public-2026-11-24 npx playwright test --repeat-each=2   # 26 passed

# Round 2: on the 26 new runs
$S settle  $R --out out/t2a-out2
$S predict $R --out out/t2a-out2
$S replay --model out/t2a-out2/model.json --grid out/grid-purchase.json --runs $R --out out/t2a-out2/replay-purchase --base-url https://www.saucedemo.com
$S replay --model out/t2a-out2/model.json --grid out/grid-login.json    --runs $R --out out/t2a-out2/replay-login    --base-url https://www.saucedemo.com
```

Changes I made, in full:
- I appended one row to `holdout/apps/pub-saucedemo/grid.json`. The original is saved as `out/grid.orig.json`.
- I re-ran the suite once. This regenerated `test-results/`, and the original 24 runs are saved as `out/test-results-orig/`.
- I added helper grid files `out/grid-login.json` and `out/grid-purchase.json`, which are per-flow arrays.
- I made no changes to the tests, the Playwright config, the engine or the heuristics.

Total load on the public site: one full UI suite run (26 tests) plus four replay passes (8 + 4 + 8 + 5 rows). Each
replay row sends 1 to 3 GET requests.

## 2. Settle results

| | Round 1 (24 runs) | Round 2 (26 runs, +1 login row) |
|---|---|---|
| Request fields settled | **2 / 5** | **2 / 5** |
| Residue items | 16 | 15 |
| Flows | 2 (`login: {row}`, `purchase: {row}`) | 2 |

**Steps found (business requests that would be replayed):**
- `purchase: {row}`: **1 step**, `GET /#0` (the HTML shell, 200, always). Nothing else. Adding to cart, removing,
  sorting, checkout and finishing send no request at all.
- `login: {row}`: 3 steps.
  - `GET /#0` (200, always).
  - `GET /inventory.html#0` (**404**, conditional). This is the test's deep link to a protected page after logout;
    the static host has no file at that path.
  - `GET /#1` with query `/inventory.html` (200, conditional). The 404 page redirects back into the SPA.

**Not replayed (correctly):** Google Fonts (CSS and woff2), `/assets/*.js|css|jpg|png`, and backtrace.io error and
usage telemetry (`events.backtrace.io`, `submit.backtrace.io`, external origin). I did not allow those origins. They
belong to a vendor, not to the app.

**Residue by category (round 2, 15 items), with my triage:**

| Category (per SKILL.md table) | Count | Items |
|---|---|---|
| evidence: "seen in only one grid row" | 2 | purchase `checkoutError`, `stillOnOverview` (only one info_error row and one finish_broken row) |
| evidence: "constant only observed with one value of secret input password" | 3 | login `GET /inventory.html` path[0], `GET /#1` path[0] and query. saucedemo has a single valid password, so this cannot be fixed with rows. It is a false alarm: the values are static paths. |
| heuristic gap: "no single feature explains when this step happens" | 2 | login branches for `GET /inventory.html` and `GET /#1` |
| heuristic gap: "no heuristic explains it" | 5 | purchase `cartBadge`, `cartItemCount`, `itemTotal`, `tax`, `orderTotal` |
| heuristic gap: "constant UI text not traced to any response" | 3 | purchase `pageTitle`, `paymentInfo`, `completeHeader` |

Round 1 had 16 items: the same purchase items, plus 5 login "only one row / need ≥2 rows each side" items and the
login `pageTitle` outcome. The extra row cleared the login `pageTitle` item, which now settles as `input.expect`. The
other 5 login items changed reason but did not settle.

**In substance, all 10 purchase outcome items are client-side state**, not heuristic gaps. `explain` shows
`related: []` for every run: no request or response anywhere carries the badge count, prices, totals or confirmation
text. The capture shows the real source: `storage.set local cart-contents "[3,4,2]"`, plus a price catalog and UI
strings compiled into the JS bundle. The tool never emitted its own "explained only by client-side state" category,
even though the fixture recorded those storage writes.

Settled outcomes:
- login `loginError` = `input.expect` and `pageTitle` = `input.expect`. These are tautological: the grid's own
  expected-value column, not a response field.
- login `protectedPageError` = `"Epic sadface: You can only access '/" + <path of GET /inventory.html request> + "' when you are logged in."`.
  This is correct as a formula, but the SPA builds the text client-side from the URL.

## 3. Predict results (leave-one-row-out)

| Round | Flow | Novel | Fields ✓ / **✗ wrong** / ? | Steps ✓/✗/? | Outcomes ✓/✗/? |
|---|---|---|---|---|---|
| 1 | login | 2/8 | 6 / **0** / 0 | 6/0/12 | 6/0/0 |
| 1 | purchase | 0/16 | 16 / **0** / 0 | 16/0/0 | 0/0/116 |
| 2 | login | 0/10 | 10 / **0** / 12 | 10/0/20 | 10/0/4 |
| 2 | purchase | 0/16 | 16 / **0** / 0 | 16/0/0 | 0/0/116 |

**Wrong = 0 in both rounds.** The ✓ counts are mostly the constant `GET /` path. The login outcome ✓s are the
`input.expect` tautology, which predicts itself by construction. No purchase outcome is predicted (116 unpredicted).

## 4. Replay results (live, `--base-url https://www.saucedemo.com`)

Round 2 (final model, `out/t2a-out2/replay-*`). Round 1 gave the same verdicts for the rows it had.

| Flow | Row | Verdict | Steps sent | Outcomes ok | Main reason |
|---|---|---|---|---|---|
| purchase | std-backpack-onesie | PASS | 1/1 | 0/10 | Only `GET /` → 200. No outcome checked (all unsettled). |
| purchase | std-three-items-hilo | PASS | 1/1 | 0/10 | same |
| purchase | std-single-lohi | PASS | 1/1 | 0/10 | same |
| purchase | std-remove-in-cart | PASS | 1/1 | 0/10 | same |
| purchase | perf-glitch-jacket | PASS | 1/1 | 0/10 | same. The UI's performance glitch delay is invisible to the API. |
| purchase | visual-user-two-items | PASS | 1/1 | 0/10 | same |
| purchase | std-missing-postal | PASS | 1/1 | 0/10 | same. The validation error is client-side. |
| purchase | error-user-finish-broken | PASS | 1/1 | 0/10 | same. The broken Finish button is client-side. |
| login | locked-out | FAIL | 1/3 | 2/3 | Unsettled branch: followed the UI run. `protectedPageError` was "could not evaluate" because that step does not exist on this branch. This is a false FAIL: the engine scores an outcome this row never had. |
| login | wrong-password | FAIL | 1/3 | 2/3 | same |
| login | missing-password | FAIL | 1/3 | 2/3 | same |
| login | valid-then-logout | INCOMPLETE | 3/3 | 3/3 | Unsettled branch: followed the UI run. It copied the recorded path values for the flagged fields. `GET /inventory.html` → 404 in both UI and API. |
| login | valid-std-then-logout | INCOMPLETE | 3/3 | 3/3 | same |

How to read the PASSes and the "ok" counts honestly:
- The purchase PASS only proves the home page returns 200.
- The login "ok" outcomes either compare the grid's `expect` column with itself (`loginError`, `pageTitle`) or
  evaluate the client-built error string from the request path. In error rows, `pageTitle` also counts as "ok" with
  the note "no UI run of this row; value recorded", although that outcome does not apply to those rows.
- Nothing in replay exercised server-side business logic, because none exists in the traffic.

## 5. Improvement loop: no heuristic written

I triaged every residue item and wrote **no** heuristic, so I ran no `corpus add`, `gate` or `accept`. Reasons:

- **cartBadge, cartItemCount, itemTotal, tax, orderTotal** ("no heuristic explains it"). `explain` gives
  `related: []` on all 14–16 runs. The values come from `localStorage` plus a price table in the JS bundle. A
  heuristic could only explain them by computing from grid inputs: counting the non-empty `item_*` inputs, or mapping
  item names to prices. The price map breaks the authoring guide's "never encode the answer" rule. The count would
  verify by coincidence of test design, and the resulting API assertion would check the grid against itself, with no
  server involved. The real category is "explained only by client-side state", which is an operator decision. My
  decision: these stay flagged and out of scope for API testing.
- **pageTitle, paymentInfo, completeHeader** ("constant UI text not traced"). The text exists only in the static JS
  bundle. A heuristic that traced UI text into a static script would make the API test assert on bundle contents. That
  is a deployment check, not business behaviour, and it would also pull static assets back into replay. The suggested
  "response field override" has no business response to attach to. These stay flagged.
- **Login branches** ("no single feature explains"). The step only happens because the *test* navigates to
  `/inventory.html` after a successful logout. The only separating input is the outcome column `expect`. No response
  differs between rows: `GET /` is the same static shell. A branch heuristic would have nothing in the traffic to key
  on, so this is accepted residue.
- **Secret-derived warning** on the static paths. This is evidence-category residue, but it cannot be fixed: the site
  has only one valid password. I accepted it.
- **checkoutError, stillOnOverview** (one row each). Evidence category. I did not add rows, because even with ≥2 rows
  they would become "constant UI text not traced", which is client-side again, and it would cost more site runs for no
  API value.

Evidence action actually taken: I added the `valid-std-then-logout` login row. It cleared 1 item and turned the
"need ≥2 rows each side" messages into the genuine "no feature explains" and secret messages above.

## 6. What an API/load test of this app can and cannot cover

**Visible in network traffic (API/load-testable):**
- Static delivery: `GET /` (HTML shell), the JS/CSS bundles, product images and fonts. This is CDN/static-host
  throughput and latency only.
- A deep link to a non-root path (`/inventory.html`) returns **404** from the host, followed by the SPA redirect
  `/?/inventory.html`. This is static-hosting behaviour, not an authorization check.
- Third-party telemetry to backtrace.io. This is vendor traffic and must not be load-tested.

**Client-side only (invisible to any API test; needs UI or component tests):**
- Credential checks and all login error messages: locked-out user, wrong password, missing password. The
  `session-username` cookie is written by JavaScript (`cookie.js` event) and never sent to or checked by a server.
- Logout and "protected page" enforcement. The error message is built client-side from the URL.
- Catalog sorting (az/za/lohi/hilo), the product list and prices. These live in the bundle, not an API.
- Cart add/remove, the badge count and cart contents (`localStorage['cart-contents']`).
- Checkout form validation ("Postal Code is required").
- Item total, 8% tax, order total and the "SauceCard #31337" payment info.
- Order completion ("Thank you for your order!"). No order is ever submitted to a server.
- User-specific faults: `performance_glitch_user` delay, `error_user` broken Finish, `visual_user`, `problem_user`.

Conclusion: a load test generated from this model is a static-site fetch of `GET /`. Nothing in this app's business
behaviour can be covered by API or load testing, because there is no backend API in the traffic. The tool's output is
consistent with that, but it does not say so in plain words.

## 7. Where the docs were unclear or the tool got in the way

1. **The grid format for `replay` is undocumented, and an object-keyed grid drops flows silently.** This suite's
   `grid.json` is `{purchase:[...], login:[...]}`. Replay took only the first array, so the login flow was never
   replayed and no warning appeared. The output looked complete. I worked around it with per-flow grid files.
2. **The `explain --item` id does not match the residue id for outcomes.** The residue lists
   `purchase: {row}|<outcome>|cartBadge`, but `explain` needs `...|<outcome>|outcome.cartBadge`. With the id exactly as
   SKILL.md says ("residue id"), it returns `runs: []` with no error, which looks like "no evidence".
3. **PASS when nothing was verified.** A purchase PASS with 1 step sent and 0/10 outcomes checked should be INCOMPLETE,
   or "nothing to verify". As it stands, a hurried operator would conclude the API test covers the purchase flow.
4. **Outcomes are scored on rows where they do not apply.** `protectedPageError` causes a FAIL on the three
   failed-login rows, and `pageTitle` is reported "ok" on them. These are false verdicts in both directions.
5. **Tautological outcome settlement.** `loginError`/`pageTitle` = `input.expect` settle and "pass" replay without any
   response containing the text. The docs say outcomes are "traced to the response field that carries it", but this
   one is traced to the test's expected-value column. It should be flagged, or at least labelled as such.
6. **The triage table mislabels client-side state.** "No heuristic explains it" and "constant UI text not traced" map
   to *heuristic gap* and send you into the agent loop. Here they are client-state items, and the capture had the
   `storage.set` evidence. A summary line such as "no first-party API calls observed; N outcomes have no network
   source" would have saved most of the investigation.
7. **The secret-derived warning is noisy.** It suggests the static path `inventory.html` "may be derived from
   password (e.g. a one-time code)" and asks for rows with other password values. On an app with one valid password,
   that advice cannot be followed and is misleading.
8. **Minor issues:**
   - It is unclear whether `--base-url` is needed when the API is same-origin with the page. I passed it to be safe.
   - "Fields settled 2/5" is the headline metric, which hides that only 5 fields exist in the whole app.
   - The predict "?116" outcome count has no explanation.
   - SKILL.md says to run `npm install`, but it does not say how to tell whether it is already done.
