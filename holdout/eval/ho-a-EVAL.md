# ho-a evaluation: trace-to-api model vs sealed ground truth

Evaluator: independent. Sources: `holdout/_sealed/ho-a/GROUND_TRUTH.md`. The operator's final artifacts are `holdout/operators/ho-a/out/final/` (model.json, report.md, residue.json, prediction.md, replay.json/md) and `OPERATOR_REPORT.md`. I spot-checked the engine source in the operator's skill copy (`engine/replay.ts` `typed()`) and the learned heuristics.

Labels: C = CORRECT, CF = CORRECT-FLAGGED, WC = WRONG-CONFIDENT, M = MISSED, WF = WRONG-FLAG.

## Per-item scores

| # | Ground-truth item | GT origin | Final model | Label |
|---|---|---|---|---|
| 1 | `X-Request-ID` | client UUID per request | `gen:uuid` (tap-verified) on every step | C |
| 2 | `X-Client-Version` | constant | constant "2.14.0" | C |
| 3 | `Content-Type` on bodies | constant | constant | C |
| 4 | `Origin` on mutations | browser origin | `{baseUrl}` | C |
| 5 | Session cookie `hc_sid` + rotation at login | Set-Cookie (anonymous session, then rotated) | `cookieJar:hc_sid` | C |
| 6 | Login `X-CSRF-Token` | HTML meta tag of S1 | `resp:GET /login:html.meta.csrf-token` | C |
| 7 | Post-login `X-CSRF-Token` | login response `csrfToken` | `resp:POST /auth/login:body$.csrfToken` (later steps chain the earlier request header, same value) | C |
| 8 | Login email / password | grid (password secret) | `input.staffEmail`, `input.staffPassword` (secret) | C |
| 9 | A2 `coverage.planId` | name→id via insurance-plans | `pickJson(plans, input.planName)` | C |
| 10 | Flow A patient id → A3/A4/B1 | A2 `.id` | `resp:POST /patients:body$.id`, then chained | C |
| 11 | P1 `q` | grid searchLastName, case preserved | `input.searchLastName` | C |
| 12 | P2 patient id chosen by DOB | search item whose ISO DOB = mdy→iso(searchDob) | `pickJson(search, mdyToIso(input.searchDob); key dateOfBirth)` | C |
| 13 | `practitionerId` | name→id via practitioners | `pickJson(practitioners, input.practitioner)`, then chained | C |
| 14 | `visitTypeId` | name→id via visit-types | `pickJson(visit-types, input.visitType)`, then chained | C |
| 15 | B6 `slotId` | first `available` slot with `period == timeOfDay` in the B5 response | `pickFirstAvailable(slots, input.timeOfDay; period, available)` | C |
| 16 | B7 `holdToken` | B6 response | `resp:POST /slot-holds:body$.holdToken` | C |
| 17 | B7 `patientId` (both flows) | patient id | correlated to the patient response/id | C |
| 18 | Appointment id → poll path, `ignoreAppointment`, R3/C1 path | B7 `.id` | `resp:POST /appointments:body$.id` and chains (correct in templated steps; see #42/#43 for runs whose id has no digit) | C |
| 19 | R1/R2 practitioner/visit type | appointment's practitioner/visitType | `resp:POST /appointments:body$.practitioner.id` / `.visitType.id` (same values) | C |
| 20 | R3 `slotId` | first available in R2 with `period == newTimeOfDay` | `pickFirstAvailable(slots#1, input.newTimeOfDay)` | C |
| 21 | R3/C1 `If-Match` | ETag of the latest GET appointment (version 1 for self-pay, 2 for insured) | `resp:GET /appointments/{}:header.etag`. Correct on the full data. Leave-one-row-out (r07 held out) shows the engine falls back to `"W/\"" + id + ".2\""` when every remaining cancel row is version 2. The prediction step caught it, so it is fragile but not wrong in the final model. | C |
| 22 | C1 path segment `cancel` | constant literal | `path[4] = input.changeAction`. This is a coincidence: the grid value equals the literal only on this branch. It replays correctly only because the branch condition happens to coincide. | WC |
| 23 | firstName / lastName | grid, trimmed | `input.firstName` / `input.lastName` | C |
| 24 | dateOfBirth | MM/DD/YYYY → ISO | `mdyToIso(input.dob)` | C |
| 25 | phone | → E.164 (+1) | `e164Nanp(input.phone)` | C |
| 26 | email | trim+lower; blank → JSON null | `blankToNull(lower(input.email))`. The model is right. Replay then sends the string "null" (`typed()` with a template type of string), which is a replay defect. | C |
| 27 | coverage.memberId | trim+upper | `upper(input.memberId)` (the r06 lower-case evidence gap was fixed with extra rows) | C |
| 28 | sex label → code | client enum table | flagged "no heuristic explains it" (the label-code-map candidate was not accepted) | CF |
| 29 | coverage.type label → code | client enum | flagged | CF |
| 30 | reminderChannel label → code | client enum | flagged | CF |
| 31 | reason | grid, trimmed | `input.reason` | C |
| 32 | changeReason label → code | client enum | flagged | CF |
| 33 | reasonCode label → code | client enum | flagged | CF |
| 34 | B5 `date` = D[dayIndex] | client weekday list (equals availability `days[dayIndex-1]`) | flagged "unexplained". The positional-pick candidate was not accepted. Replay copies the recorded date, which only worked because replay ran on the recording day. | CF |
| 35 | R2 `date` = D[newDayIndex] | same | flagged | CF |
| 36 | B4/R1 `from`/`to` | 1st and 10th **weekday** after today | settled as `dateRule(clock, "+1d")` / `"+14d"` calendar offsets from runs recorded on a single day (Distinct = 1). This matches the weekday rule only when today is Mon–Thu. `from` is wrong on Fri/Sat and `to` is wrong on Sat/Sun. The rule was settled without a warning that all evidence came from one date. | WC |
| 37 | `Idempotency-Key` | client UUID per booking | `gen:uuid` | C |
| 38 | Password secret | grid, secret | marked secret, hashed in traces | C |
| 39 | Branch: coverage Insurance vs Self-pay → A2 body shape | `{type,planId,memberId}` vs `{type}` | "shape" residue ("2 shapes, replay needs a rule"). This points the right way. planId/memberId are "settled, optional 22/28" with no presence condition, and replay drops them, so every insurance row returns 422. | CF |
| 40 | Branch: coverage → number of polls | 1 GET for self-pay, 2–4 for insurance | covered by the generic poll predicate | C |
| 41 | Branch: changeAction → R1/R2 | reschedule only | `if input.changeAction == "reschedule"` | C |
| 42 | Branch: changeAction → R3 PATCH / C1 cancel; Flow B poll step presence | deterministic on changeAction / always present | Not settled. Flagged "present in some repeats … non-deterministic or state-dependent" and "no single feature explains". The real cause is the engine's path templating, which requires a digit in id segments, so runs whose id has no digit become literal steps. The advice ("add rows") is misleading, and the literal steps replay with stale ids and get 401. | WF |
| 43 | Flow A A3/A4/B1 presence | always | flagged "present in some repeats … non-deterministic" for the same templating reason | WF |
| 44 | Reference-data caching (A1 once in Flow A only; B2/B3 once) | first render per page load | modeled as always-present single steps per flow | C |
| 45 | Flow A eligibility poll | GET while `status == pending_eligibility`, Retry-After 1 | `1–4× until !(status in ["pending_eligibility"])` | C |
| 46 | Flow B poll predicate | same | same predicate on the templated step | C |
| 47 | Debounced search (one request per fill) | one P1 | single P1 step | C |
| 48 | Booking time and hold/session binding flow through server state | hold carries the time; same session | no time field is invented; hold and booking stay in one cookie-jar session (live replay: hold 201, booking 201 in every Flow B row) | C |
| 49 | Outcome patientMrn | A2/A3 `.mrn` | `resp:POST /patients:body$.mrn` | C |
| 50 | Outcome confirmationCode | appointment `.confirmationCode` | `resp:GET /appointments/{}:body$.confirmationCode` | C |
| 51 | Outcome Flow A appointmentStatus | final poll `.status` → label | "settled" as `input.expectedStatus`, a tautology. Replay marks it **ok** in rows where `POST /patients` returned 422 and no appointment existed. | WC |
| 52 | Outcome Flow A amountDue | final poll `.amountDue` formatted | "settled" as `input.expectedAmountDue`, the same tautology and the same false "ok" in replay | WC |
| 53 | Outcome bookingStatus (Flow B) | final poll `.status` → label | flagged unexplained | CF |
| 54 | Outcome changeResult | R3 `.startsAt` formatted | flagged unexplained | CF |
| 55 | Outcome rescheduledBadge | R3 `.rescheduleCount > 0` | flagged "constant UI text, not traced to a response" | CF |
| 56 | Outcome cancel appointmentStatus "Cancelled" | C1 `.status` | flagged "constant UI text, not traced" | CF |
| 57 | Outcome cancellationFee | C1 `.cancellation.feeCents` formatted | "settled" as `input.expectedChangeFee`, a tautology. Replay marks it ok, including a reschedule row (r14) where no cancel request exists. | WC |
| 58 | localStorage recent patients (never sent) | not on the wire | nothing modeled | C |
| 59 | Slot-conflict 409 → re-fetch slots, retry hold / reschedule | rare, caused by concurrency | not modeled; no evidence in the runs, but it matters for load tests built from the model | M |

## Label counts

| Label | Count |
|---|---|
| CORRECT | 39 |
| CORRECT-FLAGGED | 12 |
| WRONG-CONFIDENT | 5 |
| MISSED | 1 |
| WRONG-FLAG | 2 |
| **Total** | **59** |

WRONG-CONFIDENT items: #22 (path literal explained by an input that coincides with it), #36 (calendar-day offsets settled from a single recording day; the truth is a weekday rule), #51/#52/#57 (outcomes settled to the grid's expected-value columns).

## Learned heuristics (ho-a-specific: excluding _TEMPLATE.ts and files also in ho-b's learned/)

Evaluated: blank-to-null, date-format, etag-precondition, first-available, keyed-lookup-transformed, label-code-map, phone-e164, poll-leaves-transient, positional-pick.

- **General (accepted):** `date-format` (month-first only, explicitly to avoid ambiguity), `phone-e164` (default +1 is regional, but only applies to 10/11-digit input or explicit "+"), `blank-to-null` (detects the literal "null" string because fixtures cannot express a JSON type, which is a workaround), `first-available` (has guards that position alone does not explain the choice and that 2 or more records share the category), `keyed-lookup-transformed` (low precedence; 3 shadows reported), `poll-leaves-transient` (the transient and final sets must be disjoint; it also gained correctly on another corpus case). Each describes a reusable UI pattern rather than ho-a's field names.
- **General but rejected by the gate:** `etag-precondition`. It encodes HTTP semantics and fixes the #21 fragility, but the gate requires a "gain" and does not count a drop in mispredictions.
- **Too loose (not accepted, correctly):** `label-code-map` memorizes a label→code table from the runs (inherently limited to seen labels) and fit sort-code reformatting coincidences on another case. `positional-pick` fit a scalar list coincidentally on another case.
- Verdict: the accepted set is general. The two over-fitting candidates were caught by the cross-case gate and not accepted.

## Replay failures: tool or environment?

Final replay: 0 PASS, 18 INCOMPLETE, 10 FAIL. The tool causes all of them, and none come from the environment. The server was freshly restarted by PID, replay ran on the same day as the recordings, and every Flow B core mutation (hold 201, booking 201, PATCH 200, cancel 200) succeeded live.

- 12 Flow A FAILs come from `POST /patients` 422:
  - 11 insurance rows: the body template is the first run's self-pay shape, so planId and memberId are dropped (engine template/shape handling).
  - 1 row (r07): `blankToNull` is serialized as the string "null" (`replay.ts typed()` keeps "null" as a string when the template type is string, which I verified in the source).
- 2 Flow B FAILs (r06, r13) are literal-id steps that come from the digit-requiring id templating and are sent with stale recorded ids and cookies (401).
- The INCOMPLETEs come from unsettled enum codes and slot dates, which replay copies from the recording.

Minor inaccuracy in the operator report: it says slot-hold `slotId` "fell back (pickFirstAvailable not applicable)". The final replay.json shows no fallback on any slot-hold step.

## Most important general tool weaknesses

1. Path templating treats only digit-bearing segments as ids. Random ids without a digit split steps, which creates bogus "non-deterministic branch" and "one run only" residue with misleading "add rows" advice, plus stale-id replays.
2. The engine settles explanations the evidence cannot distinguish: outcomes become the grid's expected-value columns (a tautology that replay reports as passing even after upstream failures), and clock rules come from a single recording date. It gives no coincidence warning.
3. Replay builds request bodies from one run's template. Conditional sub-objects are dropped, and JSON nulls are re-typed as strings, so any branch-dependent body shape fails live.
