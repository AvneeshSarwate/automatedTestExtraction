# ho-b round-2 evaluation: trace-to-api v2 model vs sealed ground truth

Evaluator: independent. Sources: `_sealed/ho-b/GROUND_TRUTH.md`, `apps/ho-b/grid.json` (19 rows) and `apps/ho-b/test-results`
(raw `trace.zip` spot-checked), `operators-r2/ho-b/OPERATOR_REPORT.md`, `operators-r2/ho-b/out/FINAL_FILES.txt`, and the final
outputs `out/final/{model.json, report.md, residue.json, prediction.md, replay.md, replay.log}` plus `out/decisions.json`
(library v13, 76 runs, settled without `--allow-origin`).

The item list and labels are the same as round 1 (`eval/ho-b-EVAL.md`), so the two rounds can be compared directly.
Labels: C = CORRECT, CF = CORRECT-FLAGGED, WC = WRONG-CONFIDENT, M = MISSED, WF = WRONG-FLAG.

Scoring notes:
- The same generic-flag rule as round 1 applies. "No heuristic explains it" counts as CF when the value really needs a
  derivation the library lacks. It counts as WF when the value is a plain copy from traffic that the tool excluded or failed
  to capture.
- Items settled through `out/decisions.json` are marked **(dec)**. The operator picked each one from the candidate list the
  tool printed. Each is scored on the mechanism that ends up in the model. In round 1 the tool offered the same correct
  candidate, but nobody chose it, so those items were CF.

## Per-item scoring

