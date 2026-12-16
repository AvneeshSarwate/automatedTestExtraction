# Operator report: trace-to-api on ho-b (FreightPoint portal, build 2026.11.3)

Skill copy: `holdout/operators-r2/ho-b/trace-to-api`. App: `holdout/apps/ho-b`. Outputs: `holdout/operators-r2/ho-b/out/`.
**The final files are in `out/final/`** (`model.json`, `report.md`, `residue.json`, `prediction.*`, `replay.*`) and `out/decisions.json`. `out/FINAL_FILES.txt` lists which outputs are final and which are experiments.

I did not read the app's source. I looked at `tests/`, `grid.json`, `playwright.config.ts`, `package.json` and `test-results/`, including the raw `trace.zip` network entries inside test-results.

**Headline:** settle covers 203/211 fields and leaves 16 residue items. Predict shows **0 wrong**. Live replay shows **2 PASS and 36 FAIL** out of 38 row-replays. The failures have two causes, and neither is a heuristic gap:
1. In the quote flow, the hold id comes from a response body that Playwright's trace drops in about 55% of runs. This is a persistent evidence gap.
2. In the document flow, the upload goes to a non-replayed external object store, so finalize returns 409.

---

## 1. Commands and wall-clock times

All `t2a` commands were run from `holdout/operators-r2/ho-b` as `trace-to-api/bin/t2a.mjs …`, with `A=../../apps/ho-b`. `npm install` was not needed because `node_modules` was already present in the copy.

| # | Command | Wall-clock |
|---|---|---|
| 1 | `T2A_APP_VERSION=2026.11.3 npx playwright test --repeat-each=2` (in app dir; webServer started by Playwright) → 76 passed | 63 s |
| 2 | `t2a settle $A/test-results --out out/settle1 --grid $A/grid.json` (baseline, library v9) | 1 s |
| 3 | `t2a predict $A/test-results --out out/settle1 --grid $A/grid.json` | 5 s |
| 4 | `node server.mjs` started in the background (PID 24740), healthz OK on 4711 (it also listens on 4712) | – |
| 5 | `t2a replay --model out/settle1/model.json --grid $A/grid.json --runs $A/test-results --out out/settle1` | 136 s |
| 6 | `t2a explain … --item "<id>" --out out/explain/*.json` (5 items) | ~1–2 s each |
| 7 | `t2a settle … --out out/settle2 --allow-origin http://127.0.0.1:4712 --decisions out/decisions.json` (experiment) | 1 s |
| 8 | Stopped server (kill 24740). Diagnostic rerun: `npx playwright test tests/quote-and-book.spec.ts --repeat-each=2 --workers=1 --output out/rerun-quote-results` | 183 s |
| 9 | `t2a corpus add $A/test-results --case ho-b-20261124 --grid $A/grid.json --decisions out/decisions.json` | 7 s |
| 10 | `t2a gate --candidate heuristics/learned/submit-choice.ts --export heuristic --before core.explain.generated` | 35 s |
| 11 | `t2a accept … submit-choice.ts …` | 35 s |
| 12 | `t2a gate … input-category-map.ts` (v1) | 35 s |
| 13 | `t2a gate … input-category-map.ts` (v2, tightened) | 34 s |
| 14 | `t2a accept … input-category-map.ts …` | 34 s |
| 15 | `t2a gate … ensure-prefix.ts …` | 35 s |
| 16 | `t2a accept … ensure-prefix.ts …` | 37 s |
| 17 | `t2a gate --candidate heuristics/learned/poll-leave-pending.ts --export heuristic` | 36 s |
| 18 | `t2a accept … poll-leave-pending.ts …` | 35 s |
| 19 | `t2a selftest` → 39/39 fixtures pass | ~2 s |
| 20 | **`t2a settle $A/test-results --out out/final --grid $A/grid.json --decisions out/decisions.json`** | 1 s |
| 21 | **`t2a predict $A/test-results --out out/final --grid $A/grid.json --decisions out/decisions.json`** | 6 s |
| 22 | Restarted `node server.mjs` (PID 27305). **`t2a replay --model out/final/model.json --grid $A/grid.json --runs $A/test-results --out out/final`** | 31 s |
| 23 | Experiment: settle + replay with `--allow-origin http://127.0.0.1:4712` into `out/exp-allow-origin` | 2 s + 30 s |
| 24 | Stopped server by PID (`kill 27305`). Port 4711 confirmed free. | – |

