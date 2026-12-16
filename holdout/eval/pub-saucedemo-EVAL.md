# Evaluation: trace-to-api on pub-saucedemo (www.saucedemo.com)

Sources: `holdout/_sealed/pub-saucedemo/GROUND_TRUTH.md` (answer key);
`holdout/operators/pub-saucedemo/out/t2a-out2/` (final model, report, prediction, replay-login, replay-purchase), with round 1 in `out/t2a-out*`;
`OPERATOR_REPORT.md`; `holdout/apps/pub-saucedemo/tests/*.spec.ts`.

**What is scored.** I scored the **tool's own output**: report.md, model, residue, prediction and replay verdicts.
The operator's written analysis is judged separately in the last section. Where the operator worked out something the
tool did not say, the item still counts against the tool. The operator's reading was found in the raw capture.

## Per-item scores

| # | Ground-truth item | Tool output | Label |
|---|---|---|---|
| 1 | **Headline: no first-party business API; nothing to replay as an API test** | The tool modelled the HTML shell `GET /` as the single settled business step of `purchase` ("Fields settled 1/1"). Replay marks all 8 purchase rows **PASS** with 0/10 outcomes checked. Nowhere does it say "no first-party API calls observed". `Fields settled: 2/5` is the headline, and both settled fields are static-document paths. The output reads as a working, verified API test. | WRONG-CONFIDENT |
| 2 | `/assets/index-*.css`, `/assets/index-*.js` are static, not business | Listed under "Not replayed" as static assets (`core.request.static`). | CORRECT |
| 3 | `/assets/*.jpg|png` images are static | Listed under "Not replayed" as static images. | CORRECT |
| 4 | Google Fonts CSS/woff2 are third-party static | Not replayed (static asset). | CORRECT |
| 5 | `events.backtrace.io` unique/summed-events are third-party telemetry | Not replayed (external origin). The reason given is "external", not "telemetry", which is adequate. | CORRECT |
| 6 | `submit.backtrace.io` error reports are third-party, sent only on errors (a branch signal) | Not replayed (external). The tool did not use the report as a branch signal, but it did not need to. | CORRECT |
| 7 | Client-side routing: moving between inventory, cart and checkout makes no requests | The purchase flow has exactly 1 step, and the tool did not invent any steps. | CORRECT |
| 8 | Cookie `session-username` is set by JS, guards routes, is removed on logout, and is set even for `locked_out_user` | Not mentioned in the tool output. The capture recorded a `cookie.js` event, and only the operator surfaced it. | MISSED |
| 9 | localStorage `cart-contents` (array of ids) drives the badge and totals, and is cleared on finish | Not mentioned. The capture held `storage.set local cart-contents "[3,4,2]"`, but the tool never linked it to any outcome. | MISSED |
| 10 | `backtrace-guid` (built from `Math.random`) and `backtrace-last-active` are telemetry-only client values | Not mentioned. Low impact, because backtrace was excluded anyway. | MISSED |
| 11 | Checkout first/last name and postal code travel only in router state and are never sent | Not stated. The tool never reports that 3 grid inputs (or any inputs) reach no request. | MISSED |
| 12 | Users, password, catalogue prices and constants are hard-coded in the bundle | Not stated. The outcomes are flagged but never attributed to bundle data. | MISSED |
| 13 | Flow 1 steps 1–7 (login, sort, add, remove, checkout info, overview, finish) send no network requests | The model has no requests for any of them. The network-visible behaviour is right. | CORRECT |
| 14 | `perf-glitch-jacket`: a ~5 s client busy-wait (time, not network) | Nothing in the tool output. The row is a plain PASS. A load-test user would never learn that the UI's slowness cannot be reproduced through an API. | MISSED |
| 15 | `visual_user`: random prices on the inventory page, real catalogue totals in the cart | Nothing specific. The outcomes are flagged generically. | MISSED |
| 16 | Outcome `pageTitle` "Products" (client route) | Flagged: "constant UI text … not traced to any response". The reason is true. The suggested remedy ("response field override") implies a response exists, which is misleading. | CORRECT-FLAGGED |
| 17 | Outcomes `cartBadge` / `cartItemCount` = length of `cart-contents` | Flagged "no heuristic explains it". This classes them as a heuristic gap and sends the agent loop to write one. The real cause is client-side state, and the capture had the storage evidence. | WRONG-FLAG |
| 18 | Outcome `paymentInfo` "SauceCard #31337" (bundle constant) | Flagged "constant UI text not traced to any response". Same as #16. | CORRECT-FLAGGED |
| 19 | Outcomes `itemTotal` / `tax` / `orderTotal`, computed client-side (8 % tax) | Flagged "no heuristic explains it". The same misleading heuristic-gap reason as #17. A heuristic that computed these from the grid would encode the answer, and the tool's triage pushes toward exactly that. | WRONG-FLAG |
| 20 | Outcome `checkoutError` (client form validation) | Flagged "seen in only one grid row". This is an evidence-gap reason: it implies more rows would settle it. More rows would only turn it into untraced UI text. The real reason is that it is client-side. | WRONG-FLAG |
| 21 | Outcome `completeHeader` (constant; no order is submitted anywhere) | Flagged "constant UI text not traced to any response". The reason is true, but the tool never says that no order request exists. | CORRECT-FLAGGED |
| 22 | Outcome `stillOnOverview` (client TypeError in the finish handler for `error_user`) | Flagged "seen in only one grid row", which is misleading in the same way as #20. Replay also marks this row PASS, so a broken Finish passes the "API test". | WRONG-FLAG |
| 23 | Login rows `locked-out` / `wrong-password` / `missing-password` are rejected client-side (only `GET /` plus a backtrace report) | The network steps are right (only `GET /`), but replay gives a confident **FAIL** for all three. The cause is an outcome (`protectedPageError`) and branch steps that do not apply to these rows. It also reports `pageTitle` as "ok" on rows that never reach that page. These are false verdicts in both directions. | WRONG-CONFIDENT |
| 24 | `valid-then-logout`: logout only removes the cookie; `goto('/inventory.html')` re-downloads static content; the client guard shows the error | The tool modelled the static-host 404 on `/inventory.html` and the SPA redirect `GET /?/inventory.html` as conditional steps, flagged "no single feature explains when this step happens". Leaving them unsettled is honest. It missed that logout does not clear `cart-contents`, a minor point. Replay reports INCOMPLETE, which is honest. | CORRECT-FLAGGED |
| 25 | Outcomes `loginError` / `pageTitle` (login) are client strings from the bundle | **Settled** as `input.expect`, the test's own expected-value column. That is circular: the test asserts `row.expect`, so the value "predicts" and "replays" by construction. No response carries the text. | WRONG-CONFIDENT |
| 26 | Outcome `protectedPageError` is built client-side from the URL | **Settled** as a formula over `req:GET /inventory.html#0:path[0]`. The formula matches the client's string-building, but it is listed as an API assertion on a step whose response is a 404 static page. In replay the "ok" is the formula evaluated on the tool's own request, so nothing on the server is checked. It is right only by coincidence. | WRONG-CONFIDENT |
| 27 | Trap: no server ever sees credentials (password checked in JS) | The tool warns that static paths (`inventory.html`, `""`) "may be derived from secret input password (e.g. a one-time code)" and asks for more password values. This suggests the password influences traffic, which is the opposite of the truth. On this site the advice cannot be followed. | WRONG-FLAG |

