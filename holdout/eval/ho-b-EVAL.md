# ho-b evaluation: trace-to-api model vs sealed ground truth

Evaluator: independent. Sources: `_sealed/ho-b/GROUND_TRUTH.md`, `apps/ho-b/server.mjs` and `grid.json` (to check claims),
`operators/ho-b/OPERATOR_REPORT.md`, and the final outputs in `operators/ho-b/out/final/` (model.json, report.md,
residue.json, prediction.md, replay.md). The operator's report says these are final (library v8, 15 rows, 60 runs).

Labels: C = CORRECT, CF = CORRECT-FLAGGED, WC = WRONG-CONFIDENT, M = MISSED, WF = WRONG-FLAG.

Scoring rule for generic flags: "no heuristic explains it" counts as CF when the value really needs a derivation the
library lacks, for example a computed number or a currency format. It counts as WF when the value is a plain copy of a
request or response the tool itself excluded or failed to capture. In those cases the flag sends the operator to the
heuristic loop, which is the wrong fix.

## Per-item scoring

| # | Ground-truth item | Label | Evidence |
|---|---|---|---|
| 1 | 0.1/0.2 unauth 302 → `GET /login?next=` | C | Steps modeled; `query.next` is constant per flow. In each flow it is fixed by the start path, so this is right. |
| 2 | `fp_pre` pre-auth cookie | C | `cookieJar:fp_pre`. |
| 3 | Login `_csrf` (HMAC bound to fp_pre) | C | `resp:GET /login#0:html.input._csrf`. |
| 4 | Login hidden `next` | C | Constant per flow (echo of the start path). |
| 5 | `username` / `password` | C | `input.username`, `input.password` (secret). |
| 6 | `fp_sess` session cookie (rotation at login) | C | `cookieJar:fp_sess` on all later steps. |
| 7 | Branch: multi-account user → select-account GET + POST | CF | Flagged: "5 conditions fit". The candidates include the right one (the login 302 Location is `/select-account`) and `accountCode in [GLX,INI]`, along with coincidental ones (`shipmentRef in [...]`). Replay followed the UI run. |
| 8 | Constants on select-account steps (path, next, content-type) | WF | Flagged as "may be derived from secret input password (e.g. one-time code)". They are plain constants. The secret-derivation guard misfires whenever only one user takes a path. |
| 9 | select-account `_csrf` (session CSRF) | C | `resp:GET /select-account#0:html.input._csrf`. |
| 10 | `accountId` = opaque id of the button labelled with grid accountCode | C | `pickChoice(select-account HTML, input.accountCode)`, from the new learned heuristic. This is the real mechanism. |
| 11 | `X-Device-Id` (localStorage uuid, one per browser context, reused) | C | `gen:uuid` on the first BFF call, then correlated request-to-request. |
| 12 | `X-Request-Id` (8 random bytes hex per request) | C | `gen:hex:8`, tap-verified. |
| 13 | `X-CSRF-Token` = session CSRF token (meta) | C | Sourced from the hidden `_csrf` on the same page. This is the same session token, so the mechanism is right. |
| 14 | `Origin` header | C | `{baseUrl}`. |
| 15 | A1/A2 `q` = originQuery / destQuery (trimmed) | C | `input.originQuery`, `input.destQuery`. No grid value has whitespace, so the missing trim is not tested. |
| 16 | A1 `kind` = mode→{sea,sea,air} | C | `mapInput(input.mode; {AIR:air,FCL:sea,LCL:sea})`. |
| 17 | A2 `kind` (same transform) | CF | Flagged with "3 competing explanations", best guess the A1 response item kind. Replay copied recorded values. The real transform is among the candidates. |
| 18 | Origin/destination location id = item whose `locode` == grid locode | WC | Settled as `items[0].id`. It holds only because the chosen suggestion was first in every run. A query that returns several matches in a different order would send the wrong id. The operator noticed this, but the model still marks it settled. |
| 19 | `Idempotency-Key` (uuid per click) | C | `gen:uuid`, tap-verified. |
| 20 | A3 body shape: `equipment[]` (FCL) vs `cargo{}` (LCL/AIR); `dangerousGoods` object vs null | CF | Shape residue "6 shapes — replay needs a rule". The reason points the right way, but there is no remedy, and replay sent the FCL template to every row (9 rows got 422). |
| 21 | A3 mode, incoterm, equipment type/quantity, grossWeightKg, volumeCbm | C | Each is `input.*` (optional where the shape varies). |
| 22 | `cargoReadyDate` = today+2 days, then skip Sat/Sun | WC | Settled as `dateRule(clock, +2d)`. The weekend skip is missing. It is right only because the runs fell on a Tuesday. Replayed on a Thursday or Friday it would send a weekend date, which differs from the UI value. |
| 23 | `unNumber` normalisation (prefix UN to 4 digits) | C | `ensurePrefix(input.unNumber, "UN")`. It also trims and uppercase-matches the prefix, which is close enough to the real normalisation. |
| 24 | LCL `revenueTons` = round3(max(weight/1000, volume)) | WC | Settled as `input.volumeCbm`. Every LCL row has volume > weight/1000. A heavy, dense LCL row would get 422 from the server-side recomputation. |
| 25 | AIR `chargeableWeightKg` = ceil(max(w, v·167)·2)/2 | CF | Flagged as unexplained. It is a computed value, so the flag is honest. |
| 26 | A4 poll: path = quoteRequestId; repeat while PRICING | C | Path is correlated; poll "until status == PRICED". |
| 27 | Hold path `offerId` = offer whose `service` == grid service | C | `pickJson(offers, input.service)`. |
| 28 | `offerCarrier` outcome | C | `pickJson(..., field carrier)`. |
| 29 | `offerTotal` outcome (USD format of totalMinor) | CF | Flagged as unexplained. A currency-format derivation is missing. |
| 30 | Hold body `quoteRequestId` | C | Correlated to the same value. |
| 31 | `GET /portal/bookings/new?hold=` = hold response `holdId`/`bookingUrl` | WF | Flagged as "no heuristic explains it". The real cause is that the hold response body was not captured (navigation follows immediately). The flag points to the heuristic loop, not the capture gap. Replay reused a stale hold: 404, and the whole booking chain cascaded into failure. |
| 32 | `submissionId` (single-use, server-rendered) | C | `resp:GET /portal/bookings/new:html.input.submissionId`. |
| 33 | Booking `_csrf`, `holdId` hidden fields | C | Correlated from the bookings/new HTML. |
| 34 | Branch: insurance yes → A7 call | CF | Flagged: 2 conditions (`insurance=="yes"` vs `cargoValue in [...]`). The right one is a candidate. |
| 35 | A7 `holdId` | C | Correlated from bookings/new HTML (same value as `data-hold-id`). |
| 36 | A7 `insuredValue` = cargoValue with commas and whitespace removed, typed decimals kept | WC | Settled as `numfmt(dec 2, no grouping)`. Replay sends `42000.00` where the UI sent `42000`. It "verifies" only because the comparison is numeric-loose. The number of decimals is inferred from the data: with integer-only training rows it rounded `12,750.50` to `12751` (baseline misprediction), and an input with 3 or more decimals would round again. Wrong mechanism. |
| 37 | `insurancePremium` outcome | CF | Flagged as unexplained (needs a currency format of `premiumMinor`). |
| 38 | `grandTotal` outcome (freight + premium, client-side) | CF | Flagged as unexplained. |
| 39 | `insuranceQuoteId` (from A7, or "" when not insured) | CF | Flagged. The operator correctly identified a conditional correlation that the expression language cannot express. |
| 40 | A9 `cargoValue`: raw typed value for insured rows, "" otherwise | WC | Settled as `input.cargoValue`. It is right only because non-insured rows have an empty grid cell. The operator's r15 experiment showed the failure (predicted `5,000`, UI sent `""`). |
| 41 | A9 poNumber, consigneeName, goodsDescription | C | `input.*`. |
| 42 | `acceptTerms=on` | C | Constant. |
| 43 | `clientTz` = browser timezone | WC | Settled as the constant `"America/New_York"`, which is the test machine's timezone. The server does not validate it, so the impact is low, but it is mislabeled as an app constant. |
| 44 | A9 form shape (insurance fields; prepaid paymentToken/cardLast4) | CF | Shape residue "4 shapes". The reason is right; no remedy. |
| 45 | PayGate iframe load + `POST /v1/tokens` (card normalisation, exp month/year, muid, sid, constant pk) | CF | Listed as "external origin, not replayed". It is a third-party payment vendor, so the reason is appropriate. The operator chose not to allow it. The card-field transforms are therefore not modeled, which is acceptable for a vendor call. |
| 46 | `paymentToken`, `cardLast4` (from the tokens response) | WF | Flagged as "no heuristic explains it". They are a plain correlation from a step the tool itself excluded, and the tool did not say "depends on non-replayed request". |
| 47 | Branch: Luhn-invalid card → 402 on tokens, no booking POST | WC | `POST /portal/bookings` is conditioned on `input.expectBooking in [...]`, an assertion-only oracle column. It is right for these rows but has no real mechanism (it cannot be reproduced without knowing the expected outcome). |
| 48 | Branch: declined card → 402 HTML, no confirmation/poll | WC | Same: `GET /portal/bookings/{}` and the poll are conditioned on `expectBooking`. Status 402 is recorded, but the condition is an oracle column. |
| 49 | `paymentError` outcome = 402 body `error.message` | WC | Settled as `"Your " + <some HTML link path segment> + " number is incorrect."`. The word is pulled from an unrelated link by coincidence. |
| 50 | `bookingError` outcome = "Payment failed: " + charge message | WC | Same coincidental template. |
| 51 | Hidden server-to-server charge: token single-use; the charge is keyed by submissionId | M | Not mentioned. Nothing in the model notes that a token cannot be reused or that the booking depends on vendor state. |
| 52 | Booking ref path from the 303 Location | C | `resp:POST /portal/bookings:location.path[2]`. |
| 53 | A11 path from `data-booking-ref` | C | Correlated. |
| 54 | A11 poll until terminal | C | "until body.terminal == true". |
| 55 | A11 conditional GET: `If-None-Match` = last ETag → 304 | M | `if-none-match` is not in the model at all. Replay would send no conditional header (a different load profile; 304s are never exercised). |
| 56 | `bookingStatus` (Confirmed / On hold / Pending credit review, all server-decided) | C | `statusLabel` of the terminal poll response. |
| 57 | `bookingRef`, `bookingTotal`, `bookingPo`, `carrierRef` outcomes | C | From the bookings API body and the server-rendered HTML. |
| 58 | B1 search `q` = shipmentRef, `status` = "" | C | `input.shipmentRef`, constant "". |
| 59 | B2 shipmentId = href of the result link whose text == ref | C | Settled as a positional link (`html.link.path[2]#1`). Exact-ref search returns exactly one row, so this is structurally right here. It is brittle if the page layout changes (noted, not penalised). |
| 60 | B3 milestones path from `data-shipment-id` | C | Correlated. |
| 61 | `shipmentStatus` outcome | C | Extracted from the server-rendered HTML. |
| 62 | `lastMilestone` outcome (client-composed) | CF | Flagged as unexplained. |
| 63 | Branch: non-PDF file → client-side reject, no requests | WC | Doc steps are conditioned on `input.expectDoc in [...]` (oracle column), not on the file type or name. |
| 64 | `documentError` outcome (client text) | CF | Flagged: "constant UI text not traced to any response". This is accurate. |
| 65 | B4 docType, fileName, contentType | C | `input.docType`, `input.docFileName`, constant. |
| 66 | B4 `sha256`, `sizeBytes` (client-computed from file bytes) | CF | Flagged as unexplained. The file bytes are not a grid input. The operator classified them correctly. |
| 67 | B5 presigned PUT: URL and headers verbatim from the B4 response; body = file | WF | Treated as an optional "external origin" side call, split into one step per tenant path. The URL is not linked to the B4 `upload.url`. With the origin allowed, the residue grew and the file body stayed unexplained. App storage looked to the tool like a vendor call. |
| 68 | Hidden dependency: finalize requires the object to exist (server state set by B5) | M | Nothing flags it. Replay skipped B5, and finalize returned 409 for every uploading row. |
| 69 | B6 `etag` = B5 response ETag header | WF | Flagged as "no heuristic explains it", although `explain` found it equals the excluded PUT's response header. The real problem is a dependency on a non-replayed step. |
| 70 | B6 path documentId | C | Correlated. |
| 71 | B7 poll path | C | Correlated (same value as `links.self`). |
| 72 | B7 poll: repeat while status == SCANNING | WF | Flagged as "no response field marks the final attempt". Such a field exists (status moves away from SCANNING); the stop rule is a "not equal" condition with two terminal values. |
| 73 | `documentStatus` outcome | CF | Flagged as unexplained (mapping of the final status). |
| 74 | `documentMessage` outcome | CF | Flagged as unexplained (final reason or ""). |
| 75 | Static assets (constant build id) not replayed | C | All classified `core.request.static`. |