No command came close to 5 minutes. Gates were run one at a time.

**Change log (everything I modified):**
- `grid.json` is unchanged. No grid rows were added.
- Added `out/decisions.json`: 9 branch choices and 1 field choice, all taken from the verified candidates listed in the residue (see §2).
- Added four learned heuristics in `trace-to-api/heuristics/learned/`: `submit-choice.ts`, `input-category-map.ts`, `ensure-prefix.ts`, `poll-leave-pending.ts`. All four were accepted, taking the registry from v9 to v13. `accept` updated `heuristics/CHANGELOG.md`, the gate reports and the goldens.
- Added the corpus case `corpus/ho-b-20261124` (76 runs, secrets scrubbed by the tool).
- `engine/` and `heuristics/core/` were not modified.

## 2. Settle totals, residue by category, flows and steps

| | Baseline (`out/settle1`, v9) | **Final (`out/final`, v13 + decisions)** |
|---|---|---|
| Runs / flows | 76 / 2 | 76 / 2 |
| Fields settled | 198/211 | **203/211** |
| Residue items | 31 | **16** |

**Flows:**
- `quote and book shipment {row}`: 38 runs, 16 steps. Two of them poll: `GET /bff/v2/quote-requests/{}` runs until `status=="PRICED"`, and `GET /bff/v2/bookings/{}` runs until `terminal=="true"`.
- `track shipment and upload document {row}`: 38 runs, 12 steps. One poll: `GET /bff/v2/documents/{}` runs until the status is no longer `"SCANNING"`.
- Not replayed: static assets, plus the external origin `http://127.0.0.1:4712`. That origin serves the card iframe at `/elements/v1/card`, card tokenisation at `/v1/tokens`, and object-store PUTs at `/store/fp-docs/...`.

**How the baseline residue (31 items) was handled:**

| Category | Items | Action |
|---|---|---|
| evidence / decision: "N conditions fit equally" | 9 branches | **decision**. I chose the traffic-based condition every time: the login redirect for select-account, the HTTP status of the previous step for chained steps, and `input.insurance=="yes"` for the insurance quote. The alternatives are equal by design: `accountCode` exists only for multi-account users, and `cargoValue` only when insurance is chosen. So new grid rows cannot separate them without making the inputs inconsistent. |
| evidence: low-entropy competing explanations | 1 (`locations#1 query.kind`) | **decision**: `req:GET /bff/v2/locations#0:query.kind` |
| heuristic gap | `form.accountId` ×2, `locations#0 query.kind`, `dangerousGoods.unNumber`, document `<poll>` | Fixed by 4 learned heuristics (§5). |
| decision: external origin | `cardLast4`, `paymentToken` | **Not allowed.** I treat 127.0.0.1:4712 as a vendor (payment tokenizer and object store). The experiment in §4 shows that allowing it does not help. Accepted as flagged. |
| evidence: trace did not record response bodies | `GET /portal/bookings/new query.hold` | The tool reported this as "no heuristic explains it", but it is really missing evidence (§7). A rerun did not fix it. Accepted as flagged. |
| heuristic gap, not attempted (over the attempt budget, or client-computed) | `chargeableWeightKg`, `revenueTons`, `sha256`, `sizeBytes`, `etag`, 2 body-shape items | Left flagged (§6). |
| decision: computed in the browser / UI only | outcomes `grandTotal`, `insurancePremium`, `offerTotal`, `lastMilestone`, `documentError` | Accepted as flagged. The API test cannot assert these. `documentError` is client-side validation of a PNG. |
| review | `cargoReadyDate` = today+2d (all runs on one day) | Accepted as review. Rerun on another day before relying on weekday or business-day semantics. |

**Final residue (16):** 2 shape, 7 field (`chargeableWeightKg`, `revenueTons`, `query.hold`, `sha256`, `sizeBytes`, `etag`, plus `cargoReadyDate` as review), 2 external, 5 outcome.

## 3. Predict results

Baseline:
- quote flow: fields ✓3834 ✗0 ?194, steps ✓410 ✗0 ?198
- documents flow: fields ✓2472 ✗0 ?112, steps ✓300 ✗0 ?156

**Final:**

