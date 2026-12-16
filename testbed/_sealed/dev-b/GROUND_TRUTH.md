# GROUND TRUTH — dev-b "Northgate Business Online" (payees, payments, dual authorisation)

App: `testbed/apps/dev-b/server.mjs` (Node 22 stdlib, port 4611; third-party analytics collector on port 4612 in the same process).
Tests: `tests/payment.spec.ts` (flow 1), `tests/approval.spec.ts` (flow 2), shared steps in `tests/flows.ts`, soft-token maths in `tests/otp.ts`.
Grid: `grid.json`, 14 rows (R01–R14). Each row runs in both flows → 28 tests (56 with `--repeat-each=2`).

All state is in memory. IDs that are random **per server start** (stable across both repeats of one run): account ids `acc_` + 12 hex, seeded payee ids `pye_` + 12 hex, user ids. Random **per request/run**: session ids, CSRF tokens, draft ids, nonces, CoP check ids, new payee ids, payment UUIDs, display refs, signing challenges/challenge ids.

---------------------------------------------------------------------------------------------------

## 0. Reference data (server side, fixed)

Users (`USERS`):

| username | TOTP (MFA at login) | sendLimit (may click "Send payment" if amount ≤) | approver? | approveLimit |
|---|---|---|---|---|
| dmorgan | yes, secret `KRUGS4ZANFZSA3TPOQQGCIDTMVRXEZLU` | £25,000.00 | yes | £25,000.00 |
| rpatel | yes, secret `GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ` | £100,000.00 | yes | £250,000.00 |
| lchen | no | £5,000.00 | no | – |
| tokafor | no | £0 (submit-only) | no | – |

Passwords are in the grid (`password`, `approverPassword`), stored server-side as scrypt hashes.

Accounts (labels are `"<name> - <last4>"`, which is what grid `fromAccount` holds): `Business Current - 4417` (£2,450,000), `Payroll - 9032` (£3,800,000), `Petty Cash - 1186` (£240.00). Balances are shared across all tests. They are debited when a payment is *released* (sent or authorised) and credited back on FAILED.

Seeded payees (the "existing" payees, option label = exact name): Kestrel Freight Services Ltd (401162/70218845), Hannah Whitlock (200000/55102938), Old Mill Joinery (608371/13579246, **account closed** in the directory, so payments to it FAIL asynchronously), Northside Utilities (309089/88001234).

Sort-code table (`BANKS`): 309089 Lloyds Bank/Leeds City, 401162 HSBC UK/Manchester Spring Gardens, 200000 Barclays Bank UK/London Corporate, 608371 Starling Bank/Head Office, 070116 Nationwide.

Confirmation-of-Payee directory: the 4 seeded accounts plus Brightwater Office Supplies Ltd (309089/41762209, business), Corran Engineering Ltd (401162/30551874, business), Priya Raman (200000/62014475, personal), Talbot & Hale LLP (608371/90817263, business).

CoP algorithm (`confirmationOfPayee`): it looks up (sortCode, accountNumber).
- Not found → NO_MATCH.
- `norm(name)` equal (lowercase, `&`→" and ", non-alphanumerics→space, collapse spaces): if the account type differs → CLOSE_MATCH reason ACCOUNT_TYPE, otherwise → MATCH.
- Otherwise, `strip` (norm minus the words ltd/limited/plc/llp) equal, or Levenshtein ≤ 2 → CLOSE_MATCH reason NAME, with `suggestion` = the directory name.
- Otherwise → NO_MATCH.

Status labels: PENDING_AUTH "Awaiting authorisation", PROCESSING "Processing", COMPLETED "Completed", FAILED "Failed - returned by beneficiary bank", SCHEDULED "Scheduled", REJECTED "Rejected".

---------------------------------------------------------------------------------------------------

## 1. Cross-cutting mechanisms (apply to every request below)

**Session cookie `NGSESSID`**
- Set by the server: HttpOnly, SameSite=Lax, Path=/, 32-char base64url.
- `GET /login` with no valid session creates a pre-auth session and sets the cookie.
- The session id is **rotated** (new cookie value, old id deleted) on `POST /login` success and again on `POST /login/verify` success. Every rotation also generates a **new CSRF token**.
- `POST /logout` deletes the session and sends `NGSESSID=; Max-Age=0`.
- Idle expiry is 20 min.
- Every authenticated request needs the current `NGSESSID`. Pages redirect `302 /login` without it, and `/api/*` returns 401.

