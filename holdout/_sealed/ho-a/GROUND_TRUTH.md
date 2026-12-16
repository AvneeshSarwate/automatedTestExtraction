# GROUND TRUTH — ho-a "Harbor Clinic" front-desk scheduling SPA

App dir: `holdout/apps/ho-a`. Server: `node server.mjs` → `http://localhost:4701` (Playwright `baseURL` is
`http://localhost:4701`). Single origin; port 4702 is **not** used. Vanilla-JS SPA (History API routing,
`public/app.js`) over a JSON REST API under `/api/v1`. All state in memory.

Two business flows, generated from the 12 rows of `grid.json` (24 tests; 48 with `--repeat-each=2`):

* **Flow A** `tests/new-patient-booking.spec.ts` — "register and book — <row.id>": staff sign-in → register a new
  patient → book an appointment → wait for asynchronous insurance eligibility.
* **Flow B** `tests/change-appointment.spec.ts` — "<changeAction> — <row.id>": staff sign-in → search a
  pre-seeded patient → book an appointment (same sub-flow as A) → **reschedule** or **cancel** it (branch on
  `row.changeAction`).

Shared helpers: `tests/helpers.ts` (`signIn`, `pickDayAndTime`, `bookAppointment`).

---------------------------------------------------------------------------------------------------------
## 0. Conventions that apply to every API request made by the SPA (`api()` in app.js)

| Field | Origin |
|---|---|
| `Accept: application/json` | constant |
| `X-Request-ID` | client-generated, `crypto.randomUUID()` **per request** (new for every call, incl. each poll). Server ignores it. |
| `X-Client-Version: 2.14.0` | constant. Server ignores it. |
| `Content-Type: application/json` | constant, only when a body is sent. **Server requires it** on POST/PATCH with a body (415 otherwise). |
| `X-CSRF-Token` | sent on every non-GET. Value = `store.csrf` (see §1). **Server validates** on every POST/PATCH/DELETE (incl. login): must equal the CSRF token bound to the session in the `hc_sid` cookie, else `403 csrf_failed`. |
| Cookie `hc_sid` | HttpOnly session cookie set by the server (browser sends automatically, `credentials: same-origin`). Never touched by JS. |
| `Origin` | browser-added on POST/PATCH/DELETE. Server: if present must equal `http://<Host header>`, else `403 bad_origin`. Absent is accepted. |
| `X-Request-ID`/`X-Client-Version`/`Accept`/`Referer`/`User-Agent` | not validated. |

Auth: every `/api/v1/*` route except `GET /api/v1/session` and `POST /api/v1/auth/login` requires a session
whose `userId` is set (logged-in) → otherwise `401 unauthenticated`.

Idempotency, ETag/If-Match, holds: see the individual requests.

---------------------------------------------------------------------------------------------------------
## 1. Common sub-flow: sign in (both flows, step "sign in")

Test: `page.goto('/login')`, `cap.fill('staffEmail')`, `cap.fill('staffPassword')` (secret), click "Sign in".

| # | Request | Notes |
|---|---|---|
| S1 | `GET /login` (HTML document) | Server renders the SPA shell. If the request has no valid `hc_sid` cookie (always true in a fresh browser context), it creates an **anonymous session** and responds `Set-Cookie: hc_sid=<random base64url 32 bytes>; Path=/; HttpOnly; SameSite=Lax; Max-Age=28800`. The HTML contains `<meta name="csrf-token" content="<anon session csrf>">` (random base64url 32 bytes, bound to that anonymous session). Any non-`/api/`, non-`/assets/` GET path serves the same shell (SPA fallback). |
| S2 | `GET /assets/styles.css`, `GET /assets/app.js` | static, constant. |
| S3 | `GET /api/v1/session` | Bootstrap call made by app.js on load. Cookie = anon `hc_sid`. Returns **401** `{error:"unauthenticated"}` (anonymous session has no user). On 200 (not in these flows) it would return `{user, csrfToken}` and the app would use that `csrfToken`. Before S3 the SPA sets `store.csrf` = meta tag content. (If the path was not `/login` or `/` the app would store `sessionStorage['hc.returnTo']`; with `/login` nothing is stored.) |
| S4 | `POST /api/v1/auth/login` | see below |

**S4 `POST /api/v1/auth/login`**
* Header `X-CSRF-Token` = **from the DOM**: the `<meta name="csrf-token">` content of the S1 HTML document
  (equivalently: the CSRF token of the anonymous session identified by the S1 `Set-Cookie`). Server validates it
  against the session of the `hc_sid` cookie sent → `403 csrf_failed` if missing/wrong or if no session cookie.
