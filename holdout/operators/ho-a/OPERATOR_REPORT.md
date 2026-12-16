# Operator report: trace-to-api applied to ho-a (Harbor clinic scheduling, app 2.14.0)

Operator: ho-a (I played both the agent and the operator roles). Skill copy: `holdout/operators/ho-a/trace-to-api`.
All outputs are in `holdout/operators/ho-a/out/`. I did not read the app's server or source code. I read only tests/, grid.json, playwright.config.ts, package.json, test-results, and live API responses.

**Bottom line:** settle explains 284 of 399 fields (it started at 277/379). The new-patient flow predicts with 0 wrong. The existing-patient flow still has **2 wrong** (one If-Match header, held-out r07). I wrote a fix for it, but the gate cannot accept a fix that only removes mispredictions. **Replay: 0 PASS, 18 INCOMPLETE, 10 FAIL.** Every row still borrows recorded values, so the model is **not usable as an API test yet**. Two engine limitations I am not allowed to fix are the main blockers (section 7, items A and B).

**Unfinished when I was told to wrap up:**
- `label-code-map` and `positional-pick` were not accepted; they need another tightening round.
- `etag-precondition` cannot be accepted (gate design, section 5).
- I did not iterate on replay further.

---

## 1. Commands, in order

Paths are shortened: `S` = skill copy, `A` = holdout/apps/ho-a, `O` = holdout/operators/ho-a/out.