## Counts

| Label | Count |
|---|---|
| CORRECT | 39 |
| CORRECT-FLAGGED | 16 |
| WRONG-CONFIDENT | 11 |
| MISSED | 3 |
| WRONG-FLAG | 6 |
| **Total** | **75** |

Leave-one-row-out predict reports 0 wrong. The 11 WRONG-CONFIDENT items all pass predict because the training data
never contradicts them. Predict cannot detect this class of error.

## Learned heuristics added by the operator

Files new relative to the original library: `labelled-choice.ts`, `category-map.ts`, `canonical-prefix.ts`.
(`edge-infrastructure`, `keyed-lookup`, `number-format` and `relative-date` came from the original library.)

- **labelled-choice**: general. It picks the opaque value of a button or radio by a whole-token match of a grid input
  in its label. This applies to account, plan and tenant pickers anywhere. It refuses ambiguous or absent matches and
  requires at least 2 options. Its fixtures include a generic radio case. Not overfit.
- **canonical-prefix**: general (identifier schemes such as UN numbers, ticket keys, invoice prefixes). It requires
  evidence of both cases. It is narrow: it does not handle wider normalisation (removing inner whitespace,
  upper-casing the body). Not overfit.
- **category-map**: the pattern (a many-to-one enum table on a categorical input) is general. It is risky because the
  table is learned from co-occurrence. v1 and v2 failed the gate on grid-pairing coincidences, and v3 still SHADOWs
  in another corpus case. Its fixtures use renamed values that mirror this app's transport-mode case, but the code has
  no app-specific constants. Verdict: general, but prone to coincidence, and correctly kept at low precedence. Also, the
  file says `version: 2` while the operator reports v3 (bookkeeping mismatch).

