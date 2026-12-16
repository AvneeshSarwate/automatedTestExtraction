# Operator report: trace-to-api on ho-b ("FreightPoint portal", build 2026.11.3)

Skill copy: `holdout/operators/ho-b/trace-to-api` (registry v5 → v8). Outputs: `holdout/operators/ho-b/out/`.
App treated as a black box. I read only tests/, grid.json, playwright.config.ts, package.json, and test-results/ (including trace.zip network logs).

**Bottom line:**
- Settle explains 190 of 211 fields, and leave-one-row-out predict ends with **0 wrong**.
- **Live replay passes no rows: 28 FAIL and 2 INCOMPLETE out of 30.** The model is not yet usable as an API test.
- Four blockers cause this. Two are tool gaps: the tool has no way to choose among request body shapes, and it lost a response body. Two are decisions about a vendor host.

---

## 1. Commands run, in order

(`t2a` = `holdout/operators/ho-b/trace-to-api/bin/t2a.mjs`, run from the skill copy. `R` = `../../../apps/ho-b/test-results`.)

1. Read SKILL.md, references/*.md, heuristics/registry.json, heuristics/learned/*.ts, and the app's tests, grid and config.
2. `t2a settle R --out ../out` (baseline, 12 rows × 2 repeats; now in `out/baseline/`)
3. `t2a predict R --out ../out` → **2 wrong**
4. `t2a explain R --item "...|GET /bff/v2/insurance/quote#0|query.insuredValue" --out ../out/ev-insuredValue.json`, then `explain` for `query.hold`, `form.accountId`, `query.kind`, `sizeBytes`, `etag` (all in `out/evidence/`)
5. `node server.mjs &` (app dir, port 4711)
6. `t2a replay --model ../out/model.json --grid <grid.json> --runs R --out ../out/replay0 --base-url http://localhost:4711` (now `out/baseline/replay/`)
7. Unzipped trace.zip files into the scratchpad to inspect the hold request and response bodies.
8. Backed up the original results and grid to `out/test-results-orig`, `out/grid.orig.json`. **Changed grid.json: added rows r13, r14, r15** (see the change log below). Stopped the server.
9. `T2A_APP_VERSION=2026.11.3 npx playwright test --repeat-each=2`. The first attempt reported "5 passed" with most tests listed as not passing. A one-row rerun (`-g "r01$"`) passed, and that rerun wiped test-results. The next full rerun passed 60/60. I did not find the cause (see section 7).
10. `t2a settle R --out ../out/s1` and `t2a predict R --out ../out/s1` → 2 new wrong (caused by my r15 row, explained below)
11. **Changed grid.json: set r15.cargoValue back to ""**. Reran `npx playwright test --repeat-each=2` (60/60 passed).
12. `t2a settle/predict R --out ../out/s2` → 0 wrong
13. `t2a selftest`, `t2a corpus list`
14. Wrote `heuristics/learned/labelled-choice.ts`
15. `t2a corpus add R --case ho-b-20261124`
16. `t2a gate --candidate heuristics/learned/labelled-choice.ts --export heuristic --before core.explain.generated` → PASS
17. `t2a accept ... labelled-choice.ts ... --rationale "..."` → registry v6
18. Wrote `category-map.ts` and `canonical-prefix.ts`
19. `t2a gate` on category-map v1 → **FAIL** (mispredictions dev-a 1→3, dev-b 0→4)
20. Tightened category-map to v2 and gated → **FAIL** (dev-a 1→3)
21. Wrote a scratch script (`scratchpad/bin/whywrong.mts`). It calls the engine's `loadCase`/`predict` read-only, because the gate reports counts but not *which* predictions are wrong. Found the cause, tightened to v3, gated → PASS
22. `t2a gate` canonical-prefix → PASS
23. `t2a accept` category-map (v7), then `t2a accept` canonical-prefix (v8)
24. `t2a selftest` (29/29 pass). `t2a settle R --out ../out/final`, `t2a predict R --out ../out/final`, and `node server.mjs &` with `t2a replay ... --out ../out/final --base-url http://localhost:4711`
25. Experiment only (not adopted): `t2a settle R --out ../out/exp-allow-4712 --allow-origin http://127.0.0.1:4712`

**Change log for grid.json and tests** (the tests were not edited):

| Change | Why (per the SKILL.md triage) |
|---|---|
| +r13: northwind, LCL, card `4242 4242 4242 4241` (expect CARD_INVALID); doc `packing-photo.png` (expect CLIENT_REJECTED) | Card-invalid path and client-rejected doc path were each seen in only one row ("need ≥2 rows each side") |
| +r14: northwind, AIR, card `4000000000000002` (expect DECLINED); insurance yes, cargoValue `7,300.25` | Declined path had one row; adds a second fractional insured value |
| +r15: acme, FCL 20GP×2, EXW, ECONOMY, no insurance | Started with cargoValue `5,000` while insurance=no, to separate the insurance branch's two conditions. **Reverted** to `""`, see below |

Why r15's cargoValue was reverted: the test never types cargoValue when insurance=no. The engine still treats every grid column as an input. The row therefore produced a *new* misprediction (`form.cargoValue` predicted `"5,000"`, UI sent `""`). It also failed to separate the branch, because the competing condition is `input.cargoValue in [list]`, and that list simply grows.

---

## 2. Settle results

| | Baseline (12 rows) | Final (15 rows, library v8) |
|---|---|---|
| Runs | 48 | 60 |
| Fields settled | 186/211 | **190/211** |
| Residue items | 44 | **36** |

**Final residue by category (my triage):**

| Category | Count | Items |
|---|---|---|
| Evidence (cannot be fixed with the users I have) | 18 | 12 constant fields on `GET /select-account`, `POST /session/account` ("only observed with one value of secret input password": only broker.lee has several accounts); 4 branch items on those two steps (5 conditions fit: response `location`, `accountCode in [...]`, username, `shipmentRef in [...]`, …); insurance-quote branch (`input.insurance=="yes"` vs `input.cargoValue in [...]`); `locations#1 query.kind` (3 competing explanations) |
| Decision | 6 | `form.paymentToken`, `form.cardLast4` (from the card vendor on 127.0.0.1:4712); `finalize body$.etag` (from the PUT to the object store on 127.0.0.1:4712); `query.hold` (response body missing from the trace; value only seen in sessionStorage); `documents body$.sha256` and `body$.sizeBytes` (from the uploaded file's bytes, which no grid column holds) |
| Heuristic gap | 12 | 2 shape items (`POST quote-requests`: 6 body shapes; `POST /portal/bookings`: 4 shapes); `cargo.chargeableWeightKg`; `form.insuranceQuoteId` (correlated when insurance was quoted, `""` otherwise); poll on `GET /bff/v2/documents/{}` (no field marks the final attempt); outcomes `grandTotal`, `insurancePremium`, `offerTotal`, `documentMessage`, `documentStatus`, `lastMilestone`, `documentError` |

The engine labels most decision items "no heuristic explains it". For example, `explain` shows that `etag` equals the response header of the external PUT. So the residue category text sends you to the wrong action (section 7).

**Flows and steps found:**
- **`quote and book shipment {row}`**, 16 steps:
  - Steps: login redirect → `GET /login` → `POST /login` (form CSRF) → [conditional `GET /select-account` → `POST /session/account`] → `GET /portal/quotes/new` → `GET /bff/v2/locations` ×2 → `POST /bff/v2/quote-requests` (202) → poll `GET /bff/v2/quote-requests/{}` 2–3× until `status=="PRICED"` → `POST /bff/v2/offers/{}/hold` → `GET /portal/bookings/new?hold=` → [cond. `GET /bff/v2/insurance/quote`] → `POST /portal/bookings` (303/402) → `GET /portal/bookings/{}` → poll `GET /bff/v2/bookings/{}` until `terminal=="true"`.
  - Not replayed: the card iframe and `POST /v1/tokens` on 127.0.0.1:4712 (external), plus static assets.
- **`track shipment and upload document {row}`**, 12 steps:
  - Steps: login (same as above) → `GET /portal/shipments?q=` → `GET /portal/shipments/{}` → `GET /bff/v2/shipments/{}/milestones` → [cond.] `POST .../documents` → `POST .../documents/{}/finalize` → poll `GET /bff/v2/documents/{}` 2–3×.
  - Not replayed: the `PUT 127.0.0.1:4712/store/fp-docs/<tenant>/...` upload (external).

---

## 3. Predict results

| Run | Wrong | Notes |
|---|---|---|
| Baseline (12 rows) | **2** | quote flow: fields ✓2108 ?164, steps ✓220 ?100, outcomes ✓116 ?50; 4 of 24 runs novel. Docs flow: fields ✓1484 ?122, 0 wrong, 2 novel |
| s1 (15 rows, r15 with cargoValue) | **2** | new, caused by my row |
| s2 / final | **0** | final quote flow: fields ✓2644 ?148, steps ✓322 ?94, outcomes ✓136 ?62, novel 4/30. Docs flow: fields ✓1884 ?126, steps ✓288 ?72, outcomes ✓30 ?86, novel 0/30 |

**Baseline mispredictions:**
- `[r08 and r08-repeat1] GET /bff/v2/insurance/quote#0 query.insuredValue`: `numfmt(input.cargoValue; {"dec":0,...})` predicted `"12751"`, but the UI sent `"12750.50"`.
  - Cause: the learned `number-format` heuristic reads the number of decimals from the values it sees. When r08 is held out, every remaining training value is an integer, so it chooses `dec:0`, which **rounds** an unseen fractional input.
  - The real mechanism is "strip grouping separators, keep the typed decimals". With all rows, the full model chose `dec:2`. That verifies only because the engine compares numbers loosely (`"42000.00" == "42000"`), so replay sends `42000.00` where the UI sent `42000`.
  - Fixed by evidence: r14 adds a second fractional value. **The latent bug in `number-format` remains.** I did not write a replacement heuristic (section 5).

**s1 mispredictions (self-inflicted):**
- `[r15 ×2] POST /portal/bookings#0 form.cargoValue`: `input.cargoValue` predicted `"5,000"`, UI sent `""`. Fixed by reverting the row.

**Final: 0 wrong.** I do not take "0 wrong" as proof of correctness. These items verify on every run but are coincidences or brittle:
- `bookingError` and `paymentError` outcomes are explained as `"Payment failed: Your " + resp:POST /portal/bookings#0:html.link.path[2]#1 + " was declined."`. The word "card" is pulled from a link path in the HTML. That is the coincidence the authoring guide warns about, here coming from a core outcome explainer.
- `cargo.revenueTons = input.volumeCbm`. It holds only because every LCL row has volume > weight/1000.
- `originLocationId` / `destinationLocationId = locations#…:body$.items[0].id`. It holds only because the chosen suggestion was always first.
- Branch conditions use **oracle columns**: `POST /portal/bookings` runs `if input.expectBooking in [...]`, and the doc upload runs `if input.expectDoc in [...]`. This is correct for the existing rows but meaningless for a new row.
- `form.clientTz = "America/New_York"` is a constant. It comes from the test machine's timezone.

---

## 4. Replay results per row (final model, `out/final/replay.md`)

| Flow | Rows | Verdict | Main reason |
|---|---|---|---|
| quote and book | r01, r04, r07, r10, r11, r15 (FCL) | **FAIL** | `GET /portal/bookings/new` returned 404 (UI got 200). `query.hold` is flagged, so replay reused the old recorded hold ID. Everything after it cascades: insurance quote 404, `POST /portal/bookings` 400, booking page and poll 404 |
| quote and book | r02, r03, r05, r06, r08, r09, r12, r13, r14 (LCL/AIR) | **FAIL** | `POST /bff/v2/quote-requests` returned 422 (UI got 202). The model has one `bodyTemplate`, the FCL shape (`equipment[]`, no `cargo{}`), and sends it for every row: the unresolved shape residue. The quote poll and everything after it cascade |
| track and upload | r01–r05, r07–r12, r14, r15 | **FAIL** | `POST .../finalize` returned 409 (UI got 202). The file PUT to the external store is not replayed and etag/sha256/size are copied, so the server sees no upload. Then `GET /bff/v2/documents/{}` 404 |
| track and upload | r06, r13 (client-rejected PNG) | **INCOMPLETE** | No upload steps. Followed the UI run for unsettled branches (select-account, doc steps) |

Common to all rows: "GET /select-account: unsettled branch — followed the UI run of this row". Before `labelled-choice`, broker.lee rows (r07–r10) also failed at login (`POST /session/account` 403, because a recorded accountId was copied). That is now fixed: replay looks the accountId up by the account code. Outcomes matched: at most 2/11 per quote row and 1/5 per docs row.

---

## 5. Improvement loop

The corpus case `ho-b-20261124` was added with 60 runs. Every gate's baseline included the corpus's existing mispredictions: dev-a 1, others 0.

| File | General pattern | Gate | Decision |
|---|---|---|---|
| `learned/labelled-choice.ts` (`learned.explain.labelled-choice`, before `core.explain.generated`) | The value of an HTML choice (submit buttons or radios sharing one `name`, at least 2 options) whose visible label contains a grid input as a whole token, e.g. `<button name=accountId value=acct_…>Globex Corporation (GLX)</button>` picked by `GLX`. Fn `pickChoice(html, key; {name})`; returns nothing if 0 or more than 1 option matches. Fixtures: 2 positive; negatives for a single button and for the key appearing only inside a word | PASS. GAIN 2 (`form.accountId` in both flows), CONFLICT 0, SHADOW 0, EXCLUDED 0, mispredictions unchanged, fixtures 22/22 | **Accepted.** The "after" (look the account up by its code) is exactly how a person would script it. No conflicts to approve |
| `learned/category-map.ts` (`learned.explain.category-map`, v3, before `core.explain.generated`) | Many-to-one lookup table on a categorical input (UI enum → API enum), learned from runs. Fn `mapInput(x; {map})`; unseen keys give no value. Final rules: at least 3 rows per key, at least 2 outputs, not one-to-one, not identity; never for outcomes, secret-valued fields, or empty-string keys | **v1 FAIL**: mispredictions dev-a 1→3, dev-b 0→4. Its GAIN included `form.password = mapInput(input.username)`, a secret explained as a lookup. **v2 FAIL** (3 rows/key + secret guard): dev-a 1→3, caused by `outcome quoteStatus = mapInput(input.billingMethod)` with a `""` key. **v3 PASS**: GAIN 1 (`locations#0 query.kind = {AIR:air, FCL:sea, LCL:sea}`), CONFLICT 0, mispredictions unchanged, fixtures 27/27. SHADOW 2 in dev-a: placed first, it would explain `username` as `mapInput(input.agency)` | **Accepted**, with a caveat. The gain is right. The SHADOW lines show the pattern still finds grid-pairing coincidences, so it must stay at low precedence. I would not approve moving it earlier |
| `learned/canonical-prefix.ts` (`learned.explain.canonical-prefix`, before `core.explain.generated`) | An identifier is sent in canonical form: the prefix is added unless already present (`1263`→`UN1263`, `UN3481`→`UN3481`). Proposed only when runs show both cases. Fn `ensurePrefix(x; {prefix})` | PASS. GAIN 1 (`dangerousGoods.unNumber`), CONFLICT 0, SHADOW 0, mispredictions unchanged, fixtures 24/24 | **Accepted.** Clean gain, no overlap |

**Considered but not written:**
- **"Strip grouping separators, keep decimals".** This would fix the latent `number-format` rounding bug. To win over `number-format` on `insuredValue` it must sit above it, which creates a CONFLICT (`numfmt dec:2` → the new rule), and the evidence rows had already brought wrong to 0. The better fix is a v2 of `number-format` itself, which is maintainer work.
- **`chargeableWeightKg`** = max(weight, round(volume × 167)): domain arithmetic that is too easy to fit by coincidence.
- **`insuranceQuoteId`** (correlated, or `""` when the source step is absent): impossible in the expression language. A `ref` to a missing step fails evaluation before any fn runs.
- **Body shapes**: there is no heuristic kind for them.
- **Final-poll marker**: not attempted.

---

## 6. How the final model sources each dynamic value

| Value | How sourced | Status |
|---|---|---|
| Session cookies `fp_pre`, `fp_sess` | cookie jar | settled |
| Login / account / booking form `_csrf` | `resp:GET <page>:html.input._csrf` (login page, select-account page, bookings/new page) | settled |
| `x-csrf-token` header (BFF calls) | `resp:GET /portal/quotes/new#1:html.input._csrf` (quotes); `resp:GET /portal/shipments/{}:html.input._csrf` (docs) | settled |
| Password | secret input (supply via `--secrets`) | settled |
| `accountId` | `pickChoice(select-account HTML, input.accountCode)` | settled (new). The *branch* deciding whether this step runs is still flagged |
| `x-device-id` | `gen:uuid` on the first call, then reused (correlated request to request) | settled |
| `x-request-id` | `gen:hex:8` per call | settled |
| `Idempotency-Key` | `gen:uuid` | settled |
| `query.kind` (locations #0) | `mapInput(input.mode)` | settled (new). For locations #1: flagged, 3 competing explanations |
| `originLocationId` / `destinationLocationId` | `locations response items[0].id` | settled, **brittle** (first suggestion, not looked up by locode) |
| `cargoReadyDate` | `dateRule(clock:ymd, +2d)`, today + 2 days | settled |
| `unNumber` | `ensurePrefix(input.unNumber, "UN")` | settled (new) |
| `chargeableWeightKg` (AIR) | none | **flagged** |
| Request body shape (FCL vs LCL vs AIR, hazmat, insurance, card) | single FCL template | **flagged**. Causes 422 on LCL/AIR |
| `quoteRequestId` (poll path, hold body) | `resp:POST quote-requests:body$.quoteRequestId` | settled |
| Quote poll | until `body$.status=="PRICED"` | settled |
| `offerId` (hold path) | `pickJson(quote response offers[], input.service)` | settled |
| `hold` / `holdId` | `?hold=`: **flagged**. The hold response body is missing from Playwright's trace in 21/24 runs (size −1), and the value is only visible in sessionStorage. Later `holdId`s come from the bookings/new HTML | **flagged (blocks the booking chain)** |
| `submissionId` | `resp:GET /portal/bookings/new:html.input.submissionId` | settled |
| `insuredValue` | `numfmt(cargoValue, dec 2, no grouping)` | settled. Numerically equal, not byte-equal to what the UI sent |
| `insuranceQuoteId` | none | **flagged** |
| `paymentToken`, `cardLast4` | from the card vendor (127.0.0.1:4712), not replayed | **flagged / decision**. Operator decision: do **not** allow the vendor origin. Needs a sandbox-token setup call or a mock |
| `clientTz` | constant `"America/New_York"` | settled, really environment-derived |
| Booking ref (path) | `resp:POST /portal/bookings:location.path[2]` → `html.data.booking-ref` | settled |
| Booking poll | until `body$.terminal=="true"` | settled |
| Shipment id | `resp:GET /portal/shipments:html.link…` → `html.data.shipment-id` → milestones `shipmentId` | settled |
| `documentId` | `resp:POST .../documents:body$.documentId` | settled |
| `sha256`, `sizeBytes` of the file | none (the file bytes are not a grid input) | **flagged** |
| Upload PUT and `etag` | external store, not replayed | **flagged / decision** (not allowed, see below) |
| Document poll | 2–3× with no stop field | **flagged** |

**Origin decision:** 127.0.0.1:4712 serves both the card vendor (`/elements`, `/v1/tokens`) and the object store (`/store/fp-docs/...`). The quick guide says to answer "no" for payment providers, so I did not allow it. Experiment `out/exp-allow-4712` shows that allowing it does not help either:
- residue rises from 36 to 70;
- the PUT path gets split into one step per tenant (`acm/nwt/glx/ini`);
- the file body stays unexplained;
- the card number becomes a replayed field.

---

## 7. Where the docs were unclear or the tool got in my way

1. **Secrets leak into the corpus.** `t2a corpus add` replaced secrets only where they appear verbatim:
   - The northwind password URL-encoded (`Nw%21freight9`) is stored 24 times in `corpus/ho-b-20261124/runs.json.gz`.
   - Card numbers typed with spaces in the grid but sent without them (`5555555555554444`, `4000000000000002`, `4111111111111111`, `4242424242424241`) are stored in the vendor token request bodies.
   - The plain password also shows up in a gate report (`learned.explain.category-map.gate.md`, v1).
   - The reverse problem also happens. The existing dev-a misprediction is a short secret (`«secret:cardCvc»`) substituted *inside* a UUID header. The baseline "1 wrong" in dev-a is corpus damage, not a heuristic bug.
   - I did not hand-edit the corpus. Someone should scrub it.
2. **The gate gives counts, not details.** "mispredictions dev-a 1→3" with no list of which fields. I had to write a script against engine internals to find them. Without that I could not have fixed category-map. Please list the new wrong predictions in the gate report.
3. **"Pick one with an override" is not a feature I could find.** The residue text and report headers mention overrides, and `documentError` says "assert it via a response field override". The CLI has no override flag, and no docs describe one. The select-account branch can't be separated with the three test users, so an override was the only way out.
4. **`x in [list]` branch conditions can never be separated by adding rows.** `input.cargoValue in [...]` and `input.shipmentRef in [...]` simply absorb each new value. SKILL.md's advice to "add rows" doesn't work for them, and my attempt added a misprediction. The engine also uses oracle columns (`expectBooking`, `expectDoc`) as branch conditions. The docs never say whether expectation columns belong in the grid or should be excluded.
5. **Shape residue has no remedy.** SKILL.md lists "body structure differs" as a heuristic gap. Yet there is no heuristic kind for shapes (library/request/explainer/branch/poll), and the authoring guide doesn't mention shapes. Replay then silently sends one shape for every row. This single issue fails 9 of 15 quote rows.
6. **Lost response bodies are invisible.** The hold response body is absent from Playwright's trace in most runs, probably because the page navigates right after reading it. The engine reports "no heuristic explains it", which sends you to the heuristic loop. `explain` showed only a sessionStorage hit. The fixture taps fetch call sites but not response bodies. A warning such as "source response body not captured in N/M runs" would save hours.
7. **Residue categories are mislabeled.** `etag` (equals the external PUT's header), `paymentToken` (from the external tokens call) and `hold` all say "unexplained", not "depends on non-replayed request / external origin". So the triage table points to the wrong action.
8. **Replay notes are truncated to the first reason.** The first reason is always "unsettled branch — followed the UI run". To find the real divergence (404/422/409) I had to read each row section. Replay also doesn't record the body it sent, so diagnosing the 422 meant reading `model.json` by hand.
9. **`--allow-origin` works per origin.** When one host serves both a vendor and app infrastructure, the operator can only answer yes or no for both together.
10. **CLI and doc mismatches:**
    - SKILL.md's replay line uses `--runs`, and `--help` doesn't list it.
    - SKILL.md marks `--base-url` as optional; `--help` shows it as required.
    - The skill copy's `node_modules` is a symlink into `/Users/.../apiTestExtractorProj/.claude/skills/trace-to-api/node_modules` (seen in an esbuild stack trace). I didn't read it, but running the tool depends on a directory I was told not to touch.
11. **Gate and accept are slow**: about 3–6 minutes each with 4 corpus cases. Each rerun predict over every case, and accept regenerates every golden.
12. **Playwright runs:**
    - The first full run reported only "5 passed" (cause unknown; a later identical run passed 60/60).
    - A filtered rerun (`-g`) silently wiped the whole results directory, because outputDir is cleaned. The docs should warn to rerun the full grid, or to use a separate `--output` folder and pass several results dirs to settle.
13. **Known false-confidence items that predict can't catch** (listed in section 3): the coincidental "card" word in error outcomes, `items[0].id`, `revenueTons = volumeCbm`, and number-format's `dec` inferred from a single value plus loose numeric matching. Predict reaching 0 wrong did not mean the model was right.