1. Read `S/SKILL.md`, `S/references/*.md`, `S/heuristics/registry.json`, `S/heuristics/CHANGELOG.md`, the tests, grid.json and playwright.config.ts. Later I also read engine and heuristic source in the skill copy to understand the results (allowed).
2. `cd S && npm install` (already installed).
3. `S/bin/t2a.mjs settle A/test-results --out O/settle1`. Took about 1 s.
4. `S/bin/t2a.mjs predict A/test-results --out O/settle1`
5. `node server.mjs` (in A, background, port 4701)
6. `S/bin/t2a.mjs replay --model O/settle1/model.json --grid A/grid.json --runs A/test-results --out O/settle1 --base-url http://localhost:4701`
7. `t2a explain` for the dateOfBirth, slotId, slots query.date, poll, patient path[3] and reasonCode items, written to `O/ev/*.json`. I also unzipped one trace.zip into the scratchpad to see full response bodies, because explain truncates them.
8. I used curl once against /login, /api/v1/auth/login and /api/v1/insurance-plans to look at a live response.
9. **Grid change (evidence, per the triage table).** I backed up the original to `O/grid.orig.json` and appended two rows to `A/grid.json`. The tests were not changed.
   - `r13-aetna-lowercase-member-illness-cancel`: sex "Prefer not to say"; lower-case member id `aet-6491207388153` (r02's valid id, lower-cased); changeReason "Patient illness"; a cancel row with newTimeOfDay "morning".
   - `r14-bcx-mixedcase-email-reschedule`: sex "Prefer not to say"; mixed-case e-mail; member id `bcx4532015112830`; a reschedule row with expectedChangeFee "Waived". That column is not used on reschedule rows; it is there only to separate the conditions.
   - Why: three branch conditions fit equally (changeAction, newTimeOfDay, expectedChangeFee). Three of the original mispredictions came from a value class that only one row had (r06's lower-case member id, r06's "Prefer not to say") or that would mislead once explained (r01's mixed-case e-mail).
10. `pkill -f "node server.mjs"`, then restarted the server for a clean state. **Caution:** that pattern could have killed other operators' app servers if they were running. Afterwards only mine was running, so I cannot tell whether any were killed. After that I killed by PID only.
11. `T2A_APP_VERSION=2.14.0 npx playwright test --repeat-each=2 --output O/test-results-extra -g "r13-|r14-"` (in A). All 8 passed in 11 s. I used a separate output directory because Playwright empties outputDir and would have deleted the original results.
12. `t2a settle A/test-results O/test-results-extra --out O/settle2` and `t2a predict …` on the same pair.
13. `t2a corpus add A/test-results O/test-results-extra --case ho-a-20261124` (56 runs), then `t2a selftest` (18/18).
14. Wrote 9 candidate heuristics in `S/heuristics/learned/` (section 5).
15. `t2a gate --candidate heuristics/learned/etag-precondition.ts --export heuristic --before core.explain.correlate` (FAIL, see section 5)
16. `t2a gate` for date-format and phone-e164 (`--before core.explain.generated`), then `t2a accept` for both.
17. The other six gates, run in parallel (logs in `O/gate-*.log`):
    - keyed-lookup-transformed, blank-to-null, label-code-map, positional-pick, first-available: `--before core.explain.generated`
    - poll-leaves-transient: no `--before`
18. Operator diagnostic `O/diag/mispred.mts`. It is read-only and lists the individual mispredictions with a candidate installed, because the gate gives only counts.
19. `t2a accept` for blank-to-null, first-available, keyed-lookup-transformed and poll-leaves-transient, in sequence. The registry went from v5 to v11.
20. Final run (server restarted by PID):
    - `t2a settle A/test-results O/test-results-extra --out O/final`
    - `t2a predict …`
    - `t2a replay --model O/final/model.json --grid A/grid.json --runs A/test-results,O/test-results-extra --out O/final --base-url http://localhost:4701`
    - My first final replay passed `--runs` twice. Only the last value was used and nothing warned me (section 7).

**Timings (feedback that was asked for):**
- settle: about 1 s
- predict: about 12 s
- replay: about 90 s for 28 rows
- `t2a gate`: **about 3 to 4.5 minutes each**, with 4 corpus cases and about 180 runs
- `t2a accept`: **about 4 to 4.5 minutes each**. It reruns the whole gate, then rewrites the goldens.
- Six gates in parallel: about 10 minutes in total.
- The accept chain for 4 heuristics: about 17 minutes (10:56 to 11:13).

Each accept edits the registry, so accepts cannot run in parallel. A loop of eight heuristics costs roughly an hour of gate and accept time.

## 2. Settle results

| | Fields settled | Residue items |
|---|---|---|
| Baseline (`O/settle1`, 48 runs, library v5) | 277/379 | 127 |
| After two evidence rows (`O/settle2`, 56 runs, v5) | 277/399 | 147 |
| **Final (`O/final`, 56 runs, library v11)** | **284/399** | **138** |

**Final residue by category:**

| Count | Residue | Category |
|---|---|---|
| 106 | field "observed in only one run" | Caused by the engine path-templating bug (section 7, item A), not a real evidence gap |
| 17 | branch "present in some repeats and absent in others" | Same cause |
| 9 | field "no heuristic explains it" | Heuristic gap. These are the slots `query.date` (×3) and the enum codes `sex`, `coverage.type`, `reminderChannel` (×2), `reasonCode`, `changeReason`. The candidates that would settle them were not accepted. |
| 4 | outcome | bookingStatus and changeResult are unexplained. "Cancelled" and "Rescheduled" are constant UI text. |
| 1 | branch "no single feature explains" | `PATCH /appointments/{}`. It is split by the templating bug too. |
| 1 | shape | `POST /api/v1/patients`: the coverage object differs for insurance and self-pay rows. |

**Flows and steps (final):**

- **Existing patient: book, then reschedule or cancel** (28 runs, 14 rows):
  - Sign in: `GET /login` (CSRF meta), `GET /api/v1/session` (401), `POST /api/v1/auth/login`
  - `GET /api/v1/patients?q=` (search), `GET /patients/{}`, `GET /patients/{}/appointments?scope=upcoming`, `GET /patients/{}`
  - `GET /practitioners`, `GET /visit-types`, `GET /availability`, `GET /slots`
  - `POST /slot-holds`, then `POST /appointments` (Idempotency-Key)
  - `GET /appointments/{}`, polled 1 to 4 times
  - Reschedule only, now settled as `if input.changeAction == "reschedule"`: `GET /availability#1`, `GET /slots#1`, then `PATCH /appointments/{}` (If-Match)
  - Cancel: `POST /appointments/{}/cancel` (If-Match)
  - Steps whose IDs contain no digit appear as extra literal steps, for example `GET /appointments/apt_NPxrvsMEnEXL#0`.
- **New patient registration and booking** (28 runs):
  - Sign in, then `GET /insurance-plans`, then `POST /patients`
  - `GET /patients/{}`, `/patients/{}/appointments`, `/patients/{}`. These are flagged as branches only because of the templating bug.
  - Then the same booking chain.
  - The poll is now settled as `until !(body$.status in ["pending_eligibility"])`.
- **Not replayed:** /assets/app.js and /assets/styles.css (static assets).

## 3. Predict results (leave one row out)

| Run | Existing-patient flow wrong | New-patient flow wrong |
|---|---|---|
| Baseline | 2 | 4 (6 in total) |
| After evidence rows | 2 | 0 |
| **Final** | **2** | **0** |

Final counts:
- Existing-patient flow: fields 3403 correct, **2 wrong**, 89 unpredicted. Steps 365 correct, 0 wrong. 3 novel-path runs.
- New-patient flow: fields 3288 correct, 0 wrong, 106 unpredicted. Outcomes 104 correct, 0 wrong.

**Baseline mispredictions:**
1. and 2. r07 and r07-repeat1, `POST /appointments/{}/cancel header.if-match`. The model predicted `"W/\"" + body$.id + ".2\""` but the UI sent version `.1`. Without r07, every cancel row happened to be at version 2. The engine prefers a body source over a header source from the same heuristic (the "fragile header" rule in settle.ts), so the coincidental concatenation beat `resp:…:header.etag`.
3. and 4. r06 and r06-repeat1, `body$.coverage.memberId`. The model predicted `input.memberId` ("bcx-…") but the UI sent upper-case. Only r06 had a lower-case member id. Fixed by evidence (r13, r14).
5. and 6. r06 and r06-repeat1, `body$.sex`. The model predicted `lower(input.sex)`, "prefer not to say", but the UI sent "unknown". Only r06 had that label. Fixed by evidence. The field is now honestly unexplained.

**Remaining:** 1 and 2 (If-Match on r07). `learned.explain.etag-precondition` fixes them, taking the count from 2 to 0 in the gate, but it cannot be accepted (section 5). **The model therefore still fails the "must show 0 wrong" rule.**

## 4. Replay results (final, `O/final/replay.md`; the server was freshly restarted)

No row passes. Every row has to borrow recorded values.

**Existing-patient flow:** 12 rows INCOMPLETE, 2 rows FAIL.

| Rows | Verdict | Main reasons |
|---|---|---|
| r01–r05, r07–r12, r14 | INCOMPLETE | Copied recorded values for slots `query.date` (unaccepted positional-pick), `reminderChannel` and `reasonCode`/`changeReason` (unaccepted label map). Followed the UI run for the branches split by the ID bug. The slot-hold slotId fell back with "pickFirstAvailable not applicable" because the copied, recorded date was used in a new server state; this is a knock-on effect of `query.date` being unsettled. Outcomes 0–1 of 5 are OK. |
| r06, r13 | FAIL | Literal-ID steps such as `GET /appointments/apt_NPxrvsMEnEXL` and its PATCH or cancel were sent with stale recorded IDs and got 401 (the UI got 200). This is the path-templating bug. |

**New-patient flow:** 2 rows INCOMPLETE, 12 rows FAIL.

| Rows | Verdict | Main reasons |
|---|---|---|
| r03, r12 (self-pay, with e-mail) | INCOMPLETE | Copied `sex` and `coverage.type`. Branches followed the UI run. All 4 outcomes OK. |
| r01, r02, r04, r05, r06, r08, r09, r10, r11, r13, r14 (insurance) | FAIL | `POST /patients` returned 422 (the UI got 201), and everything after it fails (404 and 422). The body template comes from the first run (r12, self-pay), so the coverage object has no planId or memberId. This is the "shape" residue; nothing in the heuristic system can fix it. |
| r07 (self-pay, no e-mail) | FAIL | `POST /patients` returned 422. My reading: the template typed `email` as a string, and `typed()` in replay.ts sends `"null"` as a string when the template type is string. So the correct JSON null from `blankToNull` becomes the literal string "null". |

**Outcomes:**
- The new-patient outcomes `appointmentStatus` and `amountDue` are "settled" as `input.expectedStatus` and `input.expectedAmountDue`. That is a tautology: the expected value is asserted against itself (section 7).
- The baseline replay had the same picture, with every row INCOMPLETE or FAIL.

## 5. The improvement loop

**Gate summaries:**

| Heuristic file (S/heuristics/learned/) | General pattern | Gate result | Decision |
|---|---|---|---|
| `date-format.ts` (library) | MM/DD/YYYY input → ISO YYYY-MM-DD (only month-first is registered, to avoid day-first ambiguity) | PASS. 1 gain (dateOfBirth), 0 conflicts, 0 shadows, mispredictions unchanged | **Accepted.** The result is obviously right and nothing changed. |
| `phone-e164.ts` (library) | Phone typed in any punctuation → E.164, default +1 | PASS. 1 gain (phone), 0 conflicts | **Accepted.** Same reason. |
| `blank-to-null.ts` (explainer, low) | Optional input: blank → JSON null, otherwise input or one transform | PASS. 1 gain, `blankToNull(lower(input.email))`, 0 conflicts | **Accepted.** Correct. Replay breaks it by sending the string "null" (section 4). |
| `first-available.ts` (explainer, low) | First record in the chosen category whose availability flag is true | PASS. 3 gains (both slot-hold slotIds and the reschedule PATCH slotId), 0 conflicts | **Accepted.** It is exactly the "first enabled button in the section" mechanism. Repeats choose different slots, and the heuristic follows that. |
| `keyed-lookup-transformed.ts` (explainer, low) | Record picked by key after one transform of the input (typed MM/DD/YYYY date matched against stored ISO date) | PASS. 1 gain, `GET /patients/{}` path[3] = `pickJson(search json, mdyToIso(input.searchDob))`. 3 SHADOWs where it would replace correct correlations if placed first | **Accepted at low precedence.** The shadows are only reported (precedence keeps the existing answers), so I approved. |
| `poll-leaves-transient.ts` (poll) | Poll until a status-like field leaves its transient value(s) | PASS. 2 gains in ho-a (`!(status in ["pending_eligibility"])`) and 2 in dev-b (`!(status in ["PROCESSING"])`). 0 conflicts. 5 shadows, all cases where core.poll.until already wins | **Accepted.** The dev-b gains look right too. |
| `etag-precondition.ts` (explainer, `--before core.explain.correlate`) | If-Match / If-None-Match echoes an earlier ETag (Last-Modified for the If-(Un)Modified-Since headers) | **FAIL**: "settles or resolves nothing". 0 gains, 0 conflicts. **Mispredictions on ho-a went from 2 to 0.** | **Not accepted, because the tool does not allow it.** The gate requires a GAIN, so a heuristic whose only effect is to fix false confidence can never pass, even though SKILL.md says to stop and fix any "wrong". |
| `label-code-map.ts` (explainer, low) | Client-side enum table, display label ↔ API code, learned from runs; unseen key gives no value | **FAIL**: 1 conflict, and mispredictions rose (dev-a 1→3, dev-b 0→8, ho-a 2→7) | **Not accepted, unfinished.** Details below. |
| `positional-pick.ts` (explainer, low) | Element at the position given by a numeric input (N-th tile) | **FAIL**: pub-toolshop mispredictions rose 0→2 | **Not accepted, unfinished.** Details below. |

**Why `label-code-map` was not accepted.** It had 13 gains, all six ho-a enum fields among them, but three things were wrong:
- The dev-b gains were bad. It memorized sort-code reformatting as a table (`"30-90-89"→"309089"`). That is the "coincidence / too loose" case. I tightened it afterwards (no identity entries, keys and values must contain letters), but I did not re-gate.
- The one conflict was `appointmentStatus` changing from `input.expectedStatus` to `mapValue(resp status)`. I think the "after" is better (it is traced to the response rather than tautological). Under the rules I did not approve it.
- My diagnostic showed that the extra "wrong" counts were mostly held-out rows with an **unseen** key: the map evaluates to "missing", and **predict counts that as wrong**. The authoring guide requires unseen keys to give no value, and predict penalizes exactly that (section 7).

**Why `positional-pick` was not accepted.** It had 3 good gains (slots `query.date` = `availability.days[dayIndex-1].date`). In pub-toolshop it fit `cartBadge` = values[quantity-1] of a list of numbers. That is a coincidence; it needs a guard such as "the array must hold records, not scalars".

**Registry:** v5 → v11. The CHANGELOG and goldens were updated by `accept`. Gate reports are in `S/heuristics/gate-reports/`.

## 6. How the final model sources each dynamic value

| Value | How it is sourced |
|---|---|
| Session cookie `hc_sid` | Cookie jar (Set-Cookie). Settled. |
| CSRF, login request | `x-csrf-token` = `resp:GET /login:html.meta.csrf-token`. Settled. |
| CSRF, later writes | `resp:POST /auth/login:body$.csrfToken`; later writes echo the earlier request's header. Settled. |
| `x-request-id` | `gen:uuid` (randomUUID tap-verified). Settled; a fresh value is generated at replay. |
| `Idempotency-Key` on `POST /appointments` | `gen:uuid` (tap-verified). Settled. |
| Password | `input.staffPassword`, secret. Hashed in traces; replay takes it from the grid row. |
| `x-client-version` | Constant "2.14.0". Settled. It will change on release. |
| `Origin` | `{baseUrl}`. Settled. |
| Practitioner and visit-type IDs | `pickJson` by name from `/practitioners` and `/visit-types` (keyed-lookup). Settled. |
| Plan ID | `pickJson` by name from `/insurance-plans`. Settled. |
| Availability `from`/`to` | Clock: today +1d and +14d (relative-date). Settled. |
| Patient ID, existing flow | `pickJson(search json, mdyToIso(input.searchDob))` (new). Settled. |
| Patient ID, new flow | `resp:POST /patients:body$.id`. Settled. The literal-ID split steps for digit-free IDs are flagged. |
| Slot date `query.date` | **Flagged.** The positional-pick candidate settles it but was not accepted. |
| slotId (hold and reschedule) | `pickFirstAvailable(slots json, input.timeOfDay / input.newTimeOfDay; period, available)` (new). Settled. |
| holdToken | `resp:POST /slot-holds:body$.holdToken`. Settled. |
| Appointment ID | `resp:POST /appointments:body$.id`. Used in the path, in `ignoreAppointment`, and in PATCH/cancel. Settled, except the literal-ID split steps, which are flagged. |
| If-Match | `resp:GET /appointments/{}:header.etag` on the full data. Settled, but it **mispredicts when r07 is held out** (section 3). |
| Member ID | `upper(input.memberId)`. Settled. |
| Date of birth | `mdyToIso(input.dob)` (new). Settled. |
| Phone | `e164Nanp(input.phone)` (new). Settled. |
| E-mail | `blankToNull(lower(input.email))` (new). Settled; replay serializes the null wrongly (section 4). |
| Enum codes (sex, coverage.type, reminderChannel, reasonCode, changeReason) | **Flagged.** The label-code-map candidate was not accepted. |
| Coverage body shape (insurance vs self-pay) | **Flagged** (shape residue). Replay sends the first run's shape. |
| Eligibility poll | `until !(status in ["pending_eligibility"])` (new). Settled. |
| Outcome patientMrn | `resp:POST /patients:body$.mrn`. Settled. |
| Outcome confirmationCode | `resp:GET /appointments/{}:body$.confirmationCode`. Settled. |
| Outcomes appointmentStatus and amountDue (new flow) | "Settled" from `input.expected*`, which is tautological. |
| Outcomes bookingStatus, changeResult, Cancelled, Rescheduled | **Flagged.** |
| Signatures, HMAC, WebCrypto | None observed in this app. |

## 7. Where the docs were unclear or the tool got in my way

These are ordered by impact.

**A. Path templating misses digit-free IDs (engine, the biggest problem).**
- `ID_SEG` in `engine/settle.ts` requires a digit for alphanumeric segments (`(?=.*\d)`).
- This app's random IDs (`pat_WPQCYRcvnG`, `apt_NPxrvsMEnEXL`) sometimes contain no digit, about 1 in 6 IDs.
- Each such run creates its own literal step key, for example `GET /appointments/apt_NPxrvsMEnEXL#0`. That produced **106 "observed in only one run" fields, 17 bogus "present in some repeats" branches**, a bogus "no single feature explains" branch, and 401s in replay.
- Adding runs makes it worse: my two extra rows created a new one.
- No heuristic kind can influence step keys, and engine/ is off-limits, so an operator cannot fix this.
- The residue message points to the evidence category ("add rows"), which is the wrong advice here. Candidate signals: the segment varies across runs of the same row, or it appeared in an earlier response body.

**B. Request body shape comes from the first run only (engine).** The "shape" residue makes every insurance row's `POST /patients` fail with 422. The triage table does not list "shape" in any category, and no heuristic kind addresses it. In the same area: `typed()` sends the string "null" when the template type is string, which turns a correct null into an invalid e-mail.

**C. The gate cannot accept a heuristic that only fixes mispredictions.** SKILL.md says any "wrong" is a heuristic bug and must be fixed before using the model. My `etag-precondition` heuristic takes ho-a from 2 wrong to 0 with no conflicts, and the gate rejects it with "settles or resolves nothing". A reduction in mispredictions should count as a gain.

**D. Predict scores "missing" as wrong.** A learned map that correctly returns no value for an unseen key (which the authoring guide requires) appears in prediction.md as "→ (missing: mapValue not applicable) but UI sent …" and is counted as wrong. That contradicts "Unpredicted = honestly flagged".

**E. "Wrong" can be pure evidence, and the docs don't say so.** Three of my six baseline "wrong" items came from a value class that only one row had. Rows fixed them. SKILL.md frames every "wrong" as a heuristic bug, so I first went looking for heuristic fixes.

**F. Tautological outcomes.** When the grid has an `expected*` column, outcomes "settle" as `input.expectedX`. The assertion then compares the expected value with itself, which tests nothing, and it counts as correct in predict and replay. Outcomes should prefer, or require, a response trace. The report should warn about this instead of calling it settled.

**G. An "override" is mentioned but never documented.** The residue says "add grid rows that separate them, or pick one with an override". I found no override mechanism in the docs or the CLI help.

**H. Replay's `--runs` accepts a comma-separated list, but SKILL.md doesn't say so.** Settle and predict take several positional result directories, so I passed `--runs` twice. The second value silently replaced the first, and every original row reported "no UI run of this row to consult", which wasted a replay. It should accept repeated flags, or warn.

**I. Replay never shows response bodies.** A 422 or 401 says only "status 422, UI got 201". I had to probe with curl and reason it out. Including the first few hundred bytes of the error body would have saved a lot of time.

**J. `explain` truncates response bodies to a few hundred characters.** That was not enough to see poll states or the slot list, so I unzipped trace.zip by hand.

**K. Gate and accept are slow,** about 3 to 4.5 minutes each (section 1). Accept reruns the whole gate, then regenerates goldens for all cases. There is no `--candidate` option for `selftest` or `predict`, so trying a heuristic on my own runs without a full gate meant writing my own script (`O/diag/mispred.mts`). The gate also reports misprediction counts but not which items they are, which is exactly what is needed to fix them.

**L. Fixture limits.**
- Fixtures cannot set `jsonType`; every observed value is `'string'`. My null-handling heuristic had to detect the literal "null" instead.
- `FieldFixture` is undocumented beyond one line (for example the optional `field` key).

**M. Rerunning extra grid rows with Playwright.** `outputDir` is wiped on each run. The docs should say to use `--output <new dir>` for extra rows and to pass both directories to settle, predict and corpus add.

**N. Small things.**
- `--before` for `library` or `poll` heuristics has no clear meaning; library fns are global and polls are tried in kind order.
- The engine's "fragile header → prefer body" rule (settle.ts) is what caused the If-Match coincidence. It is not mentioned anywhere in the docs.

**What went well:** the docs were enough to get from instrumented runs to a model. Triage by category made sense once I understood it. Gate reports are clear, and the SHADOW and CONFLICT sections let me reason about precedence. The library-fn route (one registered fn picked up by the core explainers) is the easiest way to extend it.