None of the three encodes app-specific names, paths or values.

## Live replay

Result: **0 PASS, 28 FAIL, 2 INCOMPLETE of 30** (`out/final/replay.md`), against a live local server.

The failures come from the **tool**, not the environment:
- LCL/AIR quote rows: 422 on quote creation. The tool has no body-shape selection and sent the FCL template to every row.
- FCL quote rows: 404 on the booking page. The hold id comes from a response body the instrumentation did not capture,
  so replay reused a stale recorded id, and everything after it failed.
- Upload rows: 409 on finalize. The storage PUT was excluded as "external", and the tool did not detect that a later
  step depends on it through server state.
- The 2 INCOMPLETE rows are the client-rejected path. Replay followed the UI run because the branch is unsettled.

The server ran correctly; no failure traces to ports, timing or environment. One partly operator-driven factor: the
decision not to allow the second origin. That decision was defensible for the payment vendor, but the tool forces one
yes/no decision per origin even when the origin also serves required app storage.

## Three most important tool weaknesses (general)

1. **Coincidental settlements pass validation.** Positional array picks, an input standing in for a computed
   max/derived value, a calendar offset without its business-day rule, decimals inferred from the data, an
   environment value treated as a constant, outcome strings stitched from unrelated page fragments, and branch
   conditions on assertion-only columns. All are marked settled, and leave-one-out cannot catch them because the
   training data never contradicts them.
2. **No model of conditional structure.** The tool cannot choose a request body shape per row, cannot express "a
   correlated value, or empty when the source step did not run", and cannot express "poll while status equals X". So
   any flow whose request structure varies with the inputs replays with one fixed template.
3. **Dependencies on excluded or uncaptured traffic are mislabeled as heuristic gaps.** Values copied from a request
   that was not replayed (another origin), or from a response body the instrumentation lost, are reported as "no
   heuristic explains it". Server-state dependencies on a skipped step are not detected at all. The triage then points
   to the wrong fix, and replay fails later in the chain.