| # | Ground-truth item | R1 | R2 | Round-2 evidence |
|---|---|---|---|---|
| 1 | 0.1/0.2 unauth 302 → `GET /login?next=` | C | C | Steps modeled; `query.next` constant per flow. |
| 2 | `fp_pre` pre-auth cookie | C | C | `cookieJar:fp_pre`. |
| 3 | Login `_csrf` (HMAC bound to fp_pre) | C | C | `resp:GET /login#0:html.input._csrf`. |
| 4 | Login hidden `next` | C | C | Constant per flow. |
| 5 | `username` / `password` | C | C | `input.username`, `input.password` (secret). |
| 6 | `fp_sess` session cookie | C | C | `cookieJar:fp_sess`. |
| 7 | Branch: multi-account user → select-account GET + POST | CF | C (dec) | GET is conditioned on `resp:POST /login#0:location.path[0] == "select-account"`; POST on the GET's status. This is the real traffic mechanism. |
| 8 | Constants on select-account steps | WF | C | Plain constants. The secret-derivation misflag from round 1 is gone. |
| 9 | select-account `_csrf` | C | C | `resp:GET /select-account#0:html.input._csrf`. |
| 10 | `accountId` = opaque id of the button labelled with accountCode | C | C | `pickButton(select-account HTML, input.accountCode)` (learned `submit-choice`). |
| 11 | `X-Device-Id` | C | C | `gen:uuid`, then correlated request to request. |
| 12 | `X-Request-Id` | C | C | `gen:hex:8`, tap-verified. |
| 13 | `X-CSRF-Token` = session CSRF | C | C | From the page's hidden `_csrf` (same token). |
| 14 | `Origin` header | C | C | `{baseUrl}`. |
| 15 | A1/A2 `q` | C | C | `input.originQuery` / `input.destQuery`. |
| 16 | A1 `kind` = mode → {sea,sea,air} | C | C | `label(input.mode; {AIR:air,FCL:sea,LCL:sea})` (learned `input-category-map` v2). |
| 17 | A2 `kind` (same transform) | CF | C (dec) | `req:GET /bff/v2/locations#0:query.kind`. Always equal to the A1 value, so the result is correct. |
| 18 | Location id = item whose `locode` == grid locode | WC | WC | Still `body$.items[0].id`, a positional pick. Not raised as review. The operator noticed it, but the tool did not flag it. |
| 19 | `Idempotency-Key` | C | C | `gen:uuid`, tap-verified. |
| 20 | A3 body shape (equipment vs cargo; DG object vs null) | CF | CF | Shape residue "6 shapes; no condition for 4". The 2 sub-shapes it did settle use coincidental conditions (`input.cargoValue in [...]` and `input.expectBooking == "ON_HOLD"`). Replay fell back to each row's UI shape. |
| 21 | A3 mode, incoterm, equipment, gross weight, volume | C | C | `input.*` (optional where the shape varies). |
| 22 | `cargoReadyDate` = today+2, skip weekend | WC | CF | Still `dateRule(+2d)`, but now emitted as a **review** item: "all runs on one day; weekday/business-day rules cannot be told apart; rerun on another day." The flag points the right way. |
| 23 | `unNumber` normalisation | C | C | `ensurePrefix(input.unNumber; UN)` (learned). |
| 24 | LCL `revenueTons` = round3(max(w/1000, v)) | WC | CF | Flagged unexplained. The grid now has heavy LCL rows that contradict the plain volume copy. It is a computed value, so the flag is honest. |
| 25 | AIR `chargeableWeightKg` | CF | CF | Flagged unexplained (computed). |
| 26 | A4 poll path + while PRICING | C | C | Correlated path; until `status=="PRICED"`. |
| 27 | Hold path `offerId` by service | C | C | `pickJson(offers, input.service)`. |
| 28 | `offerCarrier` outcome | C | C | `pickJson(..., carrier)`. |
| 29 | `offerTotal` outcome (USD format) | CF | CF | Flagged: unexplained / may be browser-computed. |
| 30 | Hold body `quoteRequestId` | C | C | Correlated. |
| 31 | `bookings/new?hold=` = hold response `holdId` | WF | WF | Still "no heuristic explains it". Spot check confirmed the hold response has `content.size:-1` in the trace (body lost). The evidence-gap diagnosis exists but never fires; the operator traced this to a null check against a `{text:null}` object. The flag still sends the operator to the heuristic loop. |
| 32 | `submissionId` | C | C | From bookings/new HTML. |
| 33 | Booking `_csrf`, `holdId` | C | C | From bookings/new HTML. |
| 34 | Branch: insurance yes → A7 | CF | C (dec) | `input.insurance == "yes"`. |
| 35 | A7 `holdId` | C | C | From bookings/new HTML. |
| 36 | A7 `insuredValue` = commas/whitespace stripped, decimals as typed | WC | WC | Still `numfmt(dec 2, no grouping)`. For `42,000` it sends `42000.00`, but the UI sent `42000`; predict passes only because the comparison is numeric-loose. Wrong mechanism. |
| 37 | `insurancePremium` outcome | CF | CF | Flagged unexplained / browser-computed. |
| 38 | `grandTotal` outcome | CF | CF | Same. |
| 39 | `insuranceQuoteId` (A7 id, or "" if not insured) | CF | **WC** | Now settled as `first(resp:insurance/quote.insuranceQuoteId \| input.cargoValue)`. The fallback gives "" only because uninsured rows have an empty `cargoValue` cell. An uninsured row with a value would send the cargo value as a quote id. This is a regression: a coincidental fallback source was accepted as settled. |
| 40 | A9 `cargoValue`: raw if insured, "" otherwise | WC | WC | `input.cargoValue`. Same coincidence (every uninsured grid row has an empty cell). |
| 41 | poNumber, consigneeName, goodsDescription | C | C | `input.*`. |
| 42 | `acceptTerms=on` | C | C | Constant. |
| 43 | `clientTz` = browser timezone | WC | WC | Constant `"America/New_York"`. The operator recognised it as an environment value; the tool did not. |
| 44 | A9 form shape (insurance / prepaid fields) | CF | CF | Shape residue "4 shapes; no condition for 2". The settled sub-shapes use value lists (`cardExpiry in [...]`, `cargoValue in [...]`) as stand-ins for "prepaid" and "insured". |
| 45 | PayGate iframe + `POST /v1/tokens` | CF | CF | Marked external, not replayed. Appropriate for a payment vendor. |
| 46 | `paymentToken`, `cardLast4` | WF | **CF** | Now "depends on non-replayed request POST …/v1/tokens#0", with the exact source expression. Correct triage. |
| 47 | Branch: Luhn-invalid → no booking POST | WC | WC | `POST /portal/bookings` is still conditioned on `input.expectBooking in [...]` (assertion column). |
| 48 | Branch: declined → 402, no confirmation/poll | WC | C (dec) | `GET /portal/bookings/{}` if POST status == 303, then the poll if that GET returns 200. Real traffic mechanism. |
| 49 | `paymentError` outcome | WC | WC | Still `"Your " + <HTML link path segment> + " number is incorrect."`, a coincidental template. |
| 50 | `bookingError` outcome | WC | WC | Same coincidental template. |
| 51 | Hidden S2S charge; single-use token; charge keyed by submissionId | M | M | Not mentioned. |
| 52 | Booking ref from 303 Location | C | C | `location.path[2]`. |
| 53 | A11 path from `data-booking-ref` | C | C | Correlated. |
| 54 | A11 poll until terminal | C | C | Until `terminal == "true"`. |
| 55 | A11 conditional GET `If-None-Match` → 304 | M | M | The trace does carry `If-None-Match: W/"…"` on later polls and 304 responses (spot-checked), but `model.json` has no `if-none-match` at all. Replay polls unconditionally. |
| 56 | `bookingStatus` | C | C | Terminal `statusLabel`. |
| 57 | bookingRef / bookingTotal / bookingPo / carrierRef | C | C | From the bookings API body and the server-rendered HTML. |
| 58 | B1 `q`, `status=""` | C | C | `input.shipmentRef`, constant. |
| 59 | B2 shipmentId = result-link href | C | C | `html.link.path[2]#1` (positional, but the search returns exactly one row). |
| 60 | B3 path from `data-shipment-id` | C | C | Correlated. |
| 61 | `shipmentStatus` outcome | C | C | Now `sentenceCase(milestones.status)`. This is a different source from the HTML label, but it gives the same value for all four seeded statuses. Acceptable. |
| 62 | `lastMilestone` outcome | CF | CF | Flagged unexplained / browser-composed. |
| 63 | Branch: non-PDF → client reject, no requests | WC | WC | The document POST is still conditioned on `input.expectDoc in ["ACCEPTED","REJECTED"]` (oracle column), not on the file type. The 2 doc-flow replay PASSes (the PNG rows) come from this oracle condition. |
| 64 | `documentError` outcome | CF | CF | "Constant UI text … not traced to any response". Accurate. |
| 65 | B4 docType, fileName, contentType | C | C | `input.*`, constant. |
| 66 | B4 `sha256`, `sizeBytes` | CF | CF | Flagged unexplained (computed in the client from the file bytes). |
| 67 | B5 presigned PUT: URL/headers from B4 response, body = file | WF | WF | Still classed as a vendor-style "external origin" and split into 4 steps, one per tenant path segment. The PUT is not linked to `upload.url`, and nothing says the app needs it. |
| 68 | Hidden dependency: finalize needs the object from B5 | M | M | Not detected. Replay finalize returns 409 `upload_missing` on every uploading row. |
| 69 | B6 `etag` = B5 response ETag header | WF | WF | Still "no heuristic explains it". The new "depends on non-replayed request" diagnosis fires for response-body sources (item 46) but not for this response-header source. |
| 70 | B6 path documentId | C | C | Correlated. |
| 71 | B7 poll path | C | C | Correlated. |
| 72 | B7 poll while SCANNING | WF | **C** | `until !(status == "SCANNING")` (learned `poll-leave-pending`). |
| 73 | `documentStatus` outcome | CF | **C** | `sentenceCase(final status)`. |
| 74 | `documentMessage` outcome | CF | **C** | `first(final reason \| "")`. |
| 75 | Static assets not replayed | C | C | `core.request.static`. |