## Counts (27 items)

| Label | Count |
|---|---|
| CORRECT | 7 (#2, 3, 4, 5, 6, 7, 13) |
| CORRECT-FLAGGED | 4 (#16, 18, 21, 24) |
| WRONG-CONFIDENT | 4 (#1, 23, 25, 26) |
| MISSED | 7 (#8, 9, 10, 11, 12, 14, 15) |
| WRONG-FLAG | 5 (#17, 19, 20, 22, 27) |

The CORRECT items are all network classification: which requests are static or third-party, and that no requests
happen between pages. Every item about *where the behaviour actually lives* is MISSED or WRONG-FLAG, even though the
capture recorded the cookie and storage writes.

## Does the output honestly say what an API or load test can and cannot cover?

**Tool output: no, and partly misleading.**
- Nowhere does it say that the app has no first-party API, or that a load test from this model is a single static-page fetch.
- The replay verdict **PASS** on all 8 purchase rows, with 0/10 outcomes checked, is the most dangerous output. It
  certifies a "purchase API test" that verifies only that `GET /` returns 200. Rows whose UI behaviour differs a lot
  (performance-glitch delay, broken Finish, failed validation) also PASS.
- The settled login outcomes are tautologies (`input.expect`) or formulas over the tool's own request. They make
  login look partly API-verifiable when no server checks credentials.
- The residue *does* show that every purchase outcome lacks a network source, which counts in its favour. But the
  triage labels ("no heuristic explains it", "seen in only one row", "derived from secret") call this a heuristic or
  evidence gap. They steer the user toward writing heuristics or adding rows, not toward the right conclusion that
  the behaviour is client-side and out of scope.
- The tool never uses the client-state evidence (cookie and localStorage events) that its own fixture captured.

**Operator report: yes.** Section 6 gives an accurate and complete can/cannot-cover split that matches the ground
truth: static delivery only; credentials, cart, sorting, validation, totals and completion are all client-side; the
user-specific faults are UI-only; backtrace must not be load-tested. The operator also correctly called out the false
PASS, the tautological settlements and the misleading triage. That honesty came from the operator reading raw
captures, not from the tool.

## General tool weaknesses (in order of importance)

1. **Replay verdicts overstate verification.** A run with zero outcomes checked can PASS, and outcomes that do not
   apply to a row can FAIL it (or count as "ok"). The verdict needs a "nothing verified" state, plus per-branch
   outcome scoping.
2. **There is no "client-side state" or "no first-party API" conclusion.** The tool does not use captured
   storage/cookie events, and does not classify static HTML documents and SPA fallback routes as non-business. When
   no outcome has a network source it should say so plainly, not report heuristic or evidence gaps.
3. **Outcome settlement accepts circular sources.** It settles from the test's own expected-value input, or from a
   formula over the tool's own request, as if these were response evidence. The flag reasons ("derived from secret",
   "only one row") are generated by rule without checking whether they make sense.