* Cookie `hc_sid` = from S1 `Set-Cookie`.
* Body `{ "email": <grid staffEmail>.trim(), "password": <grid staffPassword> }` (password secret; no transform).
  Server lowercases+trims email, verifies scrypt hash. Wrong → `401 invalid_credentials`.
* Response 200 `{ user:{id,name,email,role}, csrfToken }` and **`Set-Cookie: hc_sid=<NEW sid>`** — session is
  rotated: the anonymous session is deleted, a new logged-in session is created with a **new CSRF token**.
  The client sets `store.csrf = response.csrfToken` (in memory only, never persisted).
* **From here on every non-GET request's `X-CSRF-Token` = `csrfToken` from the S4 response body**, and the cookie
  is the rotated `hc_sid` from the S4 `Set-Cookie`. The meta-tag token / old cookie no longer work.
* Staff accounts (seeded): `jlee@harborclinic.test` / `Sched!2026` (Jordan Lee, scheduler),
  `mortiz@harborclinic.test` / `FrontDesk#88` (Maria Ortiz, front_desk), `kpatel@harborclinic.test` /
  `Superv1sor$` (Kiran Patel, supervisor). Role has no effect on any flow.

After login the SPA `history.replaceState`s to `/patients` (`sessionStorage['hc.returnTo']` absent →
default `/patients`). The search view makes **no request** on render (recent patients come from
`localStorage['hc.recentPatients']`, which is empty in a fresh context).

---------------------------------------------------------------------------------------------------------
## 2. Common sub-flow: book an appointment (`bookAppointment`, both flows)

Starts on the patient chart `/patients/:patientId`; test clicks "Book appointment" → SPA route
`/patients/:patientId/book`.