| Flow | Novel-path runs | Fields ✓ / ✗ / ? | Steps ✓ / ✗ / ? | Outcomes ✓ / ✗ / ? |
|---|---|---|---|---|
| quote and book shipment | 0/38 | 3932 / **0** / 96 | 600 / 0 / 8 | 174 / 0 / 90 |
| track shipment and upload document | 0/38 | 2482 / **0** / 102 | 444 / 0 / 12 | 102 / 0 / 46 |

**Mispredictions: none.** No gate increased mispredictions.

Predict cannot catch some explanations that I think are coincidental (§7, item 5).

## 4. Replay results per row (final model, `out/final/replay.md`)

| Flow | Rows | Verdict | Main reasons |
|---|---|---|---|
| quote and book | r01–r19 | **FAIL** (19/19) | The hold id in `GET /portal/bookings/new?hold=…` is flagged, so replay reused the recorded UI value. The server answered **404** instead of 200. Everything after it cascades: `insurance/quote` 404 "Hold not found", `POST /portal/bookings` **400** instead of 303, and the booking pages are skipped. Secondary issues: the request body shape is undecidable for most rows, and `chargeableWeightKg` (AIR rows) / `revenueTons` (LCL rows) are copied from the recording. Steps before the hold step (login, account selection, location search, quote request, poll, offer hold) are sent without errors. |
| track & upload | r06, r13 | **PASS** | PNG rows: the client rejects the file, so no upload is attempted. Path and statuses match, and `shipmentStatus` is asserted. |
| track & upload | other 17 rows | **FAIL** | `sha256` and `sizeBytes` are copied from the recording. The object-store PUT on 4712 is not replayed, so `POST …/finalize` returns **409 `upload_missing`** instead of 202, and the document poll is skipped. Login, shipment search, detail and milestones all match. |

Baseline replay was 0 PASS, 2 INCOMPLETE and 36 FAIL. Every row also had "unsettled branch — followed the UI run" for select-account and session/account, and copied `accountId` and `query.kind` values. The final model removes all of those from replay.

**Experiment with `--allow-origin http://127.0.0.1:4712`** (`out/exp-allow-origin`): 0 PASS, 2 INCOMPLETE, 36 FAIL. It is worse:
- It adds 14 residue items: the card-iframe fields, and the PUT bodies, which are file bytes.
- The engine splits the object-store PUT into four separate steps, one per tenant path segment (`/store/fp-docs/acm|nwt|glx|ini/…`), and the condition for each is unsettled.
- Finalize still gets 409.

I rejected this configuration. Beyond that, a payment tokenizer should not be part of the app's replayed traffic.

## 5. Improvement loop

All four heuristics were placed at LOW precedence. The explainers go `--before core.explain.generated`; the poll heuristic uses the default position, after `core.poll.until`.

The fourth gate run was a re-gate of a tightened heuristic. I count attempts as heuristics written, so I used 4 of 4.

| # | Heuristic | Pattern (general mechanism) | Gate | Decision |
|---|---|---|---|---|
| 1 | `learned.explain.submit-choice` (`submit-choice.ts`, new fn `pickButton`) | A record is chosen by clicking one of ≥2 same-named `<button type=submit name=N value=ID>` elements. The posted value is the ID of the only button whose label contains a grid input as a whole token. Fixtures: positive; a single button (no choice → flagged); a substring that is not a whole token (→ flagged). | PASS, fixtures 33/33. **GAIN 2** (`form.accountId` in both flows → `pickButton(resp:GET /select-account#0:raw, input.accountCode; {"name":"accountId"})`). CONFLICT 0, SHADOW 0, EXCLUDED 0, mispredictions 0→0 in all 4 cases. | **Approved.** It explains the field from traffic with a key lookup, and nothing else changes. |
| 2 | `learned.explain.input-category-map` (`input-category-map.ts`, reuses the `label` fn) | A short code-like field is a many-to-one dictionary image of one categorical grid input (FCL/LCL/AIR → sea/sea/air). Every key must be backed by ≥2 rows, and an unseen key gives no value. | **v1:** PASS, GAIN 1, CONFLICT 0, but **SHADOW 7**. In dev-a it would map `agency`→`username` and `agency`→`producerCode`, and `yes/no`→booleans. In ho-b it would map `accountCode`→`acct_…` ids. These are coincidental or row-lookup "dictionaries", so the heuristic was too loose, and I did not accept it. **v2:** I tightened it. The map must coarsen (fewer distinct outputs than keys), and the value must not itself be a grid input. I added a negative fixture for one-to-one key→id maps. Result: PASS, fixtures 37/37, **GAIN 1** (`locations#0 query.kind`), CONFLICT 0, SHADOW 0, mispredictions 0→0. | **Approved v2.** |
| 3 | `learned.explain.ensure-prefix` (`ensure-prefix.ts`, new fn `ensurePrefix`) | The client adds a fixed alphabetic scheme prefix only when the typed value lacks it ("1263"→"UN1263", "UN3481"→"UN3481"). It is proposed only when both forms appear in the runs. A negative fixture covers an unrelated prefix. | PASS, fixtures 39/39. **GAIN 1** (`dangerousGoods.unNumber`). CONFLICT 0, SHADOW 0, mispredictions 0→0. | **Approved.** |
| 4 | `learned.poll.leave-pending` (`poll-leave-pending.ts`) | Poll until a response field leaves the single pending value it had on every non-final attempt. Final attempts must show ≥2 different terminal values; with only one, `core.poll.until` already applies. | PASS. **GAIN 3:** the ho-b document poll `!(status=="SCANNING")`, plus 2 dev-b payment-status polls `!(status=="PROCESSING")`, which suggests the pattern generalizes. CONFLICT 0, mispredictions 0→0. No fixtures: the fixture format only supports field explainers (§7). | **Approved.** |