## Counts

| Label | Round 1 (v1) | Round 2 (v2) |
|---|---|---|
| CORRECT | 39 | **47** |
| CORRECT-FLAGGED | 16 | **13** |
| WRONG-CONFIDENT | 11 | **9** |
| MISSED | 3 | **3** |
| WRONG-FLAG | 6 | **3** |
| **Total** | 75 | 75 |

Movement:
- **12 items improved.**
  - 7, 17, 34 and 48 were settled by operator decision. These were mostly CF before; 48 was WC.
  - 8 lost its secret-derivation misflag.
  - 22 is now flagged for review.
  - 24 is now honestly flagged.
  - 46 now has the right external-dependency reason.
  - 72, 73 and 74 are now correct, through new or improved heuristics.
- **1 item regressed.** Item 39 went from CF to WC: a coincidental fallback (`first(x | input.cargoValue)`) is now accepted as settled.
- Some WC improvements came from operator decisions, not from autonomous settlement. Without `decisions.json`, the tool would
  still list items 7, 17, 34 and 48 as "N conditions fit equally" (correct candidates present, so CF), and item 48 as WC
  (it would condition on the oracle column).

Leave-one-row-out predict reports 0 wrong again. All 9 remaining WC items pass predict.

## Learned heuristics (round 2)