| # | Request | Field origins |
|---|---|---|
| B1 | `GET /api/v1/patients/{patientId}` | `patientId` from the chart route = the patient id obtained earlier (Flow A: A2 response `.id`; Flow B: chosen search result `.id`). |
| B2 | `GET /api/v1/practitioners` | **cached per page load** (in-memory Promise cache `store.ref`): sent only the first time the booking view renders in this page load. In both flows the booking view renders once → sent once. Response `items[]: {id,name,specialty,specialist,visitTypeIds[]}`. |
| B3 | `GET /api/v1/visit-types` | same caching rule as B2. Response `items[]: {id,name,durationMin,category,selfPayCents,cancellationFeeCents}`. |
| B4 | `GET /api/v1/availability?practitionerId=…&visitTypeId=…&from=…&to=…` | Fired when the visit-type `<select>` changes with both selects set (practitioner change first resets/clears). `practitionerId` = `id` of B2 item whose `name` == grid `practitioner` (option label → value). `visitTypeId` = `id` of B3 item whose `name` == grid `visitType` (only visit types in the practitioner's `visitTypeIds` are offered). `from` = D1, `to` = D10 where **D1..D10 = the next 10 weekdays (Mon–Fri) strictly after today, in the browser's local calendar**, formatted `YYYY-MM-DD` (computed client-side by `upcomingClinicDays(10)`: start today at 12:00 local, add 1 day repeatedly, skip Sat/Sun; no holiday calendar). Response only decorates the day buttons ("N open"/"Full"; Full → button disabled). Not awaited by the test; no later request depends on it. |
| B5 | `GET /api/v1/slots?practitionerId=…&visitTypeId=…&date=…` | Fired on click of day button `day-{dayIndex}`. `practitionerId`/`visitTypeId` as B4. `date` = **D[grid `dayIndex`]** (1-based index into the D1..D10 list; computed client-side from the client clock). Response `{date, practitionerId, visitTypeId, durationMin, slots:[{slotId,startsAt,endsAt,period,available}]}`; slots ordered by start time; starts every 15 min in 08:00–12:00 ("morning") and 13:00–17:00 ("afternoon") local time, only starts where start+duration fits the block. `available` = no overlapping non-cancelled appointment for the practitioner, no overlapping unexpired hold **of another session**, and start in the future. |
| B6 | `POST /api/v1/slot-holds` | Fired on click of a time button. Body `{ "slotId": <selected>, "visitTypeId": <same as B5> }`. **`slotId` = from B5 response: the first element (in response order = earliest `startsAt`) of `slots` with `period == grid timeOfDay` and `available == true`** (the test clicks the first enabled button inside `slots-{timeOfDay}`). `slotId` is server-generated but deterministic: `base64url("<practitionerId>|<YYYY-MM-DD>|<HH:MM>")`. Response **201** `{holdToken, slotId, startsAt, endsAt, expiresAt}`; `holdToken` = `"hld_" + base64url(18 random bytes)`; hold TTL 5 min, bound to the session. Server: deletes any existing hold of this session, then `409 slot_unavailable` if the slot is no longer free (race with another session). On 409 the UI shows `slot-error`, re-issues **B5** for the same date, and the test picks again (`cap.choose('dayIndex')` + `cap.choose('timeOfDay')` are logged again, the day button click also re-issues B5). Up to 4 attempts. Normally no conflict occurs. |
| B7 | `POST /api/v1/appointments` | see below |
| B8…Bn | `GET /api/v1/appointments/{appointmentId}` (polling) | see below |

Client-side on B6 success: `draft.idempotencyKey = crypto.randomUUID()` (generated **once per successful hold**,
reused if the same booking is re-submitted after an error); a countdown is rendered from `expiresAt` (display only).

**B7 `POST /api/v1/appointments`** (step "confirm booking"; test fills `reason`, chooses `reminderChannel` radio)
* Header `Idempotency-Key` = client-generated UUID v4 from `crypto.randomUUID()` created at B6 success.
  Server: required, must match `^[A-Za-z0-9-]{16,64}$` else `400 idempotency_key_required`. Stored per
  (session, key) with a SHA-256 fingerprint of the JSON body: same key + same body → the stored response is
  replayed (`Idempotent-Replayed: true`, no new appointment); same key + different body → `422 idempotency_key_reused`.
* Header `X-CSRF-Token` = S4 `csrfToken`.
* Body:
  * `patientId` = the patient id (Flow A: A2 `.id`; Flow B: chosen search result `.id`; also = B1 `.id`).
  * `practitionerId` = as B4 (name→id via B2).
  * `visitTypeId` = as B4 (name→id via B3).
  * `holdToken` = B6 response `holdToken`.
  * `reason` = grid `reason`, `.trim()`.
  * `reminderChannel` = radio value: grid `"Text message (SMS)"` → `"sms"`, `"Email"` → `"email"`.
* Server validates: patient exists; reason 1–200 chars; channel ∈ {sms,email} and `email` requires the patient to
  have an email (`422 validation_failed`); hold exists, belongs to **this session**, not expired
  (`409 hold_expired`); `hold.practitionerId == practitionerId` and `hold.visitTypeId == visitTypeId`
  (`422 hold_mismatch`). The appointment's time comes **only from the hold** (server state), not from the body.
  Hold is consumed (deleted).
* Response **201** + `Location: /api/v1/appointments/{id}` + `ETag: W/"{id}.1"`. Body = appointment
  `{id ("apt_"+12 random base62), confirmationCode ("HC-"+6 chars from ABCDEFGHJKLMNPQRSTUVWXYZ23456789, random),
  status, patient, practitioner, visitType, startsAt, endsAt, reason, reminderChannel, coverage, amountDue,
  rescheduleCount:0, cancellation:null, version:1, …}`.
  * Patient coverage **insurance** → `status:"pending_eligibility"`, `amountDue:null`, `coverage.eligibility:"pending"`,
    and the server schedules an **asynchronous eligibility job** (setTimeout 1200–2499 ms, uniform random).
  * Patient coverage **self_pay** → `status:"confirmed"` immediately, `amountDue` = self-pay price (formula §5).
* Client stores the response `ETag` and `history.pushState`s to `/appointments/{id}` (`id` = B7 response `.id`).

**B8…Bn `GET /api/v1/appointments/{id}`** — eligibility polling (step "wait for eligibility")
* `id` = B7 response `.id`.
* The view issues the GET immediately; while response `.status == "pending_eligibility"` it waits
  `Retry-After` seconds (server sends `Retry-After: 1` only while pending; client default 1 s) and GETs again,
  max 31 GETs. Stops at the first response with any other status.
* Self-pay: exactly **one** GET (already `confirmed`). Insurance: typically **2–4** GETs (count is
  timing-dependent; the job finishes 1.2–2.5 s after B7); all but the last return `pending_eligibility`.
* Eligibility job (server-side, flows only through server state): digits = stored `memberId` with all non-digits
  removed; eligible iff `digits.length >= 8` and the **Luhn checksum** is valid. Eligible → `status:"confirmed"`,
  `coverage.eligibility:"eligible"`, `amountDue` = copay (§5); not eligible → `status:"insurance_review"`,
  `coverage.eligibility:"not_verified"`, `amountDue:null`. In both cases `version` → 2 (ETag `W/"{id}.2"`).
  Self-pay appointments stay at version 1.
* Every GET response carries `ETag: W/"{id}.{version}"`; the client keeps the **latest** one for If-Match (Flow B).

---------------------------------------------------------------------------------------------------------
## 3. Flow A — register new patient and book

Sequence: S1–S4 → A1 → A2 → A3/A4 → B1–Bn.

| # | Request | Trigger |
|---|---|---|
| A1 | `GET /api/v1/insurance-plans` | click nav link "New patient" (SPA route `/patients/new`). Cached per page load (first render only → sent once in Flow A; never sent in Flow B). Response `items[]: {id,name,payer}`. |
| A2 | `POST /api/v1/patients` | click "Register patient" (after client-side validation) |
| A3 | `GET /api/v1/patients/{id}` | chart view after A2 (`pushState /patients/{id}`), parallel with A4 |
| A4 | `GET /api/v1/patients/{id}/appointments?scope=upcoming` | same; `scope=upcoming` constant |
| B1… | booking sub-flow (§2) | click "Book appointment" |

**A2 `POST /api/v1/patients` body** (X-CSRF-Token = S4 csrfToken)
* `firstName` = grid `firstName`.trim()
* `lastName` = grid `lastName`.trim()
* `dateOfBirth` = grid `dob` (`MM/DD/YYYY`) → `YYYY-MM-DD` (client `parseUsDate`; the input has a mask that keeps
  only digits and re-inserts slashes, which leaves the grid's MM/DD/YYYY unchanged). e.g. `03/14/1988`→`1988-03-14`.
* `sex` = option value for grid label: `Female`→`female`, `Male`→`male`, `Other`→`other`,
  `Prefer not to say`→`unknown`.
* `phone` = grid `phone` normalised to E.164: strip all non-digits; if 11 digits starting with `1` drop the
  leading `1`; must be 10 digits; prefix `+1`. e.g. `(312) 555-0142`→`+13125550142`, `+1 773 555 0199`→
  `+17735550199`, `1-847-555-0122`→`+18475550122`.
* `email` = grid `email`.trim().toLowerCase(); **`null`** when the grid email is empty (the test skips the fill when
  empty; field empty → null). e.g. `Ava.Thompson@Example.com`→`ava.thompson@example.com`.
* `coverage` — branch on grid `coverage` (radio, `cap.choose('coverage')`):
  * `Insurance` → `{ "type":"insurance", "planId": <id of A1 item whose name == grid planName>, "memberId": grid memberId.trim().toUpperCase() }`
    (e.g. `bcx-3014472659836` → `BCX-3014472659836`). The test only selects plan/fills memberId for Insurance rows.
  * `Self-pay` → `{ "type":"self_pay" }` (plan/member fields hidden and not sent).
* Server validates: names 1–50 chars, letters/space/'/-/. (apostrophe allowed: `O'Connor`); DOB valid past date ≥1900;
  sex enum; phone `^\+1[2-9]\d{9}$`; email format if non-null; plan id known; memberId `^[A-Za-z0-9-]{6,20}$`;
  → `422 validation_failed {fields}`. **No uniqueness constraint** (repeat runs create additional patients with the
  same name/DOB). Server stores memberId uppercased.
* Response **201** `{id ("pat_"+10 random base62), mrn ("HC"+sequential integer starting 1048007 for the first
  registered patient; seeds use 1048001–1048006), firstName, lastName, dateOfBirth, sex, phone, email,
  coverage:{type, planId, planName, memberIdLast4} | {type:"self_pay"}, createdAt}` + `Location`.
* Client writes `localStorage['hc.recentPatients']` (JSON list of `{id,name,mrn}`, max 8) after A2 and on every
  chart view (display only; never sent to the server).
* A3/A4: `{id}` = A2 response `.id`.

Then §2 with `patientId` = A2 `.id`. Insurance-plan `planId` is not sent again at booking — coverage used for
eligibility/amount flows through **server state** (patient record).

### Flow A outcomes
| outcome | UI element | derives from |
|---|---|---|
| `patientMrn` | `patient-mrn` on chart | A3 (= A2) response `.mrn`; regex `^HC\d{7}$`; server sequence counter (differs between runs). |
| `appointmentStatus` | `appointment-status` | final polling GET `.status` mapped: `confirmed`→"Confirmed", `insurance_review`→"Insurance review" (also `pending_eligibility`→"Verifying insurance", `cancelled`→"Cancelled"). Asserted == grid `expectedStatus`. Determined by grid `coverage` + Luhn(grid memberId digits). |
| `amountDue` | `amount-due` | final GET `.amountDue`: `"$" + (amountCents/100).toFixed(2)` + (`basis=="self_pay"` ? `" (self-pay)"` : `" copay"`); `amountDue==null` & status `insurance_review` → `"To be determined"`. Asserted == grid `expectedAmountDue`. Formula §5. |
| `confirmationCode` | `confirmation-code` | B7 / GET `.confirmationCode`, random server-generated, regex `^HC-[A-Z2-9]{6}$`. |

---------------------------------------------------------------------------------------------------------
## 4. Flow B — existing patient: book, then reschedule or cancel

Sequence: S1–S4 → P1 → P2/P3 → B1–Bn → (R1, R2, R3) **or** (C1).

| # | Request | Field origins |
|---|---|---|
| P1 | `GET /api/v1/patients?q={q}&limit=20` | Fired 300 ms (debounce) after the search input changes (one `fill` → one request). `q` = `encodeURIComponent(grid searchLastName.trim())` — case preserved by client (`nguyen` sent lowercase, `Adey` as-is); server matches case-insensitively by prefix of lastName / firstName / "first last" / "last, first", or exact MRN. `limit=20` constant. Response `{items:[patient…], total}` sorted by lastName, firstName, DOB. |
| P2 | `GET /api/v1/patients/{id}` | test clicks the result row whose DOB cell (`dateOfBirth` rendered as `MM/DD/YYYY`) == grid `searchDob` (`cap.choose('searchDob')`). **`id` = `.id` of the P1 item whose `dateOfBirth` == searchDob converted MM/DD/YYYY→YYYY-MM-DD.** (Search for "Nguyen"/"Bell" returns 2 seeded patients, so the DOB is what disambiguates.) |
| P3 | `GET /api/v1/patients/{id}/appointments?scope=upcoming` | same id; parallel with P2. |
| B1…Bn | booking sub-flow §2 with `patientId` = P2 id | B2, B3 sent (first booking view in this page load). **A1 is not sent in Flow B.** |

Seeded patients (fixed ids, always present; flow B appointments accumulate on them across runs):

| id | name | DOB | coverage | member id (stored) | Luhn | email |
|---|---|---|---|---|---|---|
| `pat_k3Vd8sQw2L` | Linh Nguyen | 1985-06-02 | BlueCross PPO `pln_bcx01` | BCX7719042238517 | valid | yes |
| `pat_p9Rt2mXe4A` | Thomas Nguyen | 1962-11-19 | Medicare Part B `pln_mcr03` | 1002938475618 | valid | yes |
| `pat_b2Lw7nYc1F` | Rosa Delgado | 1990-02-27 | self-pay | — | — | yes |
| `pat_h6Qs1zKd8M` | Marcus Bell | 1978-09-05 | Aetna HMO `pln_aet02` | AET-8803125574209 | **invalid** | yes |
| `pat_w4Ej9cPa3T` | Hannah Bell | 2001-04-12 | UnitedHealthcare Choice `pln_uhc04` | UHC5629183341073 | valid | yes |
| `pat_m1Gx5vRb7N` | Olu Adeyemi | 1955-01-30 | Medicare Part B `pln_mcr03` | 3014472659836 | valid | yes |

So in Flow B the booking status / polling count depend on the **seeded patient** (searchLastName+searchDob), not on
the grid's coverage/memberId columns (those are unused by Flow B). Rosa Delgado (r03, r07, r11) → self-pay →
single GET, version stays 1; Marcus Bell (r02, r08) → `insurance_review`; others → `confirmed`.

### Branch: `changeAction == "reschedule"` (rows r01, r03, r05, r06, r08, r09, r11)
Step "reschedule": click "Reschedule", `cap.select('changeReason')`, then day/time pick, then "Confirm new time".

| # | Request | Field origins |
|---|---|---|
| R1 | `GET /api/v1/availability?practitionerId=…&visitTypeId=…&from=D1&to=D10&ignoreAppointment={aptId}` | fired when the reschedule panel opens. `practitionerId` = appointment `.practitioner.id`, `visitTypeId` = `.visitType.id` (from the latest GET appointment response; same values as B4), `from`/`to` as B4, `ignoreAppointment` = B7 `.id`. Display only. |
| R2 | `GET /api/v1/slots?practitionerId=…&visitTypeId=…&date=D[newDayIndex]&ignoreAppointment={aptId}` | on click of `day-{newDayIndex}`. `date` = D[grid `newDayIndex`] (same D-list computation as B4). The appointment's own current time counts as free. |
| R3 | `PATCH /api/v1/appointments/{aptId}` | on "Confirm new time" (enabled only when a time and a reason are chosen). |

**R3** headers: `If-Match` = the `ETag` of the **most recent GET /api/v1/appointments/{id} response** (last polling
GET) — `W/"{aptId}.2"` for insured seeded patients (eligibility bumped the version), `W/"{aptId}.1"` for Rosa
Delgado (self-pay). `X-CSRF-Token` = S4 csrfToken.
Body `{ "slotId": <first available slot in R2 response with period == grid newTimeOfDay>, "changeReason": <code> }`
where the grid label maps to the option value: `Patient request`→`patient_request`,
`Practitioner unavailable`→`practitioner_unavailable`, `Scheduling error`→`scheduling_error`.
No slot hold and no Idempotency-Key are used for rescheduling.
Server validates: `If-Match` present (`428 precondition_required`) and equal to the current ETag
(`412 precondition_failed`); status not `cancelled`/`pending_eligibility` (`409 invalid_state`); changeReason in the
reschedule set (`422`); slotId decodes, same practitioner (`422 practitioner_change_not_allowed`); not the same start
time (`422 same_time`); slot free for the visit duration ignoring this appointment and own-session holds
(`409 slot_unavailable`). Response 200 appointment with new `startsAt/endsAt`, `rescheduleCount+1`,
`version+1`, new `ETag`. Status unchanged (eligibility is not re-run).
On 409/412 the UI shows `change-error` (412 additionally triggers a fresh GET appointment to refresh the ETag),
reloads R2 for the selected date, and the test re-picks day/time and re-confirms (up to 4 attempts) — normally never.
Grid guarantees `newDayIndex != dayIndex`, so `same_time` cannot occur.

### Branch: `changeAction == "cancel"` (rows r02, r04, r07, r10, r12)
Step "cancel": click "Cancel appointment" (no request), `cap.select('changeReason')` on "Cancellation reason",
click "Confirm cancellation".

| # | Request | Field origins |
|---|---|---|
| C1 | `POST /api/v1/appointments/{aptId}/cancel` | `aptId` = B7 `.id`. Header `If-Match` = latest GET appointment ETag (as R3). `X-CSRF-Token` = S4 csrfToken. Body `{ "reasonCode": <code> }`: `Patient request`→`patient_request`, `Patient illness`→`illness`, `Clinic initiated`→`clinic_initiated`, `No longer needed`→`no_longer_needed`. |

Server validates If-Match (428/412), not already cancelled (409), reasonCode in the cancel set (422). Computes
`cancellation = {reasonCode, feeCents, currency:"USD", cancelledAt}`; `status:"cancelled"`; `version+1`; frees the
slot. Grid columns `newDayIndex`/`newTimeOfDay` are unused in cancel rows (0 / "").

### Flow B outcomes
| outcome | UI element | derives from |
|---|---|---|
| `bookingStatus` | `appointment-status` after polling | final polling GET `.status` label; regex `^(Confirmed|Insurance review)$`; determined by the seeded patient's coverage + Luhn (table above). |
| `changeResult` (reschedule) | `change-result` | `"Appointment moved to " + fmtWhen(R3 response .startsAt)` where fmtWhen = `toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}) + " · " + toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})` in browser local time, e.g. "Appointment moved to Fri, Dec 4 · 1:00 PM". Value = date D[newDayIndex] + time of first free slot (server state dependent). Regex-asserted only. |
| `rescheduledBadge` (reschedule) | `rescheduled-badge` | shown when R3 response `.rescheduleCount > 0`; constant "Rescheduled". |
| `appointmentStatus` (cancel) | `appointment-status` | C1 response `.status` = `cancelled` → "Cancelled". |
| `cancellationFee` (cancel) | `cancellation-fee` | C1 response `.cancellation.feeCents`: `>0` → `"$"+(feeCents/100).toFixed(2)`, `0` → `"Waived"`. Asserted == grid `expectedChangeFee`. Formula §5. |

---------------------------------------------------------------------------------------------------------
## 5. Server-side formulas and reference data

Practitioners (`GET /api/v1/practitioners`):

| id | name | specialty | specialist | visitTypeIds |
|---|---|---|---|---|
| prc_4kT9mZ2a | Dr. Amara Okafor | Family Medicine | false | vt_fu15, vt_np30, vt_ann30 |
| prc_8bW1xQ7c | Dr. Daniel Reyes | Internal Medicine | false | vt_fu15, vt_np30, vt_ann30 |
| prc_2nH6vL3d | Dr. Priya Raman | Dermatology | true | vt_fu15, vt_np30, vt_proc45 |
| prc_9cJ5rT8e | Sam Whitfield, DPT | Physical Therapy | true | vt_fu15, vt_np30 |

Visit types: `vt_fu15` Follow-up visit 15 min office self-pay 9500 cancel-fee 2500; `vt_np30` New patient consult
30 min office 18000 / 5000; `vt_ann30` Annual physical 30 min preventive 22000 / 5000; `vt_proc45` Minor procedure
45 min procedure 32000 / 7500 (cents).

Plans (`GET /api/v1/insurance-plans` returns id/name/payer only; copays are server-only):
`pln_bcx01` BlueCross PPO {primary 2500, specialist 5000, procedure 10000, preventive 0};
`pln_aet02` Aetna HMO {2000, 4000, 7500, 0}; `pln_mcr03` Medicare Part B {0, 0, 2000, 0};
`pln_uhc04` UnitedHealthcare Choice {3000, 6000, 12500, 0}.

* **amountDue** (set at booking for self-pay, at eligibility completion for eligible insurance):
  self_pay → `visitType.selfPayCents`, basis `self_pay`;
  insurance → `plan.copays[key]`, basis `copay`, where key = `preventive` if visitType.category=="preventive",
  `procedure` if category=="procedure", else (`specialist` if practitioner.specialist else `primary`).
* **cancellation fee** = 0 if reasonCode ∈ {illness, clinic_initiated}, else `visitType.cancelFeeCents`
  (independent of timing).
* **Eligibility** = Luhn over the digits of the stored member id (≥ 8 digits).

Per-row expectations (Flow A): r01 BCX valid / Okafor / FU → Confirmed $25.00 copay; r02 Aetna valid / Raman / NP →
$40.00 copay; r03 self-pay / Annual → $220.00 (self-pay); r04 UHC **invalid** → Insurance review / To be determined;
r05 Medicare valid / procedure → $20.00 copay; r06 BCX valid (lower-case input uppercased) / preventive → $0.00
copay; r07 self-pay FU → $95.00 (self-pay), no email; r08 Aetna **invalid** → Insurance review; r09 UHC valid /
Okafor FU → $30.00 copay; r10 BCX valid / Raman FU → $50.00 copay; r11 Medicare valid / Reyes NP → $0.00 copay;
r12 self-pay / Raman FU → $95.00 (self-pay).
Flow B cancel fees: r02 NP + patient_request → $50.00; r04 illness → Waived; r07 FU + no_longer_needed → $25.00;
r10 clinic_initiated → Waived; r12 FU + patient_request → $25.00.

---------------------------------------------------------------------------------------------------------
## 6. What decides which requests happen (branch conditions)

* A1 (`insurance-plans`) only when the registration form renders (Flow A), once per page load.
* B2/B3 (`practitioners`, `visit-types`) only on the first booking-view render per page load (cache).
* Flow A coverage `Insurance` vs `Self-pay`: changes A2 `coverage` object shape; Self-pay → appointment created
  `confirmed` → exactly one GET after B7, no `Retry-After`; Insurance → `pending_eligibility` → 2–4 polling GETs.
* Flow B: number of polling GETs and the If-Match version depend on the **seeded patient** (self-pay Rosa Delgado →
  1 GET, `W/"….1"`; others → multiple GETs, `W/"….2"`).
* Empty grid `email` → `email:null` in A2 (field not filled).
* `changeAction`: reschedule → R1, R2, R3 (PATCH); cancel → C1 (POST …/cancel).
* Slot conflict (409 on B6 or R3) → extra B5/R2 + retried B6/R3 (rare; caused by concurrent tests).
* Not exercised: `DELETE /api/v1/slot-holds/{holdToken}` (sent when the practitioner/visit type is changed after a
  hold exists), `POST /api/v1/auth/logout`, 401 → redirect to /login, 412 refresh GET.

## 7. Dependencies that flow only through server state
* Session: the `hc_sid` cookie identifies the server-side session; CSRF tokens are bound to it; holds and
  idempotency records are bound to it (a hold created in another session cannot be booked → 409 hold_expired).
* Booking time: B7 carries only `holdToken`; start/end come from the hold created by B6.
* Coverage/eligibility/amountDue: derived from the patient record (A2 / seed), never sent at booking.
* Eligibility status and the version bump (ETag 1→2) happen asynchronously on the server ~1.2–2.5 s after B7;
  the If-Match for R3/C1 must reflect that (using `W/"id.1"` after eligibility finished → 412).
* Slot availability and "first available" slot: depend on all prior appointments/holds for that practitioner/day
  (other tests, earlier runs, the other repeat). The chosen `slotId`/time therefore varies between runs.
* MRN sequence counter; random ids/codes.

## 8. Polling / async
* Eligibility polling as in §2 (B8…Bn): GET every `Retry-After` (=1) seconds while `status=="pending_eligibility"`;
  test waits (≤20 s) until the status text is no longer "Verifying insurance".
* Search is debounced 300 ms (P1).
* B4/R1 (availability) are fire-and-forget relative to the test (the test proceeds to click a day; the day buttons
  exist before B4 returns).

## 9. What a replay must satisfy (server validation summary)
Valid `hc_sid` logged-in cookie (from login `Set-Cookie`); `X-CSRF-Token` = login response `csrfToken` on every
mutation (login itself needs the anon session cookie + its meta-tag token from an HTML GET); `Content-Type:
application/json` on bodies; Origin absent or matching; fresh `Idempotency-Key` per new booking; a fresh hold
(`holdToken` from B6 in the same session, < 5 min old, matching practitioner/visit type); a `slotId` that is
currently free (taken from a fresh B5/R2, not a recorded value — recorded slots may be taken or in the past);
`If-Match` equal to the appointment's current ETag (version depends on whether eligibility has completed);
ids (patientId, appointmentId) from the current run's responses. Dates (`from`/`to`/`date`) must be computed from the
current date (weekdays after today; `date` must be within today..today+60 days and a weekday, otherwise empty slots
/ 422).

## 10. Mechanisms included and why they are realistic
* **Server-rendered SPA shell with CSRF meta tag + anonymous pre-session** (Rails/Django-hosted SPA pattern): the
  login CSRF token comes from the DOM.
* **Session rotation on login + CSRF token rotation returned in the login body** (session-fixation defence); all
  later mutations use the token from the login response, kept only in JS memory.
* **HttpOnly session cookie** (SameSite=Lax) — standard cookie-session auth.
* **Origin header check** on mutations — common belt-and-braces CSRF defence.
* **Per-request `X-Request-ID` UUIDs and a constant client-version header** — typical tracing/observability noise.
* **Reference-data caching in the SPA** — requests appear only on first use per page load.
* **Grid → wire transformations**: label→id selects (practitioner, visit type, plan, sex, reasons), DOB mask
  MM/DD/YYYY→ISO, phone→E.164, email lowercasing, member-id uppercasing, trimming — standard form normalisation.
* **Client-computed dates** from a relative "Nth clinic day" picker (weekday-only calendar from the client clock).
* **Choice from a list response** ("first available morning slot", "patient whose DOB matches") — the id used in
  the next request is selected out of an earlier response by a predicate.
* **Opaque-but-deterministic slot ids** (base64url of practitioner|date|time) — common in availability APIs.
* **Slot holds (soft reservation with TTL) + hold token** before booking — used by real booking systems to avoid
  double booking during checkout.
* **Idempotency-Key header (client UUID)** on the create-appointment POST — standard for non-idempotent creates.
* **Asynchronous insurance eligibility check with polling honoring `Retry-After`** — payer checks are slow external
  calls; front-end polls a pending resource.
* **ETag / If-Match optimistic concurrency** on reschedule and cancel; the version changes asynchronously.
* **Debounced search-as-you-type**.
* **Business rules computed server-side** (copay vs self-pay price, cancellation fee waivers, Luhn member-id check).
* **localStorage "recent patients"** — a per-user UI convenience that is written but never sent.
* **No uniqueness on patient registration; availability-based slot choice** — lets repeated runs with the same grid
  row coexist (each run books the next free slot).
