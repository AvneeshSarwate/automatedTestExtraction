# Operator report: trace-to-api on advantageonlineshopping.com (pub-aos)

Skill copy used: `holdout/operators/pub-aos/trace-to-api` (only this copy). App suite: `holdout/apps/pub-aos`.
Scope: the **account** flow. The **purchase** flow is **blocked**: all 16 purchase runs failed because the site went down. The engine excluded them automatically.
The test suite was **not** rerun. The existing `--repeat-each=2` results were used as they were: 11 passed account runs, because A06 passed once and its repeat failed.

## Output files

| Path (under `holdout/operators/pub-aos/`) | Status |
|---|---|
| `out/final/model.json`, `out/final/report.md`, `out/final/residue.json` | **FINAL**: model settled with the learned library v10 plus `out/decisions.json` |
| `out/final/prediction.md`, `out/final/prediction.json` | **FINAL**: leave-one-row-out check of the final model |
| `out/decisions.json` | **FINAL**: one operator branch decision (see §5) |
| `out/replay-A02/replay.md`, `replay.json` | **FINAL**: live replay of row A02 with the final model |
| `out/replay-A01/replay.md`, `replay.json` | final for row A01. It was replayed with the `out/settle2` model, which differs from the final model only by the branch decision. That decision does not affect A01, a "direct" row where step #15 is absent either way. |
| `trace-to-api/heuristics/learned/xml-element.ts` (+ gate and accept reports in `trace-to-api/heuristics/gate-reports/`) | **FINAL**: accepted learned heuristic |
| `out/settle1/` | intermediate: baseline with library v9 |
| `out/settle2/` | intermediate: after the heuristic, before the decision |
| `out/explain/*.json` | intermediate evidence. ⚠ **These contain plaintext passwords** taken from SOAP request bodies (see §8). Delete them before sharing. |

## 1. Commands run, with timings

All commands were run from `holdout/operators/pub-aos`. `T=trace-to-api/bin/t2a.mjs`, `R=../../apps/pub-aos/test-results`, `G=../../apps/pub-aos/grid.json`.
I skipped `npm install` because `node_modules` was already in the copy. I also skipped `install-fixture` and the grid run: the suite was already instrumented with fixture 1.1.0, identical to `capture/fixture.ts`, and a rerun was forbidden.

| # | Command | Wall time | Result |
|---|---|---|---|
| 1 | `$T settle $R --out out/settle1 --grid $G` | 2.7 s | 273/313 fields settled, 66 residue items |
| 2 | `$T predict $R --out out/settle1 --grid $G` | 8.9 s | 2 wrong fields + 1 wrong outcome |
| 3 | `$T explain $R --item "<id>" --out out/explain/<n>.json --grid $G` (×10 items) | about 2.6 s each | evidence |
| 4 | `$T corpus add $R --case pub-aos-20261125 --grid $G --note "..."` | 10.9 s | 28 runs added, secrets replaced by placeholders |
| 5 | `cd trace-to-api && ./bin/t2a.mjs gate --candidate heuristics/learned/xml-element.ts --export heuristic --before core.explain.generated` | 42.2 s | **FAIL**: 1 of my own fixtures failed |
| 6 | same gate, after the fixture fix | 42.4 s | **PASS** |
| 7 | `./bin/t2a.mjs accept --candidate heuristics/learned/xml-element.ts --export heuristic --before core.explain.generated --rationale "..."` | 42.5 s | registry v10, goldens regenerated for 4 cases |
| 8 | `$T settle $R --out out/settle2 --grid $G` | 2.9 s | 276/313 fields, 63 residue items |
| 9 | `$T predict $R --out out/settle2 --grid $G` | 10.2 s | 2 wrong fields + 1 wrong outcome (unchanged) |
| 10 | `$T settle $R --out out/final --grid $G --decisions out/decisions.json` | 2.9 s | 276/313 fields, 62 residue items |
| 11 | `$T predict $R --out out/final --grid $G --decisions out/decisions.json` | 10.7 s | steps 308/0/0 |
| 12 | `curl -s -o /dev/null -w "%{http_code}" https://advantageonlineshopping.com/` at 10:44:31 | <1 s | 200 |
| 13 | `$T replay --model out/settle2/model.json --grid $G --runs $R --out out/replay-A01 --rows A01-us-direct-login` at 10:44:39 | 5.4 s | INCOMPLETE |
| 14 | `curl ...` at 10:45:46 | <1 s | 200 |
| 15 | `$T replay --model out/final/model.json --grid $G --runs $R --out out/replay-A02 --rows A02-de-wrong-then-right` at 10:45:54 | 2.9 s | INCOMPLETE |