Not attempted, for lack of budget:
- `chargeableWeightKg = round(max(weight, volume×167))` and `revenueTons = max(weight/1000, volume)`: freight "max of scaled inputs" rules.
- `lastMilestone`: a concatenation of the last milestone's label and location.
- Body-shape conditions that need a combination of features.

## 6. Dynamic values and how the final model sources them

| Value | Where | Final model |
|---|---|---|
| Pre-login / session cookies `fp_pre`, `fp_sess` | all steps | cookie jar |
| Login / select-account / page CSRF `_csrf`, `x-csrf-token` | forms and BFF headers | correlated from `html.input._csrf` of the preceding page |
| Account id `accountId` | `POST /session/account` | `pickButton(select-account HTML, input.accountCode)`, from the learned heuristic |
| `x-device-id` | BFF headers | generated (`crypto.randomUUID`, tap-verified), then correlated from the previous request |
| `x-request-id` | BFF headers | generated `gen:hex:8` (getRandomValues, tap-verified) |
| `idempotency-key` | `POST /bff/v2/quote-requests` | generated `gen:uuid` |
| `query.kind` | location searches | `label(input.mode)` map for #0. #1 is correlated from request #0 by operator decision. |
| Origin / destination location id | quote request | `locations#N body$.items[0].id`. This is a **positional pick of the first search result**, not keyed by locode, and it was not raised as a review item. It is fragile if search ordering changes. |
| `cargoReadyDate` | quote request | clock `today+2d`; **review** (single-day evidence) |
| `dangerousGoods` / `unNumber` | quote request | `nullIfEmpty(input.unNumber)` / `ensurePrefix(input.unNumber; UN)` |
| `chargeableWeightKg`, `revenueTons` | quote request | **flagged** (computed in the browser; no heuristic) |
| `quoteRequestId` | poll path, hold body | correlated from the `POST quote-requests` response |
| `offerId` | `POST /offers/{}/hold` path | `pickJson(quote response, input.service)` (keyed lookup) |
| **Hold id `?hold=`** | `GET /portal/bookings/new` | **flagged**. The source is the `POST /offers/{}/hold` response (`holdId`/`bookingUrl`), but the trace lost that body in 23/38 runs (§7) |
| `holdId`, `submissionId` (form), `holdId` (insurance query) | booking form | correlated from `bookings/new` HTML hidden inputs |
| `insuranceQuoteId` | booking form | `first(insurance quote response \| input.cargoValue)`. The odd second branch means it is empty when insurance is not chosen. |
| `paymentToken`, `cardLast4` | prepaid booking form | **flagged, external**: they come from the non-replayed tokenizer on 4712 |
| `clientTz` | booking form | constant `"America/New_York"`. It really comes from the browser's timezone, so it is constant only for this environment. |
| Booking ref | booking page path, BFF path | redirect `location.path[2]`, then HTML `data-booking-ref` |
| Shipment internal id `shp_…` | shipment detail, milestones, documents paths | search-result HTML link, then `data-shipment-id`, then milestones `shipmentId` |
| `documentId` | finalize and poll paths | correlated from the document POST / finalize responses |
| `sha256`, `sizeBytes` | document POST | **flagged**. They are computed in the browser from the file bytes (captured `crypto.digest` with `dataText:null`; size equals the `cap.note('file').size`). The API test needs the file fixture. |
| `etag` | finalize | **flagged**. It is the ETag header of the non-replayed object-store PUT. |
| Poll terminations | quote, bookings, documents | `status=="PRICED"`, `terminal=="true"`, `!(status=="SCANNING")` |

