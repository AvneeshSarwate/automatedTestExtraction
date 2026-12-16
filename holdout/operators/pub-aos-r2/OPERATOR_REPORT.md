# Operator report: trace-to-api on advantageonlineshopping.com (pub-aos, round 2)

Operator: team-side operator. I also acted as the "agent" in the improvement loop. Skill copy used:
`holdout/operators/pub-aos-r2/trace-to-api` (no other copy). App: the public practice store. I did not rerun the UI
suite. Inputs were the existing results only:
`holdout/apps/pub-aos/test-results` (account flow; its purchase runs failed and the engine excluded them) and
`holdout/apps/pub-aos/test-results-purchase` (purchase flow).

**Bottom line**
- Offline, the account flow is in good shape. 297/313 fields settle, leave-one-row-out shows **0 wrong**, and every step condition is settled once one operator decision is applied.
- The purchase flow settles 451/562 fields, but its prediction **cannot be scored**. Every held-out run takes a "novel" path, because the colour code in the add-to-cart URL turns each colour into a separate step.
- **No live replay passed.** All 3 replayed rows FAIL at the same place: `AccountCreateRequest` is borrowed from the UI run, so the server answers "User name already exists". This cannot be fixed with the current expression language (§5, §8).
- Every other sent step matched the UI's HTTP status (93/93 sent in the 3 intended replays). The replays then went on to log in, update accounts and place real orders as the old UI-run users.
- The loop added one heuristic, `learned.explain.xml-element-template`, which handles SOAP bodies. A second heuristic (Basic credentials) was rejected by the gate for a structural reason in the corpus scrubbing (§5, §8).

---

## 1. Commands run, with timings

All commands were run from `holdout/operators/pub-aos-r2` with `A=holdout/apps/pub-aos`. After the first overrun I ran
long commands under a 300 s watchdog (my own node wrapper, kept in the scratchpad).