No command came close to the 5-minute limit. Gate and accept took about 42 s each, which is within the expected "under a minute".

## 2. Settle results (final model)

- **Fields settled: 276/313.** Settled fields by class: 179 constant, 94 correlated, 2 transformed, 1 cookie. Flagged fields: 21 unexplained and 16 derived (client-side state).
  The baseline with library v9 was 273/313.
- **Runs:** 28 total. 11 account runs used. 17 excluded as failed: 16 purchase runs and A06-repeat1.
- **Flows:** 1, `account {row}`. It has 6 rows and 28 replayed steps:
  - 3 catalog/config GETs and 6 HTML view templates.
  - 2 `GET /order/api/v1/carts/{userId}` calls.
  - 17 `POST /accountservice/ws/{}#0..#15` SOAP calls.
  - Every step's condition is `always`, except `#15`, which is `if input.loginMode == "wrongFirst"` (operator decision).
- **Not replayed** (correct): CSS, JS, fonts, images, `/catalog/fetchImage`, and Google Analytics, Tag Manager and DoubleClick traffic.

**Residue by category (final, 62 items):**

| Category | Count | Items |
|---|---|---|
| run excluded (failed) | 17 | all purchase runs; A06-repeat1 |
| decision: client-side state | 16 | Google Analytics cookies (`_ga`, `_gid`, `_ga_*`) set by page JS |
| heuristic gap / **engine defect** | 21 | `#2 body` (AccountCreate), `#5 body`, and `path[2]`, `soapaction` and `body` of `#6–#11` and `#14`. Root cause is in §8 (problem 1): SOAP operation names are templated as ids, so different operations share one step id. |
| decision: outcome only matches the test's own input | 6 | accountCity, accountCountry, loggedInUser, registeredUser, updatedCity, updatedPhone |
| outcome unexplained | 2 | accountName, updatedName (`first + " " + last`, built from two XML elements) |
| evidence | 0 left | the `#15` branch was closed by an operator decision |

The 6 "matches only the test's own input" outcomes are **not** really browser-only. For example, `cityName` is in the `GetAccountByIdNewResponse` XML. They could not be traced because of the same step-misalignment defect.

## 3. Predict results (final)

`account {row}`: 11 held-out runs, 0 on a novel path.
- Fields: 2960 correct, **2 wrong**, 385 unpredicted.
- Steps: **308 correct, 0 wrong, 0 unpredicted**. Before the branch decision this was 297/0/11.
- Outcomes: 13 correct, **1 wrong**, 90 unpredicted.

Mispredictions (false confidence):
1. `[A01-repeat1] POST /accountservice/ws/{}#10 cookie._ga_56EMNRF2S2`: the model copies the cookie from an earlier request (`req:GET /css/images/SafePay.png#0`), giving `...t1795552830$j50...`. The UI sent `...t1795552831$j49...`.
2. `[A04] POST /accountservice/ws/{}#11 cookie._ga_56EMNRF2S2`: same mechanism. Google Analytics JS rewrites this cookie with a seconds timestamp, and the copy-from-earlier-request explanation only held by timing coincidence.
3. `[A06] outcome updatedCountry`: the model predicted "Spain", but the UI showed "Portugal".
   - Cause: A06 is the only wrongFirst row that changes country, and it has only one passing run.
   - In the other wrongFirst rows (A02, A04) the country is unchanged, so a response read *before* the update fits by coincidence. This is aggravated by the step misalignment.
   - Category: evidence. It needs a second A06 run or another wrongFirst row that changes country. Note that the test itself deliberately does not assert this outcome ("the server does not always store the chosen country faithfully").

**The skill says any "wrong" must be fixed before the model is used. I could not reach 0 wrong.** Mispredictions 1 and 2 cannot be fixed with any heuristic kind: an explainer can only *add* candidates, and the engine prefers a replayable correlation over the "client-side state" cookieJar answer. Misprediction 3 needs UI reruns, which are forbidden. In practice 1 and 2 are harmless, because the server ignores GA cookies, but they are real false confidence by the skill's own definition.

## 4. Replay results