`submit-choice`, `input-category-map` (v2), `ensure-prefix` and `poll-leave-pending` all express general mechanisms, and
none of their code has app-specific constants. One minor independence issue: the `input-category-map` fixtures copy this
app's literal mode/kind values (FCL/LCL/AIR → sea/air). Round 1's fixtures used renamed values. The v2 tightening (the map
must coarsen, and the output must not itself be an input) correctly removed the v1 SHADOWs. `poll-leave-pending` ships no
fixtures because the fixture format cannot express polls.

## Live replay

Result: **2 PASS, 36 FAIL of 38** (`out/final/replay.md`). Round 1 had 0 PASS, 28 FAIL and 2 INCOMPLETE of 30.

The failures come from the **tool**, not the environment. `replay.json` has no connection or timeout errors, and the server
answered every request.
- **Quote flow (19/19 FAIL).**
  - The hold id comes from a response body that Playwright's trace dropped. The tool did not diagnose this, its capture
    fixture cannot recover the body, and replay reused a stale recorded id. The result is a 404 on `bookings/new`, and every
    later step cascades.
  - The request body shape also cannot be decided for most rows.
  - The computed cargo fields are copied from the recording.
- **Document flow (17 FAIL).** The storage PUT is excluded as "external", and the tool does not detect the server-state
  dependency, so finalize returns 409. `sha256` and `sizeBytes` are also copied from the recording.
- **The 2 PASSes** are the client-rejected PNG rows. They pass because the skipped upload step is conditioned on an
  assertion-only column, not because a real mechanism was learned.

The lost response body is a trace-capture limitation. It still counts as a tool failure here: the tool has no fallback
capture, and it mislabels the gap as a missing heuristic.

## Three most important remaining tool weaknesses (general)

1. **Coincidental settlements still pass validation.** These include positional array picks, data-inferred decimal
   formatting, environment values treated as constants, outcome strings stitched from unrelated page fragments, fallback
   sources that only work because a grid cell is empty, and branch conditions on assertion-only columns. All are marked
   settled, and leave-one-out cannot catch them.
2. **Dependencies on uncaptured or excluded traffic are mis-triaged or missed.** The lost-response-body diagnosis never
   fires. Response-header sources from a non-replayed step get "no heuristic" instead of "external dependency". Server-state
   dependencies on a skipped step are not detected. Exclusion is decided per origin, with no way to say "this origin is
   first-party storage".
3. **No real model of conditional request structure or protocol headers.** Body shapes per row are undecidable or
   conditioned on value lists. Conditional-request headers that carry a previous response's validator are silently dropped.
   Replay therefore falls back to recorded templates and cannot reproduce load-relevant behaviour.