| # | Command (abridged) | Wall time | Result |
|---|---|---|---|
| 1 | `t2a settle $A/test-results $A/test-results-purchase --out out/settle --grid $A/grid.json` | 1 m 44 s | 44 runs ingested, 27 used; 736/875 settled; residue 188 (baseline) |
| 2 | `t2a predict $A/test-results $A/test-results-purchase --out out/predict-baseline --grid …` | **stopped at 5 m 06 s** | no output: exceeded the 5-minute limit |
| 3 | `t2a predict $A/test-results --out out/predict-baseline-account --grid …` | 7 s | account: 0 wrong |
| 4 | `t2a predict $A/test-results-purchase --out out/predict-baseline-purchase --grid …` | **stopped at ~6 m 10 s** | no output. My first watchdog failed to kill it and I stopped it by hand, so it overran by ~70 s |
| 5 | `t2a explain … --item "account {row}\|POST /accountservice/ws/AccountLoginRequest#1\|body" --out out/explain/login1-body.json` | 1 m 49 s | evidence for the SOAP-body gap |
| 6 | dry-run settles with the candidate installed (my script, not a t2a command; it calls `loadLibrary({candidate})` + `settle`) | 2.8 s (account), 108 s (purchase) | showed the gain before gating |
| 7 | `npx tsx st.mts <candidate>` (my script: the engine's `selftest()` with the candidate installed) | ~2 s each | 36/36 and 40/40 fixtures pass |
| 8 | `t2a corpus add $A/test-results --case pub-aos-20261125 --grid $A/grid.json` | 8.7 s | 28 runs, secrets scrubbed (account only; see §5) |
| 9 | `t2a gate --candidate heuristics/learned/xml-element-template.ts --export heuristic --before core.explain.generated` | 37.8 s | **PASS** |
| 10 | `t2a accept --candidate …xml-element-template.ts … --rationale "…"` | 36.8 s | registry v10 |
| 11 | `t2a gate --candidate heuristics/learned/basic-credentials.ts --export heuristic --before core.explain.generated` | 37.8 s | **FAIL**: no GAIN (not accepted) |
| 12 | `t2a settle <both dirs> --out out/settle-final --grid … --decisions out/decisions.json` (first, with 4 decisions) | 1 m 49 s | one decision "no longer fits"; removed it |
| 13 | same, with the 3 remaining decisions (**final model**) | 1 m 45 s | 748/875 settled; residue 173 |
| 14 | `t2a predict $A/test-results --out out/predict-final-account --grid … --decisions …` | 7.4 s | account 0 wrong |
| 15 | `t2a predict <4-row purchase subset P01,P03,P04,P05 copied to scratchpad> --out out/predict-final-purchase-subset …` | 3 m 19 s | novel 8/8: nothing scorable |
| 16 | `curl` home page → 200; then `t2a replay --model out/settle-final/model.json --grid $A/grid.json --runs $A/test-results,$A/test-results-purchase --out out/replay-A01 --rows A01-us-direct-login` | 37.4 s | account FAIL; **also replayed A01 through the purchase flow** (tool bug, §8) |
| 17 | wait ≥ 60 s; `curl` → 200; `t2a replay --model out/settle-final/model-purchase-only.json … --runs $A/test-results-purchase --out out/replay-P01 --rows P01-us-safepay-speaker` | 23.5 s | FAIL |
| 18 | wait ≥ 60 s; `curl` → 200; same for `P03-uk-mastercredit-tablet` → `out/replay-P03` | 23.7 s | FAIL |
| 19 | `t2a explain $A/test-results-purchase --item "purchase {row}\|<outcome>\|orderNumber" --out out/explain/orderNumber.json` | 1 m 43 s | no related source found (§8) |

**Deviations from the brief, and why:**
- `predict` on both directories together could not finish within 5 minutes, so I ran it per directory. The folds are per flow, so the account result is the same as it would be from the combined run.
- Purchase predict did not finish even on its own directory. I then ran it on a 4-row subset, which turned out to be unscorable anyway.

**Live traffic:** 3 replay commands, all against advantageonlineshopping.com only, each preceded by a 200 check and spaced ≥ 60 s apart. Command 16 executed two flow×row combinations (A01 through account, plus an unintended A01 through purchase: 30 requests, mostly 400/404). I count that as 2 of the 4-row budget, so the total is **4 flow-row executions** (A01-account, A01-purchase (unintended), P01, P03).

---

## 2. Settle: totals, residue by category, flows and steps

**Final model** (`out/settle-final`, settled with `--grid` and `--decisions`). 44 runs were ingested. The engine excluded 17 failed runs automatically: 16 purchase runs in `test-results` and one A06 repeat. 27 runs were used.

| | Baseline (`out/settle`) | Final (`out/settle-final`) |
|---|---|---|
| Fields settled (all flows) | 736 / 875 | **748 / 875** |
| account: fields / outcomes / flagged step conditions | 291/313 · 6/10 · 1 | **297/313 · 6/10 · 0** |
| purchase: fields / outcomes / flagged step conditions | 445/562 · 0/14 · 13 | **451/562 · 0/14 · 11** |
| Residue items | 188 | **173** |

**Final residue by category** (using the SKILL.md triage table):

| Category | Items | What they are |
|---|---|---|
| excluded failed runs (info) | 17 | purchase runs in `test-results` plus one A06 repeat, all failed as described in the brief |
| **evidence**: seen in only one row / need ≥2 rows / N conditions fit equally / low-entropy | 101 (91 field + 10 branch) | Almost all are purchase add-to-cart steps that are split per colour (`…/color/DD3A5B`, `/55CDD5`, …), each seen in one row. Also `MostPopularComments` (1 row), and the catalog steps `all_data#1`, `products/{}`, `categories/{}/products`, where dozens of catalog-content conditions "fit equally" |
| **decision**: client-JS cookies | 22 | Google Analytics `_ga`, `_gid`, `_ga_*` set by page JavaScript. Operator decision: not part of the app; accept as flagged. They are harmless to copy and would ideally be excluded |
| **decision**: outcome computed in the browser / matches only test input | 18 | registeredUser, loggedInUser, accountName, updatedName, and all 14 purchase outcomes (see §8: `orderNumber` *is* in a response) |
| **decision**: value only in non-replayed traffic | 2 | orders `Transaction_MasterCredit_CardNumber` (coincidental match inside a CSS file) and `Shipping_Cost` (a client-computed total) |
| **heuristic gap**: no heuristic explains it | 12 | listed in §6 |

**Flows and steps (final)**

- **account** (11 runs, rows A01–A06, 28 replayed steps, 47 static/telemetry requests not replayed). The step sequence is: open store → GetAccountConfiguration, GetCountries → **AccountCreate** → AccountLogin#0 → carts#0 → AccountLogout#0 → AccountLogin#1 → AccountLogin#2 → carts#1 → GetAccountByIdNew / GetAddressesByAccountId / GetAccountPaymentPreferences → AccountUpdate → re-reads → AccountLogout#1.
  - All conditions are settled. `AccountLoginRequest#2` runs `if input.loginMode == "wrongFirst"`; that one is an operator decision.
- **purchase** (16 runs, rows P01–P08, 43 replayed steps, 63 not replayed). The step sequence is: register / login → catalog search → product → add to cart (one step per colour) → cart → GetAccountById → shippingcost → payment preferences → AddSafePayMethod `if input.saveSafePay == "yes"` (decision) or AddMasterCreditMethod `if input.paymentMethod == "MasterCredit"` (decision) → `POST orders/users/{}` → `DELETE carts/{}` → order history → logout.
  - Flow warning: "none of the 14 UI outcomes could be traced to a response".
  - 11 step conditions are still flagged: catalog steps, `MostPopularComments`, and the per-colour cart steps.

`out/decisions.json` holds the operator decisions I made:
- `account|AccountLoginRequest#2 → input.loginMode == "wrongFirst"`. In the grid `allowOffers=="no"` is always paired with `wrongFirst`, so the grid cannot separate them. The test code shows that the extra login comes from `loginMode`.
- `purchase|AddSafePayMethodRequest#0 → input.saveSafePay == "yes"`.
- `purchase|AddMasterCreditMethodRequest#0 → input.paymentMethod == "MasterCredit"`.

The engine accepted the purchase decisions even though they were hidden behind "…" in the residue text. A fourth decision, `FCC23D … → input.color == "YELLOW"`, was reported as "no longer fits the runs", so I removed it (§8).

---

## 3. Predict

| Run | Flow | Held-out runs | Novel | Fields ✓ / ✗ / ? | Steps ✓/✗/? | Outcomes ✓/✗/? |
|---|---|---|---|---|---|---|
| baseline (`out/predict-baseline-account`) | account | 11 | 0 | 3123 / **0** / 224 | 297/0/11 | 60/0/44 |
| **final** (`out/predict-final-account`) | account | 11 | 0 | 3183 / **0** / 164 | 308/0/0 | 60/0/44 |
| final, 4-row subset (`out/predict-final-purchase-subset`) | purchase | 8 | **8** | 0 / 0 / 0 | 0/0/0 | 0/0/0 |
| purchase, full directory | purchase | — | — | not run to completion (> 5 min, stopped twice) | | |

**Mispredictions: none.** No "wrong" values appeared in any predict that completed.

This does not prove the purchase model is correct. Purchase was never scored:
- The full run is too slow.
- In the subset every held-out run is "novel". Each row picks a different product and colour, and the colour is part of the step identity (`POST …/color/<hex>`), so no other row shares its path.

There is also one known *latent* misprediction that predict cannot see:
- orders `Transaction_TransactionDate` is settled as the **constant** `"25112026"`, because every UI run was captured on 2026-11-25. It is really today's date in ddMMyyyy form, also echoed by the shippingcost response.
- Replay on any other day will send a stale date. This is listed as a heuristic/library gap in §6.

---

## 4. Replay, per row

| Row | Flow | Verdict | Sent / modelled steps | Status matches | Outcomes checked ok | Main reasons |
|---|---|---|---|---|---|---|
| A01-us-direct-login | account | **FAIL** | 27/28 | 27/27 | 4/5 settled (accountCity ✗) | See below |
| A01-us-direct-login | purchase (unintended) | INCOMPLETE | 30/43 | n/a (no UI run) | 0/14 | The tool bug in §8 #3. Account inputs were pushed through the purchase flow; the AccountCreate/Login/carts requests got 400/404. Not a meaningful result |
| P01-us-safepay-speaker | purchase | **FAIL** | 32/43 (the rest are steps that P01's UI run did not take either) | 32/32 | 0 (none settled) | Same root cause: "User name already exists" |
| P03-uk-mastercredit-tablet | purchase | **FAIL** | 34/43 | 34/34 | 0 (none settled) | Same |

**A01 (account) reasons:**
- `AccountCreateRequest` body is flagged, so replay copied the UI run's body. The server answered `success=false`, "User name already exists".
- Every later call then acted on the **old UI-run user**. Those calls still succeeded, since replay also borrowed the flagged `carts#0` Authorization header and `AccountLogin#1` body.
- Outcome `accountCity`: the API gave "Cambridge" while the UI showed "Boston". The old user had already been updated to Cambridge by the UI run.
- The account outcomes that were settled all matched: country, updatedCity/Country/Phone.

**P01 and P03 reasons:**
- Both fail at AccountCreate in the same way as A01.
- Also borrowed: `carts#0` Authorization; the per-colour add-to-cart step (all of its path and query fields, single-row); shippingcost `seaddress.country` and `secustomerName`; and on P03 the AddMasterCredit body and several orders fields.
- **The order POST returned 200 on both rows**, so real orders were placed on the shared site under the old UI-run accounts.

In short, each replay is a correct API sequence for an *existing* user, plus a failed registration. The loop could not remove that one blocker (§5).

---

## 5. Improvement loop

**Triage first.** Most residue was evidence or decision items (§2). The real heuristic gap was that SOAP/XML request bodies were opaque: the engine splits JSON, form and multipart bodies into fields, but `text/xml` becomes one `body` string. Two things made this look like an evidence problem:
- Every such item carried the note "trace did not record some earlier response bodies … rerun".
- Yet fixture 1.1 is installed and the relevant responses were captured; I checked them with an ingest dump. So the note is misleading (§8).

Evidence: `out/explain/login1-body.json` plus direct inspection of ingested runs. A body looks like
`<AccountLoginRequest><email>…</email><loginPassword>«secret»</loginPassword><loginUser>aosa…</loginUser>`. Later bodies carry `<accountId>` (from earlier XML responses) and `<base64Token>Basic base64(user:password)</base64Token>`, which the client builds itself.

**Attempt 1: `learned.explain.xml-element-template` (ACCEPTED, registry v10)**
- **Mechanism (general):** an XML/SOAP body whose markup skeleton is the same in every run. Each element text ("slot") is explained separately, then the body is proposed as their concatenation. If any slot is unexplained, nothing is proposed. A slot may be explained by:
  - a constant;
  - a grid input;
  - `xmlText(doc; tag)`, a new registered fn: the text of the same-named element in an earlier XML response or request;
  - an earlier value through the core correlator, only for values of 6 characters or more, to avoid coincidences;
  - client-built Basic credentials;
  - a test-generated value, as a last resort.
- Fixtures: 3 (one positive, two negative: an unexplained slot, and a short flag that only coincides with an unrelated element).
- Precedence: `--before core.explain.generated` (low).
- **Gate showed:**
  - PASS. Fixtures 36/36.
  - GAIN 2 on the corpus case: `AccountLoginRequest#0|body` and `#2|body`.
  - CONFLICT 0, EXCLUDED 0, mispredictions 0→0 on all 4 cases.
  - SHADOW 6: six bodies already settled as "copy of the previous request's body" that the candidate would explain from first principles.
- **Why I approved (as operator):**
  - No conflicts and no new mispredictions.
  - The "after" explanations are right for this app: user id from the login response, password from the grid, credentials rebuilt.
  - The SHADOW items keep their existing answers, which are also valid.
  - The live (non-corpus) gain was larger: +6 account and +6 purchase fields (Logout, GetAccountById*, Addresses, PaymentPreferences, AddSafePay).
  - One fragility I accepted: `loginUser` is taken from the local part of the email `between(…; "<email>", "@")`. That holds by this test's design (email = username@domain).
- Gate report: `out/loop/gate1-report.md` (also `trace-to-api/heuristics/gate-reports/learned.explain.xml-element-template.{gate,accept}.md`).

**Attempt 2: `learned.explain.basic-credentials` (REJECTED by the gate, not accepted)**
- Mechanism: a field equal to `[Basic ]base64("<user>:<secret>")`. The user part comes from an earlier value or input; the secret part is a grid input, verified in memory via `--grid`.
- Dry run on the real traces: it settles `GET carts/{}#0 header.authorization` (the only flagged Authorization header; later ones copy it).
- **Gate showed:** fixtures 40/40, but **FAIL: GAIN 0**.
- Cause: `corpus add` replaces every `Basic <base64 containing a secret>` with the constant placeholder `Basic «secret:credentials»`, so no heuristic for secret-derived credentials can ever show a gain in the corpus. Nothing for the operator to approve.
- Note: attempt 1 imports this file's `proposeBasic` helper to explain `<base64Token>` slots. The file therefore stays in `heuristics/learned/` as an **unregistered helper module** that the accepted heuristic depends on.

**Attempt 3: not used.** The remaining gaps were:
- AccountCreate, which needs two generated values in one field (the expression language allows one);
- composite slots (`countryId = "<name>,<iso>"`, `expirationDate = expMonth+expYear`, `secustomerName = first+" "+last`, card number = constant prefix + input);
- the per-colour step split, and the purchase outcome tracing.

Each of these either needs an engine change (not allowed) or would show no gain, because the purchase runs cannot go into the corpus: `corpus add` and gate run predict, which takes over 5 minutes for purchase. So the corpus case contains only the account flow, and gates never see purchase.

Changes in the skill copy:
- `heuristics/learned/xml-element-template.ts` (accepted)
- `heuristics/learned/basic-credentials.ts` (rejected; helper)
- `heuristics/registry.json` (v10)
- `heuristics/CHANGELOG.md`
- `heuristics/gate-reports/*`
- `corpus/pub-aos-20261125/`

`engine/` and `heuristics/core/` were not modified.

---

## 6. Dynamic values and how the final model sources them

| Value | Where it is sent | How the model sources it |
|---|---|---|
| New username / email (test-generated per run) | AccountCreate body | **FLAGGED.** Two generated values in one opaque field, and a concat allows only one format-checked part, so replay borrows the recorded body (the root cause of every replay FAIL) |
| Username in later calls | Login bodies, Basic credentials | correlated: from the earlier request body (`between(req:AccountCreate#0:body…)`, `xmlText(req:Login#1:body; loginUser)`) or from `GetAccountById*` response `loginName` |
| Password / wrong password (secret) | Login bodies | `input.password` (verified in memory via `--grid`). `AccountLoginRequest#1` body is **FLAGGED**: depending on the row it carries `wrongPassword` or `password`, because steps are aligned by occurrence |
| User / account id | `carts/{id}` path, every SOAP `accountId`/`loginUser`, `orders/users/{id}`, history | correlated: `between(resp:AccountLoginRequest#0:raw; "<ns2:userId>")`, then `carts` response `body$.userId`, `xmlText(…accountId)` |
| Basic credentials `Basic base64(user:password)` | SOAP `<base64Token>` slots | settled (attempt 1): `"Basic " + b64(<username source> + ":" + input.password)` |
| same credentials | `Authorization` header on `carts#0` | **FLAGGED** (attempt 2 rejected by the gate); later requests copy `carts#0`'s header, so replay borrows the recorded one |
| JSESSIONID / cart `sessionId` | cookies, add-to-cart form, shippingcost | cookie jar; `resp:carts#0:body$.sessionId` / `setcookie.JSESSIONID` |
| Search term, address, city, state, postal code, phone, quantity, payment method, SafePay user/password, cardholder, CVV | catalog search, shippingcost, orders, AddSafePay | `input.*` (secrets via `--grid`) |
| Product id | product page, orders | keyed lookup `pickJson(search response; productName)`; orders take it from the cart response |
| Category id | category products | `resp:products/{}#0:body$.categoryId` |
| Colour hex | **add-to-cart URL path** | **FLAGGED (structural).** The hex is treated as part of the step id, so each colour is its own single-row step and replay borrows the path. Orders `hexColor` is correlated from the cart response |
| Add-to-cart quantity (query) | add-to-cart | **FLAGGED** (single-row steps; low-entropy for YELLOW) |
| Shipping country ISO code (`"uk"`) | shippingcost `seaddress.country` | **FLAGGED** (lookup of the country name in the countries list) |
| Customer name `first + " " + last` | shippingcost `secustomerName` (orders copy it) | **FLAGGED** (no "concat of two inputs" explainer) |
| Country id (numeric) | orders `Shipping_Address_CountryCode`, AccountUpdate `countryId` (`"<name>,<iso>"`) | **FLAGGED** |
| Card expiry `MMYYYY` | AddMasterCredit body, orders | **FLAGGED** (concat of `expMonth` + `expYear`) |
| Card number as sent to orders (constant 4-digit prefix + card input) | orders | **FLAGGED** (the engine reported a coincidental match inside `main.min.css`) |
| `Transaction_AccountNumber` | orders | **FLAGGED** |
| Order total `Shipping_Cost` | orders | **FLAGGED** (computed in the browser; found only in the later history response) |
| Transaction date `ddMMyyyy` | orders | **WRONGLY settled as constant** `"25112026"` (all runs on one day). Must be treated as today's date |
| AccountUpdate body (new first name / phone / city / country) | AccountUpdate | **FLAGGED** (composite `countryId` slot) |
| GA cookies `_ga`, `_gid`, `_ga_*` | most requests | derived from page JavaScript; flagged; harmless to omit |
| Outcomes (account) | | accountCity/Country, updatedCity/Country/Phone, loginError traced to SOAP response elements. Name outcomes and the logged-in user are flagged |
| Outcomes (purchase) | | none traced, including `orderNumber`, which literally equals orders response `body$.orderNumber` in 16/16 runs (§8) |

---

## 7. What an API / load test of these flows could and could not cover

**Could cover today:**
- The account call chain for an **existing** user: login, cart fetch, account / address / payment-preference reads, account update, logout.
- The purchase chain from login to order and order history for an existing user: catalog search, product lookup by name, cart read, shipping cost, SafePay add, order POST, cart delete.
- Correlation of user id, session id and SOAP credentials, with HTTP statuses and SOAP `success`/`reason` checks.
- Account read-back assertions (city / country / phone after update) and the wrong-password message.

**Could not cover (without manual work):**
- **Registration of fresh users.** Every replay re-sends the recorded username and fails. A load test would need a hand-written AccountCreate template, or a pre-seeded user pool.
- Choosing any product colour or quantity not seen in that exact row (add-to-cart path borrowed).
- MasterCredit card registration, and order bodies with the right expiry, country code, customer name and total, without hand-filling them.
- Any business assertion on the purchase result (order / tracking number, totals, paid-with). Only statuses are checked.
- Correct behaviour on another day (stale transaction date).
- Wrong-password-first rows: `Login#1` is borrowed.

**Load-testing note.** The skill's own rule (never load-test an environment you do not own) applies: this is a shared public practice site. Any load test belongs on a private AOS instance via `--base-url`. Even a functional replay creates real accounts and orders, so I kept it to 3 replay commands.

---

## 8. Doc and tool problems (most important first)

1. **Registration cannot be settled.** The expression language allows at most one generated or format-checked part per `concat`. There is also no reference to a sibling field of the same request, so a body containing a generated username *and* an email built from it can never be expressed.
   - Effect: every register-style flow is borrowed and fails live with "User name already exists".
   - Nothing in the docs warns about this limit.
2. **`replay --rows <id>` replays the row through every flow in the model.** In `engine/replay.ts`, the line `if (!flow.rows.includes(id) && !rows) continue;` skips the flow-membership check whenever `--rows` is given.
   - On a shared public site this sent ~30 unintended requests with wrong inputs, reported as INCOMPLETE.
   - My workaround: split `model.json` per flow (`out/settle-final/model-*-only.json`).
3. **Plaintext secrets in settle / replay outputs.** `model.json`, `report.md`, `residue.json` and `replay.json` contained grid passwords, SafePay passwords, card numbers, CVVs and Basic tokens, mostly in `samples` of opaque XML bodies and in replay request logs.
   - This contradicts "kept in memory only".
   - I redacted 683 occurrences after the fact (samples and reason text only; no executable expression was touched).
4. **Performance blocks the documented workflow.** Purchase settle takes ~105 s. `predict` with both dirs, or with the purchase dir alone, exceeds 5 minutes (stopped twice). `explain` re-settles everything (~110 s per item). As a result:
   - The purchase runs could not go into the corpus (corpus add and gate run predict), so gates never see the purchase flow.
   - There is no `--flow` / `--rows` option for settle, predict or explain.
5. **Misleading residue note.** Every "no heuristic explains it" item says "the trace did not record some earlier response bodies … rerun", even with capture fixture 1.1 and all relevant responses captured. Following the triage table would have sent me to rerun the grid, which was forbidden here and would not have helped. The real cause was XML bodies not being decomposed.
6. **Corpus scrubbing defeats gating of secret-derived values.**
   - `Basic <secret>` becomes a constant placeholder, so a credential heuristic can never show GAIN (attempt 2) and the gate FAILs by construction.
   - The placeholder also shows up as a fake *constant* in SHADOW lines.
   - The docs (and the TOTP example) suggest `--grid` makes secret-derived values verifiable; that does not hold in the corpus.
7. **Path segments that carry values become step identity.** The colour hex in `/carts/{}/product/{}/color/<hex>` splits add-to-cart into 7 single-row steps. Consequences:
   - Purchase predict is entirely "novel" and unscorable.
   - The docs' advice ("add a second row for that path") would need ≥2 rows per colour and product.
8. **Truncated candidate lists.** "N different conditions fit equally (… | …)" is cut off in report, residue and model. An operator cannot see which conditions are valid decisions, yet `decisions.json` requires the text "exactly as listed". My hidden-but-true decisions (`paymentMethod`, `saveSafePay`) were accepted. `input.color == "YELLOW"` for the YELLOW step was rejected with "no longer fits the runs" and no explanation.
9. **Coincidental catalog conditions.** The public catalog's large `all_data` response, whose content changed between runs, produced dozens of equally fitting conditions for catalog and payment steps. No exclusion or penalty exists for features of very large documents.
10. **Same-day captures settle dates as constants.** `Transaction_TransactionDate` (ddMMyyyy) became a constant. There is no ddMMyyyy clock format, and the docs do not advise spreading grid runs across days.
11. **Purchase outcomes not traced.** `orderNumber` equals the orders response `body$.orderNumber` in 16/16 runs, and the response arrives 0.2–0.5 s before the outcome is read. Even so, `explain` lists no related source and the flow warns that "none of the 14 outcomes" are traceable. This looks like an outcome-anchoring bug.
12. **Occurrence-based alignment.** `AccountLoginRequest#1` is the wrong-password attempt in some rows and the real login in others, which leaves its body unexplainable. Steps are not aligned by `cap.step`.
13. **Smaller issues:**
    - `settle` exits with code 2 whenever residue exists (undocumented).
    - `findRunDirs` ignores symlinked run directories, and predict then silently "wrote prediction.md" with zero runs.
    - There is no CLI way to dry-run settle or selftest with a candidate before gating; I wrote two small scripts.
    - A learned heuristic can import an unregistered module (attempt 1 → attempt 2's helper) without the gate noticing.

---

## Files

**FINAL:**
- `OPERATOR_REPORT.md` (this file)
- `out/settle-final/model.json`, `report.md`, `residue.json`: the final model (secrets redacted in samples)
- `out/settle-final/model-account-only.json`, `model-purchase-only.json`: per-flow splits used for replay (workaround for §8 #2)
- `out/decisions.json`
- `out/predict-final-account/`, `out/predict-final-purchase-subset/`: the subset run is not scorable
- `out/replay-A01/`, `out/replay-P01/`, `out/replay-P03/`, with `*.log`
- `out/loop/gate1-report.md` (accepted), `out/loop/gate2-report.md` (rejected), plus gate/accept/corpus logs
- Skill copy: `heuristics/learned/xml-element-template.ts`, registry v10, `corpus/pub-aos-20261125/`

**Superseded / intermediate:**
- `out/settle/` (baseline)
- `out/predict-baseline-account/`
- `out/predict-baseline*.log` (two runs aborted at the 5-minute limit; `out/predict-baseline/` is empty)
- `out/explain/*`
- `out/settle-final.log` (covers the final run)