**CSRF (synchronizer token)**
- There is one token per session, `s.csrf`. Every server page renders it as `<meta name="csrf-token">` and as hidden `_csrf` in each form (including the header's sign-out form).
- Every non-API POST must carry a form field `_csrf` that equals the session token (timing-safe compare). On failure the server returns 403 "Your session has expired".
- `POST /api/payments/quote` takes it in the header `X-CSRF-Token` instead (JS reads it from the meta tag).
- API GETs are not CSRF-checked.
- Value selection: take it from the HTML of the most recent page in the *current* session. It is constant between rotations. Effective tokens:
  - C0: from `GET /login`, used by `POST /login`.
  - C1: from `GET /login/verify` (MFA users), used by `POST /login/verify`.
  - After that, C1 (non-MFA) or C2 (MFA, from `GET /accounts` or any later page) is used for every POST until logout.

**`X-Requested-With: XMLHttpRequest`**
- Required on every `/api/*` request; without it the server returns 400 `{"error":"bad_request"}`.
- The JS also sends `Accept: application/json`, which is not validated.

**Cookie `ng_consent`**
- Set by JS (`document.cookie`) when the test clicks "Accept all cookies" on the first login page: `ng_consent=encodeURIComponent("v2|all|" + Date.now())`, i.e. `v2%7Call%7C<epoch-ms>`, path=/, max-age 1 year.
- The server only checks presence (it hides the banner when present). It is not needed for a replay.

**localStorage**
- `ng.deviceId` = `crypto.randomUUID()`. It is generated on the first login form submit in the browser context, then reused.
- `ng_vid` = `"v1." + Math.floor(Math.random()*1e10) + "." + Math.floor(Date.now()/1000)` (analytics visitor id).

**Third-party analytics (port 4612)**
- On every page load once consent includes `|all|`, plus once right after the consent click, JS calls `navigator.sendBeacon("http://localhost:4612/collect", JSON)`.
- Body: text/plain `{"vid":<ng_vid>,"page":<body data-page>,"path":location.pathname,"ref":"internal"|"" (document.referrer non-empty),"ts":Date.now()}`.
- The browser also attaches localhost cookies (`NGSESSID`, `ng_consent`), because cookies are not port-scoped.
- The collector returns 204 and has no effect on the app. These requests are pure noise and must not be replayed as dependencies.

**Static assets**
- `GET /static/app.css?v=3.14.2` and `GET /static/app.js?v=3.14.2` are referenced from every page (Cache-Control public, max-age=3600, so later loads may be served from cache).
- They are constants and not business requests.

**Redirect style**
- All successful form POSTs answer **303** with a `Location` (Post/Redirect/Get), and the browser follows with a GET.
- Validation failures answer **200** with the form re-rendered and an error summary.
- Unauthenticated page GETs answer 302 → /login.

---------------------------------------------------------------------------------------------------

## 2. Flow 1 — "make a payment" (`tests/payment.spec.ts`, one test per grid row)

Steps (`cap.step`): `login` → [`add payee` if payeeMode=new] → `payment details` → `confirm payment` → `payment status`.
The test stops early (after an `error` outcome) when `errorAt` is `payee` (R11) or `payment` (R10).

### 2.1 Login

**L1. `GET /login` → 200**
- No cookies are sent (fresh context).
- The response sets `NGSESSID=<pre-auth sid>`. The HTML contains `_csrf`=C0, the consent banner, and an empty hidden `deviceId`.
- Test: clicks "Accept all cookies" (not grid-driven), which sets `ng_consent` and fires a beacon to :4612.

**L2. `POST /login`** (application/x-www-form-urlencoded). Field order: `_csrf, deviceId, username, password`.

| field | origin |
|---|---|
| `_csrf` | C0 from the L1 HTML (hidden input). Must match the session bound to the L1 cookie. |
| `deviceId` | Client-generated: the localStorage `ng.deviceId` value, or `crypto.randomUUID()` (generated and stored by the submit handler if absent). Validated only by format `/^[0-9a-f-]{36}$/`. A missing or malformed value gives 200 with the error "Your browser could not be identified…". Any well-formed UUID works. |
| `username` | Grid `username`, verbatim (the server lower-cases and trims). |
| `password` | Grid `password`, verbatim (secret). |
| Cookie `NGSESSID` | From the L1 Set-Cookie. POST /login without a valid session gives 403. |

- Bad credentials: 200 with "The User ID or password you entered is incorrect".
- Success: **303**, with a rotated `NGSESSID` (new sid) and a new CSRF token.
- Branch:
  - User has TOTP (grid `totpSecret` non-empty: dmorgan R04/R06/R12, rpatel R08): `Location: /login/verify`.
  - Otherwise: `Location: /accounts`.

**L3. (MFA only) `GET /login/verify` → 200.** The HTML contains `_csrf`=C1. Without `pendingUserId` in the session it redirects 302 /login.

**L4. (MFA only) `POST /login/verify`.** Fields: `_csrf`=C1, `otp`.
- `otp` is **computed** by the test (`tests/otp.ts`) as RFC 6238 TOTP:
  - key = base32-decode(grid `totpSecret`)
  - counter = floor(epoch_ms / 30000) as 8-byte big-endian
  - HMAC-SHA1 with RFC 4226 dynamic truncation, `% 10^6`, zero-padded to 6 digits.
- The server accepts counter −1/0/+1 and has no replay protection.
- The name in `cap.fill` is `otp` (not a grid column; derived from `totpSecret`).
- Wrong code: 200 with "The security code is incorrect or has expired".
- Success: **303 `Location: /accounts`**, with the session rotated again (new `NGSESSID`, new csrf C2).

**L5. `GET /accounts` → 200.** The HTML carries the session's current csrf (meta tag and sign-out form). It shows a "new device" notice once, if this deviceId has not been seen for that user before.

### 2.2 Navigate

**N1. `GET /payments` → 200**, via the nav "Payments" link. It lists recent payments (noise).

### 2.3 Add payee (only when `payeeMode = new`: R04, R05, R06, R07, R11, R13, R14)

**P1. `GET /payees/new` → 200**, via the link "Pay someone new".

**P2. `GET /api/sortcodes/{digits}` → 200 JSON `{sortCode, bank, branch, fasterPayments:true}`** (404 `{error:"not_found"}` for an unknown sort code).
- `digits` = grid `sortCode` with non-digits removed (for example "30-90-89" → `309089`).
- Fired by JS on the `input` event of the Sort code field when exactly 6 digits are present, once per distinct value.
- Headers: `X-Requested-With: XMLHttpRequest` (required), `Accept: application/json`, plus the session cookie.
- The response is display-only (the `#bank-name` text). Nothing downstream depends on it.

**P3. `POST /payees/new`** (form). Field order: `_csrf, accountType, payeeName, sortCode, accountNumber`.

| field | origin |
|---|---|
| `_csrf` | Session csrf (hidden input of the P1 HTML). |
| `accountType` | Grid `accountType` (radio value `business` or `personal`, chosen with `cap.choose`). |
| `payeeName` | Grid `payeeName`, verbatim (the server trims and collapses spaces). |
| `sortCode` | Grid `sortCode` **reformatted by JS on blur** to `NN-NN-NN` (for example "309089" → "30-90-89" and "200000" → "20-00-00"; already-dashed values are unchanged). The blur happens when the test moves on to the account number. The server strips `-` and spaces. |
| `accountNumber` | Grid `accountNumber`, verbatim. |

Server validation (each failure re-renders the form with 200 and an error summary):
- `accountType` must be business or personal.
- Name must be 2–40 characters of `[A-Za-z0-9 &'.,\-/]`.
- Sort code must be 6 digits ("Enter a valid 6-digit sort code") and present in BANKS ("This sort code is not recognised").
- Account number must be exactly 8 digits ("Enter a valid 8-digit account number").

R11 fails here: its account number has 7 digits. **The flow ends** with outcome `error` = "Enter a valid 8-digit account number".

On success the server runs CoP (§0):
- **MATCH** (R04, R13):
  - The payee is created with the typed name and a new id `pye_<12 hex>`.
  - The session flash is set to `<span data-testid="cop-result">Match</span> – {name} has been added as a payee.`
  - Response: **303 `Location: /payments/new?payee=<new payee id>`**, then go to step P6.
- **CLOSE_MATCH / NO_MATCH** (R05, R06, R07, R14):
  - A check record is stored in the session under id = 20 hex.
  - Response: **303 `Location: /payees/new/check?ref=<check id>`**.

**P4. `GET /payees/new/check?ref=<check id>` → 200** (the `ref` comes from the P3 Location).
- The page shows the tag `data-testid=cop-result` with "Close match" (CLOSE_MATCH) or "No match" (NO_MATCH).
- The HTML contains hidden `check`=<same check id> and `_csrf`.
- Buttons:
  - `copAction=use_suggested` ("Use <directory name>") only for CLOSE_MATCH reason NAME.
  - `copAction=continue` always.
  - `copAction=cancel` always.
- For NO_MATCH it also shows the checkbox `acknowledgeRisk=yes`.

Per row:
- R05: "Brightwater Office Supplies" against "…Ltd" is a CLOSE_MATCH on NAME (strip-equal).
- R06: "Coran Engineering Ltd" against "Corran Engineering Ltd" is a CLOSE_MATCH on NAME (Levenshtein 1).
- R14: "Priya Raman" typed as business is a CLOSE_MATCH on ACCOUNT_TYPE (directory says personal), so there is no use_suggested button.
- R07: "P Raman" against "Priya Raman" is a NO_MATCH (Levenshtein 4).

**P5. `POST /payees/new/check`** (form). Field order: `_csrf, check, [acknowledgeRisk], copAction`.

| field | origin |
|---|---|
| `_csrf` | Session csrf. |
| `check` | Hidden input of P4 (= the `ref` query value from the P3 Location). It is **session-bound and single-use**: it is deleted after a successful POST, and an unknown value gets 303 → /payees/new. |
| `acknowledgeRisk` | Constant `yes`, present only when the result is NO_MATCH (R07). The test ticks the checkbox when `expectedCop == "No match"`; this is not a grid column. The server requires it for NO_MATCH + continue, otherwise 200 with an error. |
| `copAction` | Grid `copAction` (the value of the clicked submit button: `use_suggested` for R05, `continue` for R06, R07, R14). |

- `use_suggested`: payee name = directory name (R05 → "Brightwater Office Supplies Ltd").
- `continue`: payee name = typed name.
- `cancel`: 303 /payments (never used).
- On success the payee is created and the flash is set to "{name} has been added as a payee." Response: **303 `Location: /payments/new?payee=<new payee id>`**.

**P6. `GET /payments/new?payee=<pye id>` → 200.**
- The payee `<select>` is pre-selected with that id.
- The flash appears once; for MATCH it contains the `cop-result` span.

### 2.4 Payment details

**E1. (existing payee only) `GET /payments/new` → 200**, via the link "Make a payment" on /payments.
- The HTML contains `<option value="acc_…">Business Current - 4417</option>` etc. and `<option value="pye_…">Kestrel Freight Services Ltd</option>` etc.
- Each payee option also has `data-mask` (sort code and the last 4 digits of the account number). Each account option has `data-balance`, which is display only.

**E2. `POST /api/payments/quote`** (fetch, JSON). This is informational only.

Headers:
- `Content-Type: application/json`
- `X-CSRF-Token` = meta `csrf-token` (the session csrf). Wrong → 403 `{error:"csrf"}`.
- `X-Requested-With: XMLHttpRequest` (required).
- Session cookie.

Body `{fromAccount, payee, amount, executionDate}`:
- `fromAccount`: the selected account option value.
- `payee`: the selected payee option value.
- `amount`: the JS-formatted amount (see E3), with `£`/spaces removed.
- `executionDate`: the date input value at the time of the call.

The server parses the amount and payee (unknown/invalid → 422) and returns `{fee:0, feeLabel:"No fee", arrival, requiresAuthorisation: amount > user.sendLimit}`.

When it fires: JS calls it if a payee is selected and the amount contains a digit, on:
- (a) amount `blur`, which happens when the test fills `reference`. This is the 1st call, with `executionDate` = today.
- (b) date `change`, only when `daysAhead > 0` (R08, R12). This is the 2nd call, with the future date.
- Account or payee `change` would also fire it, but in the test the amount is still empty at those moments, so they do not.

So every row that reaches this page makes 1 call, plus 1 when `daysAhead > 0`. That includes R10, which then fails validation.

The response is used only for display. Nothing depends on it. It may still be in flight, or be aborted, when the form submits.

**E3. `POST /payments/new`** (form). Field order: `_csrf, fromAccount, payee, amount, reference, executionDate`.

| field | origin |
|---|---|
| `_csrf` | Session csrf (hidden input). |
| `fromAccount` | `acc_…` **option value of the `<option>` whose label equals grid `fromAccount`** (from the E1/P6 HTML). The test calls `cap.select('fromAccount', …, row.fromAccount)` and Playwright matches by label. |
| `payee` | Existing payee: the option value whose label equals grid `payeeName` (`cap.select('payeeName', …)`). New payee: the pre-selected id from the `payee` query param of the P3/P5 redirect Location (it is not re-selected). |
| `amount` | Grid `amount` transformed by JS `formatAmount`: strip `£`, `,` and whitespace; if it matches `^\d+(\.\d{0,2})?$`, then `Number(x).toLocaleString('en-GB', {min/max 2 decimals})`. Applied on blur and again on submit. Examples: "1250" → `1,250.00` (form-encoded `1%2C250.00`), "7,800.00" → `7,800.00`, "85.4" → `85.40`, "640.00" → `640.00`, "48500" → `48,500.00`, "3,000" → `3,000.00`, "75.5" → `75.50`, "900" → `900.00`, "150" → `150.00`. The server accepts both formatted and plain forms. |
| `reference` | Grid `reference`, `.trim().toUpperCase()` by JS on submit (for example "salary adv nov" → `SALARY ADV NOV`, "stationery q4" → `STATIONERY Q4`, "Retainer Nov" → `RETAINER NOV`). The server also uppercases. |
| `executionDate` | `daysAhead == 0`: the value pre-filled by the server in the HTML (`value=` the server's local today, YYYY-MM-DD), so it comes from the DOM. `daysAhead > 0`: the test types local today + `daysAhead` days in YYYY-MM-DD (`cap.fill('daysAhead', …, <date>)`; R08 = +5, R12 = +14). |

Server validation (failures re-render with 200 and an error summary):
- The account and payee must exist.
- Amount must match `^(\d{1,3}(,\d{3})+|\d+)(\.\d{1,2})?$`, be > 0, ≤ £250,000, and ≤ the **current** balance of the source account ("The amount is more than the available balance in <label>"; R10: £900 > Petty Cash £240, so **the flow ends** with outcome `error`).
- Reference must be 1–18 characters of `[A-Z0-9 \-./&]`.
- Date must be between today and today+365.

Success: a draft is stored in the session (id = 24 hex, nonce = 22-char base64url). Response: **303 `Location: /payments/new/review?draft=<draft id>`**.

**E4. `GET /payments/new/review?draft=<draft id>` → 200** (the `draft` comes from the E3 Location; it is session-bound, and unknown → 302 /payments/new).
- The HTML contains hidden `draft`, `nonce`, `_csrf`, and `data-testid=review-amount`.
- The "Send payment" button (`action=send`) appears **only if draft amount ≤ user.sendLimit**. The "Submit for authorisation" button (`action=submit`) always appears.

### 2.5 Confirm

**C1. `POST /payments/new/confirm`** (form). Field order: `_csrf, draft, nonce, action`.

| field | origin |
|---|---|
| `_csrf` | Session csrf. |
| `draft` | Hidden input of E4 (= the E3 Location query). |
| `nonce` | Hidden input of E4. Server-generated per draft. It must equal the draft's nonce, otherwise 403. |
| `action` | The clicked button's value. Flow 1: `submit` when grid `expectedStatus == "Awaiting authorisation"` (R02, R03, R13), otherwise `send`. This choice is fixed by the row data, and the button set itself is decided server-side from the user's limit. |

Server checks:
- The draft must exist (else 410).
- If the draft was already confirmed, it answers 303 to the existing payment (idempotent double-submit).
- The nonce must match.
- `send` with amount > sendLimit gives 403.
- The balance is re-checked.

Then it creates the payment:
- `id` = `crypto.randomUUID()` (server).
- `ref` = `NGP-XXXX-XXXX` (8 random characters from `ABCDEFGHJKLMNPQRSTUVWXYZ23456789`).

Initial status:
- `submit` → **PENDING_AUTH**.
- `send` with executionDate > today → balance debited, **SCHEDULED** (R08, R12).
- `send` today → balance debited, **PROCESSING**. A server timer of 1500–3000 ms (random) then sets **COMPLETED**, or **FAILED** if the payee's account is marked closed in the directory (Old Mill Joinery, R09; the money is returned).

Response: **303 `Location: /payments/<payment uuid>`**, with a session flash ("Your payment has been sent." / "scheduled." / "submitted for authorisation.").

**C2. `GET /payments/<uuid>` → 200.**
- Shows `data-testid=payment-ref` (display ref) and `data-testid=payment-status`.
- `<div class="status-panel" data-payment-id=<uuid> data-poll="1">` is set only when the status at render time is PROCESSING.
- Any user of the company may view it.

**C3. Polling (only if `data-poll="1"`: R01, R04, R05, R06, R07, R09, R14 in flow 1): `GET /api/payments/<uuid>/status`, repeated.**
- `<uuid>` comes from the page's `data-payment-id`, which equals the C1 Location path.
- Headers: `X-Requested-With: XMLHttpRequest` (required), `Accept: application/json`, `cache: no-store`, and the session cookie.
- Timing: the first call is 1000 ms after load, then every 1000 ms while `status == "PROCESSING"` (at most 60 tries; on network error it retries after 2000 ms).
- Response: `{id, ref, status, statusLabel, updatedAt(ISO)}`.
- The JS writes `statusLabel` into `#payment-status`.
- The poll count varies with the server's random delay (typically 2–4 calls). The last call returns `COMPLETED` or `FAILED`.

### 2.6 Flow 1 outcomes

| outcome | when | derives from |
|---|---|---|
| `error` | R11 (after P3), R10 (after E3) | The first `<li>` of the server's error summary. Its text is determined by server validation of the grid inputs (R10: the balance of the grid `fromAccount` vs grid `amount`; R11: the length of grid `accountNumber`). |
| `copResult` | new-payee rows that pass P3 | The server CoP result for (sortCode, accountNumber, payeeName, accountType) against the directory. "Match" comes from the flash span on P6. "Close match" / "No match" come from the P4 tag. Expected = grid `expectedCop`. |
| `reviewAmount` | rows that reach E4 | Server-formatted `£` + the parsed amount to 2 dp with thousands separators (from grid `amount`). Asserted only by regex. |
| `paymentRef` | rows that reach C2 | The server-random display ref `NGP-XXXX-XXXX`. It does not come from the inputs, and differs every run. |
| `paymentStatus` | rows that reach C2 | Awaiting authorisation (action=submit) and Scheduled (future date) are server-rendered in C2. "Completed" and "Failed - returned by beneficiary bank" are the `statusLabel` of the **last poll response** (the page first renders "Processing"). |

Expected `paymentStatus` per row:

| row | expected status | reason |
|---|---|---|
| R01 | Completed | – |
| R02 | Awaiting authorisation | 7,800 > lchen's limit, so only Submit is offered |
| R03 | Awaiting authorisation | tokafor is submit-only |
| R04 | Completed | – |
| R05 | Completed | – |
| R06 | Completed | – |
| R07 | Completed | – |
| R08 | Scheduled | – |
| R09 | Failed - returned by beneficiary bank | payee account closed |
| R10 | (error) | – |
| R11 | (error) | – |
| R12 | Scheduled | – |
| R13 | Awaiting authorisation | – |
| R14 | Completed | – |

---------------------------------------------------------------------------------------------------

## 3. Flow 2 — "dual authorisation" (`tests/approval.spec.ts`)

Steps: `maker login` → [`add payee`] → `payment details` → `confirm payment` → `sign out maker` → `authoriser login` → `open approval` → `sign decision`.

**Maker part.** It is identical to flow 1 (§2.1–2.5), with the same requests, fields and branches. The differences:
- C1 `action` is **always `submit`**: the test always clicks "Submit for authorisation", even when "Send payment" is offered.
- So the payment is always PENDING_AUTH, C2 has `data-poll="0"`, and there is **no polling** before the decision.
- Outcome `paymentStatus` = "Awaiting authorisation" (server-rendered).
- R10 and R11 end with the same `error` outcomes as in flow 1. The test returns before sign-out.

**A1. `POST /logout`.** Field: `_csrf` (from the header sign-out form of C2).
- The server deletes the session.
- Response: **303 `Location: /login?signedOut=1`**, with `Set-Cookie: NGSESSID=; Max-Age=0`.

**A2. `GET /login?signedOut=1` → 200.** A new pre-auth session (new `NGSESSID`, csrf C0′). It shows the "You have signed out securely." notice.

**A3. `GET /login` → 200** (from the test's `page.goto`). The session is the same one created in A2, so C0′ is unchanged and no new cookie is set. There is no consent banner (the cookie persists), so there is no click.

**A4. `POST /login`.** As in L2, with:
- `username` = grid **`approver`**, `password` = grid **`approverPassword`**.
- `_csrf` = C0′.
- `deviceId` = the **same** `ng.deviceId` from localStorage that was generated at the maker's login (same browser context).

Both approvers have MFA, so the response is **303 `/login/verify`** with a rotated sid.

**A5. `GET /login/verify`, then A6. `POST /login/verify`**, with `otp` = TOTP(base32-decode(grid **`approverTotpSecret`**)), computed as in L4. The cap name is `approverOtp`. The result is **303 `/accounts`** with a rotated sid and new csrf.

**A7. `GET /accounts` → 200.**

**A8. `GET /approvals` → 200**, via the nav "Approvals" link.
- Lists **all** PENDING_AUTH payments in the company. This includes ones left by other tests or runs: R08 leaves one pending item each run, and parallel workers may have pending items in flight.
- Each row is `<tr data-ref="NGP-…">` with a link `href="/approvals/<payment uuid>"`, unless the viewer created it.
- The test picks the row whose `data-ref` equals the **`paymentRef` read from the maker's C2 page**; this is not grid input.
- So the uuid for A9 = the uuid from the maker's C1 Location. The link only ties the two sessions through **server state**: the approver's session has no other way to know it.

**A9. `GET /approvals/<uuid>` → 200** (redirects 302 to /payments/<uuid> if no longer pending; 403 for non-approvers).
- Each render **issues a new signing challenge** stored in the session:
  - `challengeId` = `chl_` + 16 hex (hidden input).
  - `challenge` = random 8-digit integer 10000000–99999999, shown in `data-testid=signing-challenge`.
  - It expires after 5 minutes.
- The HTML also has `_csrf`, radios `decision` (approve/reject), and a textarea `reason`, which is hidden by CSS until JS reveals it when "Reject" is chosen. It is always submitted.

**A10. `POST /approvals/<uuid>`** (form). Field order: `_csrf, challengeId, decision, reason, response`.

| field | origin |
|---|---|
| `_csrf` | Session csrf (the approver's session). |
| `challengeId` | Hidden input of A9. It must belong to this session and this payment, be unexpired, and is **single-use** (deleted on first POST). Invalid → 200 "The signing challenge has expired…". |
| `decision` | Grid `decision` (radio value `approve` or `reject` via `cap.choose`). |
| `reason` | Grid `rejectReason` when decision=reject (R03 "Duplicate of invoice 4471", R06 "Payee name not confirmed"). Otherwise the empty string (field always sent). The server requires it to be non-empty for reject. |
| `response` | **Computed**, OCRA-like: `HOTP(key = base32-decode(grid approverTotpSecret), message = ASCII bytes of the 8-digit challenge text read from the A9 DOM)`, HMAC-SHA1, dynamic truncation, `% 10^8`, zero-padded to 8 digits (`signChallenge` in tests/otp.ts). The cap name is `signingResponse`. It is time-independent but bound to the challenge that the server issued in that session. |

Server checks, in this order:
1. challenge validity
2. decision present
3. reason (if reject)
4. response format (8 digits) and correctness
5. payment still PENDING_AUTH
6. approver ≠ maker
7. for approve: amount ≤ approver.approveLimit, then source-account balance.

Any error gives 200, the page re-rendered with an error summary and a **new** challenge; the payment is unchanged.
- R08: £48,500 > dmorgan's limit £25,000 → "This payment is above your authorisation limit of £25,000.00". **The flow ends** (outcome `approvalError`), and the payment stays pending forever.

Success:
- `decidedBy` = approver.
- approve → release:
  - executionDate > today → balance debited, SCHEDULED (R12).
  - otherwise → balance debited, PROCESSING, then async COMPLETED/FAILED after 1.5–3 s (R01, R02, R04, R05, R07, R13, R14 → COMPLETED; R09 → FAILED).
- reject → REJECTED, with `rejectReason` stored.
- Flash: "Payment <ref> has been authorised." / "…rejected."
- Response: **303 `Location: /payments/<uuid>`**.

**A11. `GET /payments/<uuid>` → 200** (approver's view; shows the flash).

**A12. (if PROCESSING) polling `GET /api/payments/<uuid>/status`**, exactly as in C3, in the approver's session.

### 3.1 Flow 2 outcomes

| outcome | derives from |
|---|---|
| `copResult`, `error`, `reviewAmount`, `paymentRef` | As in flow 1. |
| `paymentStatus` | Always "Awaiting authorisation" (server-rendered after action=submit). |
| `approvalError` (R08 only) | The server's limit check: approver `approveLimit` (dmorgan £25,000) vs the payment amount (grid `amount`). Expected = grid `expectedApprovalError`. |
| `approvalMessage` | Flash = `"Payment " + <display ref from the maker's C2 page> + " has been " + ("authorised" or "rejected", from grid `decision`) + "."` |
| `finalStatus` | Expected = grid `expectedFinalStatus`. "Rejected" (R03, R06) and "Scheduled" (R12) are server-rendered in A11. "Completed" (R01, R02, R04, R05, R07, R13, R14) and "Failed - returned by beneficiary bank" (R09) are the `statusLabel` of the last A12 poll response. |

---------------------------------------------------------------------------------------------------

## 4. Branch conditions (summary)

- **L3/L4 (OTP) happen** iff the user has a TOTP secret (grid `totpSecret` / `approverTotpSecret` non-empty; dmorgan, rpatel).
- **P1–P6 (add payee) happen** iff `payeeMode == "new"`. Otherwise E1 (and `cap.select('payeeName')` from the existing list).
- **P4/P5 happen** iff CoP ≠ MATCH. **`acknowledgeRisk=yes` is sent** iff the result is NO_MATCH. The `use_suggested` button exists iff CLOSE_MATCH on NAME.
- **The flow ends early** at P3 for R11, at E3 for R10, and at A10 for R08 (flow 2).
- **E2 fires a 2nd time** iff `daysAhead > 0`.
- **The "Send payment" button exists** iff amount ≤ user.sendLimit (lchen £5,000; tokafor never; dmorgan £25,000; rpatel £100,000). Flow 1 clicks it unless the row expects "Awaiting authorisation". Flow 2 never clicks it.
- **Status after release** is SCHEDULED if executionDate > server today, otherwise PROCESSING → COMPLETED, or FAILED for a closed account.
- **Polling happens** iff the status is PROCESSING when the detail page renders.

## 5. Dependencies that flow only through server state

- The **session** (`NGSESSID`) carries:
  - authenticated user, pendingUserId (between L2 and L4), and deviceId
  - drafts (E3 → E4 → C1), CoP checks (P3 → P4 → P5), signing challenges (A9 → A10)
  - flash messages
- Draft, check and challenge ids are only valid in the session that created them.
- Draft contents (account, payee, amount, reference, date) are **not re-posted** in C1. Only `draft` and `nonce` are sent, and the server uses the stored values.
- A **CoP check** stores the typed name and the CoP result. P5 only sends `check` and `copAction`, and the server decides the final payee name (the suggestion for use_suggested).
- A **new payee** created in P3/P5 is referenced by id in the redirect, and is then visible to everybody (it is added to every user's payee select).
- A **pending payment** created by the maker is discovered by the approver only through the `/approvals` listing (A8). It is matched by display ref, and the uuid comes from the link.
- **Async status**: COMPLETED/FAILED are set by a server timer, and are only observable via polling or reloading.
- **Balances** are shared. R10 depends on Petty Cash staying £240; nothing in the grid ever debits Petty Cash, because R03's payment is always rejected or left pending. Other accounts have large balances.
- Approver ≠ maker is enforced from the stored `createdBy`.

## 6. What makes a replay fail (server validations)

- A missing or stale `NGSESSID`. Sids rotate at login and OTP, so the cookie from the previous step must be used; logout invalidates it.
- `_csrf` that does not match the *current* session's token. After each rotation, the token from the new page must be used. `X-CSRF-Token` on the quote API.
- A missing `X-Requested-With: XMLHttpRequest` on any `/api/*` call.
- `deviceId` not matching the 36-char hex/dash pattern.
- A TOTP outside ±30 s of the server clock. It must be computed at replay time from the secret; the recorded value cannot be reused.
- A signing `response` not computed from the challenge issued in *this* session's A9.
- Reusing `challengeId`, which is single-use.
- `draft`, `nonce` or `check` ids from another session or a previous run.
- Option values (`acc_…`, `pye_…`) and payment uuids that were captured from another server start. Seeded ids change per server start, so they must be scraped from the HTML.
- New payee ids and payment uuids are new every run.
- Business validations: amount vs balance and limits, the approver limit, the account number format, NO_MATCH needing `acknowledgeRisk=yes`, reject needing a reason, a payment that is no longer pending (for example already decided), and an approver who is also the maker.
- `executionDate` must be ≥ the server's today (a recorded date may go stale).
- A POST /login without first obtaining a pre-auth session via `GET /login` gives 403.

## 7. Noise requests (no business dependency)

- `/static/app.css` and `/static/app.js`.
- `POST http://localhost:4612/collect` beacons.
- `GET /api/sortcodes/{sc}` (display only).
- `POST /api/payments/quote` (display only).
- Intermediate polls returning PROCESSING.
- `GET /payments`, `GET /accounts` (navigation).
- `GET /login?signedOut=1` (redirect target).

---------------------------------------------------------------------------------------------------

## 8. Mechanisms included and why they are realistic

1. **Server-side sessions with HttpOnly cookie and session-id rotation on login/MFA.** This is standard session-fixation protection in enterprise stacks (Spring Security, ASP.NET).
2. **Synchronizer-token CSRF** in hidden `_csrf` fields, plus a meta-tag token sent as the `X-CSRF-Token` header for the one AJAX POST. This is the classic MVC pattern.
3. **Post/Redirect/Get with 303s and session flash messages.** This is how server-rendered banking apps avoid double posts.
4. **TOTP step-up at login** for privileged users, and **challenge/response transaction signing** (an OCRA-style HMAC over a server challenge) for authorisations. These mirror hardware-token or card-reader "SIGN" flows used in business banking.
5. **Review-then-confirm with a server-held draft and a one-time nonce** (an idempotent double-submit guard). This is typical of payment wizards.
6. **Maker/checker dual authorisation, with per-user send and approval limits.** This is a core business-banking control.
7. **Confirmation of Payee** with Match / Close match / No match outcomes, a suggested name, and a mandatory risk acknowledgement. This is a UK regulatory requirement in real payee set-up journeys.
8. **Asynchronous payment clearing with JS status polling**, including a returned-payment failure path. Faster Payments are acknowledged before final settlement.
9. **Progressive-enhancement JS**: sort-code bank lookup, amount formatting, reference uppercasing, a fee/arrival quote, a reject-reason reveal, and disabling buttons on submit. A real team adds these on top of server forms.
10. **Device binding id in localStorage** sent at login. Banks fingerprint devices for fraud and "new device" notices.
11. **Cookie-consent banner (JS-set cookie) and third-party analytics beacons to another origin.** These are ubiquitous on real bank sites, and are noise with respect to business logic.
12. **Opaque, per-deployment ids** (account and payee option values, payment UUID vs human display ref). A real app never exposes DB keys as labels; UI tests select by label, and requests carry the ids.