## 7. Where the docs were unclear or the tool got in the way

1. **The lost-response-body diagnosis does not fire (tool bug).** About 55% of `POST /offers/{}/hold` responses (chunked, with an immediate navigation afterwards) have no body in the trace (`content.size: -1`, no `_file`). This held in the original run (23/38) and in a serial rerun (20/38). The residue said only "no heuristic explains it", which points to the heuristic-gap row of the triage table, and that would be wrong. I found the real cause by reading `trace.zip` by hand.
   - The cause is in `engine/settle.ts:750`, `diagnoseUnexplained`, which checks `q.respBody == null`. `engine/ingest.ts readBody` returns `{mime, text:null}` for a lost body, never `null`, so the evidence-gap note is never added.
   - The triage table's remedy ("rerun; if persistent … capture it via the fixture") is not actionable: `capture/fixture.ts` has no API to capture response bodies.
   - This one field breaks every quote-flow replay.
2. **The external-origin decision is all-or-nothing per origin.** One origin hosts both a payment tokenizer, which should be excluded, and a first-party-looking signed-URL object store, which is needed for upload. `--allow-origin` accepts path prefixes per the CHANGELOG, but SKILL.md does not say so. Allowing the store would not have helped anyway, for two reasons:
   - The PUT URL is split into one step per tenant path segment (`acm/nwt/glx/ini`), because these segments have no digits and are not templated. Each step then needs its own unsettled branch.
   - The upload body is the file bytes, which the API test cannot regenerate.
3. **Branch and shape conditions use assertion and expectation columns, and value lists.** A few examples:
   - `POST /portal/bookings` runs `if input.expectBooking in [...]`.
   - The document POST runs `if input.expectDoc in [...]`; the real driver is the file type.
   - Body shapes depend on `input.cargoValue in ["3,000","42,000"]` and `input.cardExpiry in [list]`, which is a proxy for "paid by card".

   The CHANGELOG says assertion-only columns are ignored, but `expectBooking` and `expectDoc` are also used for control flow in the test, so the tool uses them. These conditions are honest (an unseen value gives unknown) but useless for new data. SKILL.md does not explain how to steer this.
4. **The "N different conditions fit equally" residue truncates the candidate list with "…".** decisions.json needs the exact string, so I could only choose among the visible ones. Neither residue.json nor report.md shows the full list.
5. **Coincidental outcome explanations pass predict.** Both constant UI texts below were "traced" to the word `card` taken from a link path segment in the HTML:
   - `bookingError = "Payment failed: Your " + resp:POST /portal/bookings#0:html.link.path[2]#1 + " was declined."`
   - `paymentError = "Your " + …html.link.path[2]#1 + " number is incorrect."`

   That word probably comes from the `/elements/v1/card` iframe link. Predict scores them ✓ because the value never varies. As an API assertion they are meaningless. They should have stayed flagged as "constant UI text".
6. **Poll heuristics cannot ship fixtures.** The fixture format (`FieldFixture`) only models field explainers. The template says "Ship fixtures: at least one positive … and one negative", but for `kind:'poll'` there is no way to do that, and the gate does not complain.
7. **Minor points:**
   - SKILL.md says to pass "the same flags" to predict, but does not say whether `--decisions` belongs there. I passed it.
   - Starting the replay server conflicts with rerunning the suite, because `reuseExistingServer:false` makes Playwright fail if 4711 is busy. I had to stop my server before the diagnostic rerun.
   - `corpus add` takes `--decisions` and `--grid`, but the docs do not say whether the corpus case should use the operator's final flags. I used my final ones, without allow-origin.
   - The first replay took 136 s, mostly 12-attempt poll timeouts on failed paths. The final replay took 31 s.