I followed the revised plan: 2 rows, one row per command with `--rows`, 70 s between the two commands, and curl returned 200 before each. Only the app origin was contacted. Account flow only; purchase was not replayed.

| Row | Verdict | Steps sent | Statuses | Outcomes asserted |
|---|---|---|---|---|
| A01-us-direct-login | **INCOMPLETE** | 27/28 (#15 is correctly absent for direct rows) | all 200, matching the UI | 1/10 ok (updatedCountry). The rest are unsettled or not reached. |
| A02-de-wrong-then-right | **INCOMPLETE** | 28/28 | all 200, matching the UI | 2 ok: loginError "Incorrect user name or password." and updatedCountry "Germany" |

Why the verdicts are INCOMPLETE: replay copied recorded UI values for all flagged fields. Those were the GA cookies, the AccountCreate body, the `#5` login body, and the misaligned SOAP calls `#6–#14`.

**What actually happened on the server:**
- **Registration failed in both replays.** `AccountCreateResponse` returned `success=false`, "User name already exists", inside an HTTP 200. The AccountCreate body was borrowed from the UI run, and that username already exists.
- Replay does not detect this, because it compares statuses and settled outcomes only.
- Everything after that (login, Basic-auth cart call, view/update account, logout) succeeded against the **account the UI run created** (userIds 490331759 and 961277128).
- So the settled correlation chain works live: userId, `Basic` credential and base64Token from the login response. But "register" was not really exercised.

## 5. Improvement loop

I made one heuristic attempt with two gate runs, plus one operator decision. That is within the limit of 3 attempts.

**Triage of the baseline residue (66 items):**
- The SOAP request bodies, and the Basic `Authorization` header on the carts call, were "no heuristic explains it". That is a real heuristic gap: XML is opaque to the engine. JSON and form bodies are split into fields, but an XML response is only exposed as `raw` HTML text.
- The `#6–#14` `path[2]`/`soapaction` items are an engine defect (§8, problem 1). No heuristic kind can change step identity, and I am not allowed to modify `engine/`.
- The GA cookies are a decision item: analytics, not app state.
- The `#15` branch was evidence or decision: two conditions fit equally.

**Attempt 1: `learned.explain.xml-element`.** The general mechanism is XML/SOAP traffic.
- It registers `xmlText(doc; {tag})`: the text of the single element with that local name, with the namespace prefix ignored. Repeated or missing element means no value.
- It proposes:
  - (a) element refs, optionally behind an auth-scheme prefix such as `"Basic "` or `"Bearer "`;
  - (b) a whole XML request-body template, where each leaf text is a grid input (direct or through a registered transform such as `toBool`) or such an element.
- Any leaf that cannot be explained leaves the field flagged.
- Guard: a short, low-entropy leaf may not come from a document ref.
- It has 5 fixtures: 2 positive, 3 negative (unexplained leaf, low-entropy coincidence, repeated element name).
- Precedence is LOW (`--before core.explain.generated`), as the docs recommend.

**Gate run 1 (agent view): FAIL**, 34/35 fixtures. My positive body fixture used 4-digit ids, and my own low-entropy guard rejected them. The guard behaved correctly, so I fixed the fixture to use 6-digit ids instead of loosening the guard.

**Gate run 2 (operator view): PASS**, 35/35 fixtures.
- GAIN 3, all in pub-aos:
  - `carts#0 header.authorization` = `"Basic " + xmlText(resp #3 raw; t_authorization)`
  - `#3 body` (AccountLogin) = template using `xmlText(req #2 body; email)`, `input.password` and `xmlText(req #2 body; loginName)`
  - `#4 body` (AccountLogout) = template using `xmlText(resp #3; userId)` and `"Basic " + xmlText(resp #3; t_authorization)`
- CONFLICT 0, EXCLUDED 0, RESOLVED 0.
- SHADOW 6: equivalent `between()` versus `xmlText()` answers for the same values. These are harmless and stay with the existing answers.
- Mispredictions: dev-a 0→0, dev-b 0→0, pub-toolshop 0→0, pub-aos 3→3.
- Other corpus cases: 0 gains and 0 changes.

**Why I approved:** I checked each GAIN against the actual SOAP payloads in the traces. For example, the login response really carries `<ns2:t_authorization>` equal to the base64 part of the cart call's `Authorization: Basic ...`, and `<ns2:userId>` equals the logout `loginUser`. There were no conflicts and no new mispredictions. I ran accept with the same `--before` and no `--approve` (no conflicts), which produced registry v10.

**Operator decision** (`out/decisions.json`): for `#15`, the grid could not separate `allowOffers == "no"` from `loginMode == "wrongFirst"`, because they are perfectly confounded in rows A02, A04 and A06. The spec shows that wrongFirst adds one extra AccountLoginRequest, so I chose `input.loginMode == "wrongFirst"`. After this, predicted steps went from 297/0/11 to 308/0/0.
The better long-term fix is a grid row with `allowOffers=no` and `loginMode=direct`, or `yes` with `wrongFirst`.

I did not spend the remaining attempts: what is left is an engine defect or an engine limitation, not a heuristic gap. I closed the loop with **21 heuristic-gap items still open**, all caused by the step-identity defect.

## 6. Dynamic values the API test must handle

| Value | Where it is used | How the final model sources it |
|---|---|---|
| userId / accountId | cart path `/order/api/v1/carts/{}`; `loginUser` in logout; `accountId` in GetAccountById/Addresses/PaymentPrefs/Update | **Correlated** for `carts#0/#1 path` (from the login response `userId`) and for the `#4` logout body. **Flagged** in `#6–#14`: the bodies are unexplained because of step misalignment, so replay borrows the recorded value. |
| Basic credential (`base64(user:password)`) | `Authorization` header on carts; `base64Token` inside SOAP bodies | **Correlated**: `"Basic " + xmlText(login response; t_authorization)` for carts#0 and the #4 body. carts#1 copies carts#0. **Flagged** inside the `#6–#14` bodies. |
| Login name / username (test-generated: prefix + time suffix, recorded only via `cap.note('generated')`) | AccountCreate `loginName`; later login bodies | **Flagged** in AccountCreate (`#2 body`, unexplained). There is no source: it is not a grid input and not a response value. Later steps correlate to the `#2` request body. In replay the recorded name is reused, which causes the "User name already exists" failure. The API test must generate a unique name itself. |
| Email (`username@emailDomain`) | AccountCreate; first login | Same as username: **flagged** in `#2`, then correlated from the `#2` request body. |
| Password (secret) | AccountCreate; login | `input.password` (secret, taken from the grid in memory) in the `#3` body. **Flagged** in `#5`: that request sends `wrongPassword` in wrongFirst rows and `password` in direct rows, and no single expression fits both. |
| Wrong password (secret) | the failed login | **Flagged** (see `#5`). |
| countryId (`"<Country name>,<iso>"`, for example `United States,us`) | AccountCreate; AccountUpdate | **Flagged**: inside unexplained bodies. It needs a lookup by name in the `GetCountriesResponse`. `keyed-lookup` only handles JSON and HTML `<select>`, not XML. |
| allowOffersPromotion (yes/no → true/false) | AccountCreate | **Flagged** inside the `#2` body. `toBool(input.allowOffers)` would fit, but the body also contains the username. |
| new first name / phone / city / country | AccountUpdate | **Flagged**: the update body is in the misaligned `#10`/`#11`. |
| SOAP operation name (`path[2]`, `SOAPAction`) | every accountservice call | Constant for `#0–#5`, `#12`, `#13` and `#15`. **Flagged** for `#6–#11` and `#14`: the same step id is a different operation depending on loginMode (engine defect). |
| `userCart` cookie | most requests | Constant (URL-encoded `{"userId":-1,"productsInCart":[]}`). |
| Google Analytics cookies | most requests | **Flagged** as client-side state, or falsely "correlated" from an earlier request (2 mispredictions). They should simply be dropped in an API or load test. |
| Branch: extra login attempt | `#15` | `if input.loginMode == "wrongFirst"` (operator decision). |
| Outcomes | loginError | **Settled** from the response `<ns2:reason>`. updatedCountry is settled but mispredicted for A06. The other 8 are flagged. |

## 7. What an API or load test of this flow could and could not cover

**Could cover, with what is settled now:**
- Catalog and config GETs.
- Country list.
- Login, with the response `userId` and Basic credential correctly chained into the cart call and logout.
- The failed-login error message ("Incorrect user name or password." is asserted from the response).
- Logout.
- HTTP status of every call.

As a load test these give realistic login, cart-lookup, account-read and update request mixes against a known account. Both live replays ran all of these with 200s and the correct chain.

**Could not cover, or not without manual work:**
1. **Registration.** The username is generated by the test and is not in the grid or any response, so the model cannot produce a fresh one. Replay reused the recorded name, and the server rejected the registration inside an HTTP 200, which replay did not flag. An API or load test needs a per-iteration unique username (for example `prefix + VU + iteration`). Each virtual user also needs its own account, or a pre-created account pool.
2. **View account, edit account and verify after login (`#6–#14`).** The request bodies are flagged because of the step-misalignment defect. Replay only "worked" by copying recorded bodies, so it hit the UI run's account with a fixed accountId and token. That cannot be parameterised for many users without hand-editing.
3. **Business assertions on account data** (name, city, phone and country after update). All of them are in the SOAP responses but untraced, for the same reason. So the API test can check statuses, but not that the update was stored.
4. **SOAP-level failures.** Every SOAP error comes back as HTTP 200 with `success=false`, so a status-only check gives false passes.
5. **Account lockout.** The config response says `numberOfFailedLoginAttemptsBeforeBlocking=3`. Repeating the wrongFirst row against a shared account, especially under load, will lock it.
6. **The purchase flow** is entirely out of scope (blocked by the outage).
7. **Load-safety:** this public practice site went down under ordinary UI-suite load. Any load test against it would be inappropriate; use a private instance.

## 8. Doc and tool problems

1. **Step-identity defect (biggest problem; engine, not fixable by me).**
   - The `ID_SEG` "long mixed-case random token" pattern in `engine/settle.ts` (`/^(?=(?:.*[A-Z]){3})(?=.*[a-z])[A-Za-z0-9_-]{16,}$/`) matches CamelCase SOAP operation names such as `GetAccountByIdNewRequest` and `AccountLoginRequest`.
   - As a result, every accountservice call becomes `POST /accountservice/ws/{}#n`, and steps are aligned by occurrence number.
   - The one extra login in wrongFirst rows shifts every later index. That causes 21 unexplained fields and the untraceable outcomes, makes the `#15` branch look like a branch, and contributes to the updatedCountry misprediction.
   - No heuristic kind (request, explainer, branch, poll, library) can influence step keys, so the improvement loop cannot fix this. The docs do not mention the limitation.
2. **XML is opaque.** JSON and form bodies are flattened into fields, but XML responses go through the HTML parser (only `raw`), and XML request bodies stay one string. I closed part of this with a learned heuristic, but it belongs in `engine/values.ts`. `keyed-lookup` likewise does not handle XML records (`countryId`).
3. **False confidence on JS-rewritten cookies.**
   - The correlator copies GA cookies from earlier requests even though capture recorded `cookie.js` rewrites, which produced 2 "wrong" results.
   - The skill says "must show 0 wrong — stop and fix". But explainers cannot veto other candidates, so there is no permitted way to fix this.
   - Several of those correlations also point at **non-replayed static-asset requests** (for example `req:GET /css/images/FacebookLogo.png#0:cookie._ga`), so replay reports "source not available". The "explanations that need a non-replayed request lose" rule did not catch them.
4. **Replay misses application-level failures.** The AccountCreate failure (HTTP 200 with `success=false`) did not change the verdict. It is only visible by reading `replay.json` response snippets.
5. **Test-generated values are not supported or documented.** The suite records the username with `cap.note('generated', ...)`, but the engine ignores notes. The docs do not say how a value the *test* generates (not the app) should be modelled: grid column, generator, or value hook.
6. **Misleading residue text.**
   - Every unexplained field says "in 11/11 runs the trace did not record some earlier response bodies (evidence gap...)". But all SOAP bodies were captured (fixture 1.1, `net.body`). This points triage at "rerun", which would not help.
   - The outcome reasons say "the app keeps client-side state ... may never reach the server" for values that are in the responses.
7. **`t2a explain` writes plaintext secrets.** `ev.json` contains passwords and wrong passwords from the SOAP request bodies, although captures hash secrets and `corpus add` scrubs them.
8. Smaller issues:
   - `t2a selftest` cannot test a candidate that is not yet in the registry, so the only way to run new fixtures is a full gate (about 42 s).
   - The gate report truncates long constants (`"...soap:Envelope xmln..."`), so it is hard for an operator to check an XML template from the report alone.
   - The prediction headline counts "Fields ✗ 2" while the mispredictions list has 3 entries (one is an outcome).
   - `--rows` is in the CLI help but not in SKILL.md.
   - The `report.md` header says "runs: 11" while the CLI says "runs 28". Both are right (passed vs. total) but neither is labelled.
