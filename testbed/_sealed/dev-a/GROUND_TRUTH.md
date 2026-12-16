# dev-a — Harborline Broker Portal (insurance quote-and-bind) — GROUND TRUTH

App: `testbed/apps/dev-a`. `node server.mjs` starts two HTTP servers in one process:

* **Portal** `http://localhost:4601`. It serves the SPA (`public/index.html`, `app.js`, `styles.css`) and the JSON API under `/api/*`.
* **PayVault** `http://127.0.0.1:4602`. This is a simulated third-party card-tokenization provider (Stripe-Elements style). It serves an iframe card field (`/elements/card`, `/elements/card.js`, `/elements/card.css`) and `POST /v1/tokens`. The portal backend "charges" PayVault tokens server-to-server. This is an in-process function call that shares the token map, so it never appears on the network.

All state is in memory. Sequences and seeded IDs reset on server start.

Grid: `grid.json`, 12 rows. Flows:

* **Flow A**, `tests/quote-and-bind.spec.ts`: "new business <id>".
* **Flow B**, `tests/certificate.spec.ts`: "issue COI <id>".

Both flows use every row, with different columns. Secret columns are `password` and `cardCvc`.

---------------------------------------------------------------------------------------------------

## 0. Cross-cutting mechanisms (apply to both flows)

### 0.1 Headers added by the SPA's `api()` wrapper (every `/api/*` call except the telemetry beacon and the document download)

| Header | Origin | Server validation |
|---|---|---|
| `Accept: application/json` | constant | none |
| `X-Request-ID` | **client-generated**: a fresh `crypto.randomUUID()` per request | none (ignored) |
| `X-Client-Version: 2026.11.3-r42` | **from the DOM**: `<meta name="app-build" content="2026.11.3-r42">` in index.html. The same value is also in `/api/config` → `build` | On every *guarded* endpoint (all except `/api/health`, `/api/config`, `/api/session`, `/api/auth/login`, `/api/telemetry`, `/api/documents/*`). Missing → 400 `client_version_required`. Different value → 409 `client_outdated` |
| `X-Agency-Code` | **from client storage**: `localStorage['qb.agencyCode']`. It is sent whenever that key is set, except on calls flagged `noAgency` (`/api/config`, `/api/session`, `/api/auth/login`, `/api/me`). See 0.3 for how the key gets its value | On agency-scoped endpoints (all guarded endpoints except `/api/me`, `/api/auth/logout`, `/api/geo/zip/*`). The value must be one of the session user's membership agency codes, otherwise 403 `agency_forbidden`. It also scopes all data: submissions, quotes, policies and jobs from another agency → 404 |
| `X-XSRF-TOKEN` | **from a cookie read by JS**: the current value of the `XSRF-TOKEN` cookie (`document.cookie`). Sent on every non-GET `api()` call | On every non-GET guarded call the header must equal the `XSRF-TOKEN` cookie **and** the session's csrf token, otherwise 403 `csrf_failed`. Login has its own rule (0.2) |
| `Content-Type: application/json` | constant, when a body is sent | JSON bodies only (`application/json` or `text/plain`), otherwise 415 |
| `Idempotency-Key` | client-generated UUID (per flow, see below) | Required on `POST /api/submissions`, `POST /api/quotes/{id}/bind`, `POST /api/policies/{id}/certificates`. Must be a UUID, otherwise 400 `idempotency_key_required`. The server stores (userId+key) → fingerprint = sha256(method + path + JSON.stringify(body)) together with the response. Same key + same fingerprint → the stored response is replayed with an `Idempotent-Replayed: true` header and no side effects. Same key + different body → 422 `idempotency_key_reused` |
| `If-Match` | taken from the **`ETag` response header** of the latest quote response (only on PATCH quote) | Required. Missing → 428. Not equal to the current ETag → 412 |

Cookies are sent automatically: `qb_sid` and `XSRF-TOKEN` (both `Path=/; SameSite=Lax`, host `localhost`).

### 0.2 Session and anti-forgery lifecycle

1. `GET /api/session` (at boot). If the client has no valid session and no known pre-auth token, the response sets `Set-Cookie: XSRF-TOKEN=<48 hex random>`. This is a **pre-auth token** that the server remembers in a set. Body: `{"authenticated":false}`.
2. `POST /api/auth/login` must carry `X-XSRF-TOKEN` = that cookie, and the token must be in the server's pre-auth set. Otherwise 403 `csrf_failed`. On success:
   * the pre-auth token is **deleted** (single use);
   * a new `qb_sid=<64 hex>` (HttpOnly) is set;
   * the `XSRF-TOKEN` cookie is **rotated** to a new 48-hex value bound to the session.

   All later mutating calls must send the rotated value.
3. Sessions expire after 30 minutes idle (sliding). A replay must log in again with a fresh pre-auth token, i.e. call `GET /api/session` again without the old `XSRF-TOKEN` cookie, or with no cookie at all.

### 0.3 Agency selection (branch decided by `username`)

* `jmorgan` has 2 memberships (A100 producer `P100-07`, A220 producer `P220-03`). The login response has `requiresAgencySelection: true`, and the SPA removes `qb.agencyCode` and shows "Choose agency". The test calls `cap.choose('agency', row.agency, ...)`, and the SPA sets `localStorage['qb.agencyCode'] = row.agency`. There are no network requests for this step except telemetry.
* `pkhan` has 1 membership (A310 `P310-11`). The SPA auto-selects it and sets `localStorage['qb.agencyCode']='A310'`, which equals the grid column `agency`. No choose event is logged for these rows.
* The value of `X-Agency-Code` is therefore always the grid column `agency`. For multi-agency users it comes from the choice; for single-agency users it comes from `/api/me` → `memberships[0].agencyCode`.

Agencies (server constants):

| Agency | Licensed states | Commission GL / BOP |
|---|---|---|
| A100 | TX, FL, GA | 12.5% / 15% |
| A220 | CA, NV, AZ | 12% / 14% |
| A310 | NY, NJ, PA, IL | 10% / 15% |

### 0.4 Telemetry beacons (noise, fire-and-forget)

`POST /api/telemetry` is sent via `navigator.sendBeacon`. It is a Blob with `Content-Type: application/json` and has no custom headers (cookies are attached). The response is always 204 and nothing is validated.

Body: `{deviceId, event, route, build, ts, ...props}`:

* `deviceId` = `localStorage['qb.deviceId']`. This is a `crypto.randomUUID()` generated once per browser context at boot.
* `route` = `location.hash`, with any UUIDs replaced by `:id`.
* `build` = the meta tag value.
* `ts` = `Date.now()`.

Events:

| Event | When | Extra props |
|---|---|---|
| `page_view` | every routed render | none |
| `login` | after `/api/me` | `{multiAgency: <login response requiresAgencySelection>}` |
| `agency_selected` | after the agency is chosen | none |
| `submission_created` | after `POST /api/submissions` | `{product}` |
| `policy_bound` | after bind | `{product, plan}` |
| `certificate_issued` | after the certificate is created | `{status}` |

Telemetry has no effect on anything else; a replay can drop it.

### 0.5 Boot and login request sequence (start of both flows)

| # | Request | Notes |
|---|---|---|
| 1 | `GET /`, `GET /styles.css`, `GET /app.js` | static |
| 2 | `GET /api/config` and `GET /api/session` | **In parallel** (`Promise.all`). `/api/config` returns `{build, environment:'uat', payments:{provider:'payvault', origin:'http://127.0.0.1:4602', publishableKey:'pk_test_51HbLnPortal7f3c9e2d1a'}, features}`. `/api/session` sets the pre-auth XSRF cookie |
| 3 | `POST /api/telemetry` | page_view `#/login` |
| 4 | `POST /api/auth/login` | Body `{"username": <grid username, trimmed>, "password": <grid password>}`. The server lowercases the username and checks a scrypt hash. Wrong credentials → 401 `invalid_credentials`. Headers: `X-XSRF-TOKEN` = pre-auth cookie, `X-Client-Version`, `X-Request-ID`. No `X-Agency-Code` |
| 5 | `GET /api/me` | No `X-Agency-Code`. Returns `memberships[]` with `agencyCode`, `agencyName`, `producerCode`, `licensedStates`, `commissionRates{GL,BOP}` |
| 6 | telemetry `login`; then (jmorgan) page_view `#/agency` and, after the click, `agency_selected`; then page_view `#/dashboard` | |
| 7 | `GET /api/dashboard` | `X-Agency-Code`. Counts only (openQuotes, referrals, activePolicies), which depend on prior server state. Not used later. Its response may arrive after the test has already navigated on (the SPA ignores stale results) |

---------------------------------------------------------------------------------------------------

## 1. Flow A — "quote and bind" (new business)

### 1.1 Request sequence

After the boot and login sequence (0.5):

| # | Request | Trigger |
|---|---|---|
| A1 | `POST /api/telemetry` (page_view `#/quotes/new`) | Click the "New quote" nav link. On render the SPA also sets `sessionStorage['qb.submission.idem'] = crypto.randomUUID()` (only if absent) |
| A2 | `GET /api/products?state={state}` | `cap.select('state')` |
| A3 | `GET /api/products/{product}/classes?state={state}` | `cap.select('product')` |
| A4 | `GET /api/geo/zip/{zip}` | `cap.fill('zip')` (fires on the input event once the value is 5 digits) |
| A5 | `POST /api/submissions` | "Get quote" click |
| A6 | `POST /api/telemetry` (`submission_created`) | |
| A7 | `POST /api/submissions/{submissionId}/rate` | No body and no Content-Type (empty). Needs CSRF + agency |
| A8 | `GET /api/rating-jobs/{jobId}`, repeated (polling) | See 1.4 |
| A9 | `POST /api/telemetry` (page_view `#/quotes/:id`) | |
| A10 | `GET /api/quotes/{quoteId}` | Response has an `ETag` header. **Branch:** REFERRED / DECLINED → the flow ends here |
| A11 | `PATCH /api/quotes/{quoteId}` with body `{"selectedOption": <tier>}` | `cap.choose('tier')` → "Select <Label>" button |
| A12 | `PATCH /api/quotes/{quoteId}` with body `{"deductible": <Number(deductible)>}` | `cap.select('deductible')`. **Always sent**, even when the grid deductible equals the default 1000 (the selectOption change event fires anyway) |
| A13 | `POST /api/telemetry` (page_view `#/quotes/:id/bind`) | "Continue to bind". No quote GET: the quote is cached in memory |
| A14 | (DIRECT only) `GET http://127.0.0.1:4602/elements/card?key=...&origin=...&locale=...`, `GET /elements/card.css`, `GET /elements/card.js` | Iframe mounted when the "Direct bill" radio is chosen |
| A15 | (DIRECT only) `POST http://127.0.0.1:4602/v1/tokens` | Issued by the iframe after the parent posts `{type:'pv:tokenize'}` on the "Bind policy" click |
| A16 | `POST /api/quotes/{quoteId}/bind` | |
| A17 | 402 card-declined branch: UI shows the error and **re-mounts the iframe** (repeats A14). The flow ends | |
| A18 | `POST /api/telemetry` (`policy_bound`), then page_view `#/policies/:id/confirmation` | |
| A19 | `GET /api/policies/{policyId}/documents`, repeated (polling) | See 1.4 |
| A20 | `GET /api/documents/{docId}?expires={e}&sig={s}` | "View declarations" click. A plain `fetch(url)` with no custom headers (cookies go along but are not checked) |

### 1.2 Field origins per request

**A2 `GET /api/products?state=`**
* `state`: grid `state`, from the select value as-is.
* Server: the state must be in the agency's licensed states (400 otherwise).
* Response: `products[]`. BOP is excluded for CA, so CA rows only get GL.

**A3 `GET /api/products/{product}/classes?state=`**
* Path `product`: grid `product`, from the select value.
* `state`: grid `state`.
* Response: `classes[]` (`classCode`, `description`, `hazardGrade`).

**A4 `GET /api/geo/zip/{zip}`**
* Path: grid `zip`, trimmed.
* Response: `{zip, city, county, state, territoryCode}`.
* The client checks that the response `state` equals the selected state (a UI-only check).

**A5 `POST /api/submissions`**
* Header `Idempotency-Key` = `sessionStorage['qb.submission.idem']`. This is a client-generated UUID created when the New-quote view rendered, and removed after a 201.
* JSON body (key order as sent):
  * `product`: grid `product`.
  * `classCode`: grid `classCode` (string, e.g. "09341" keeps its leading zero).
  * `producerCode`: **from the earlier `/api/me` response**: `memberships[agencyCode == grid agency].producerCode` (A100→`P100-07`, A220→`P220-03`, A310→`P310-11`). Server: must equal the session membership's producer code, else 422.
  * `insured.name`: grid `insuredName`, `.trim()` with internal whitespace runs collapsed to a single space. Grid values are already clean, so this equals the grid value.
  * `insured.state`: grid `state`.
  * `insured.yearsInBusiness`: Number(grid `yearsInBusiness`) after stripping `$`, `,` and whitespace (integer).
  * `location.zip`: from the A4 response `zip` (= grid `zip`).
  * `location.city`, `location.county`: from the A4 response. **Ignored by the server.**
  * `location.territoryCode`: from the A4 response `territoryCode`. Server: must equal the ZIP table territory, else 422.
  * `exposures.annualRevenue`: grid `annualRevenue` with `$`, `,` and whitespace removed, then `Number` (e.g. "1,200,000" → 1200000).
  * `exposures.buildingLimit`: same transformation of grid `buildingLimit` when product = BOP. **`null` for GL.** Server: required integer 50,000–25,000,000 for BOP; must be null/absent for GL.
  * `priorClaims`: Number(grid `priorClaims`).
  * `effectiveDate`: **computed client-side from grid `effectiveOption` and the browser's local clock**, formatted `YYYY-MM-DD` in local time:
    * `TODAY` → today;
    * `FIRST_OF_NEXT_MONTH` → `new Date(y, m+1, 1)`;
    * `IN_30_DAYS` → today + 30 days.

    Server: must be a valid date within [server-local today, today + 90 days], else 422. A replay on a later day must recompute it; a stale literal date fails once it is in the past.
* Response 201: `{submissionId: "SUB-<year>-<6-digit global sequence from 004100>", status:"DRAFT", effectiveDate, expirationDate (= effective + 1 year), createdAt}`.
* Other server validation (422 `validation_failed` with `fields`):
  * the state must be licensed for the agency and the product offered there;
  * the ZIP must be known and lie in that state;
  * the class must belong to the product;
  * revenue must be an integer from 10,000 to 100,000,000;
  * years must be 0–150 and claims 0–20.
* Side effect: `sessionStorage['qb.lastSubmissionId'] = submissionId` (not read again).

**A7 `POST /api/submissions/{submissionId}/rate`**
* Path: `submissionId` from the A5 response.
* Response 202: `{jobId:"rj_<20 hex>", status:"QUEUED", pollAfterMs:400}` plus a `Location` header.

**A8 `GET /api/rating-jobs/{jobId}`**
* Path: `jobId` from A7.
* Responses:
  * `{status:"QUEUED"|"RUNNING", progress, pollAfterMs:400}`, or
  * `{status:"COMPLETE", progress:100, quoteId:<uuid>}`.

**A10 `GET /api/quotes/{quoteId}`**
* Path: `quoteId` from the COMPLETE poll response.
* Response body: `quoteId`, `submissionId`, `status` (QUOTED|REFERRED|DECLINED; BOUND after bind), `version`, `product`, `ratingVersion`, `insuredName`, `state`, `classCode`, `effectiveDate`, `expirationDate`, `quoteExpiresAt` (today + 30), `deductible` (initially 1000), `selectedOption` (null), `options[]` (empty unless QUOTED), and `underwriting{decision, reasons[], referralNumber}`.
* Response header `ETag: "<first 20 hex of sha256(quoteId + ':' + version)>"`. This is opaque to the client and must be taken from the response.

**A11 / A12 `PATCH /api/quotes/{quoteId}`**
* Path: `quoteId` (as above).
* Header `If-Match`:
  * on A11, the `ETag` header from A10;
  * on A12, the `ETag` header from **the A11 response**. The version increments on every PATCH, so each ETag works only once.
* Body:
  * A11: `{selectedOption: grid tier}` (BASIC|STANDARD|PREMIUM, the button's `data-option`).
  * A12: `{deductible: Number(grid deductible)}` (500|1000|2500|5000).
* Server:
  * only a QUOTED, unbound quote can be patched (409 otherwise);
  * values are validated (422);
  * a deductible change re-rates all options;
  * the selection and deductible are **stored on the server** and used by bind.
* Response: the updated quote plus a new ETag.

**A14 iframe URL `GET http://127.0.0.1:4602/elements/card?key=&origin=&locale=`**
* `key`: from the `/api/config` response `payments.publishableKey` (`pk_test_51HbLnPortal7f3c9e2d1a`). Server: must equal it, else 400.
* `origin`: `location.origin` = `http://localhost:4601`. The iframe uses it as the postMessage target origin.
* `locale`: `navigator.language` (en-US). Ignored.
* The iframe host and port come from `/api/config` → `payments.origin`.

**A15 `POST http://127.0.0.1:4602/v1/tokens`** (issued from inside the iframe, PayVault origin)
* Header `Authorization: Bearer <key>`: the `key` query parameter of the iframe URL, i.e. the config publishableKey. Server: 401 if different.
* `Content-Type: application/x-www-form-urlencoded`. Server: 415 otherwise.
* Body fields, in this order:
  * `card[number]`: grid `cardNumber`. The iframe reformats it as "4242 4242 …" while typing, and the spaces are stripped before sending, so the value equals the grid digits. Server: 13–19 digits passing a Luhn check, else 402 `incorrect_number`.
  * `card[exp_month]`: from grid `cardExpiry` "MM/YY": `String(parseInt(MM))`, so the **leading zero is dropped** ("08/28" → "8").
  * `card[exp_year]`: `String(2000 + parseInt(YY))` ("08/28" → "2028"). Server: month 1–12 and the date not in the past, else 402 `invalid_expiry`.
  * `card[cvc]`: grid `cardCvc` (secret), trimmed. Server: 3–4 digits.
  * `guid`: **client-generated in the iframe**: 16 bytes from `crypto.getRandomValues`, hex-encoded (32 hex). Persisted in the PayVault-origin `localStorage['__pv_guid']`, so it is stable within a browser context. Server: must match `^[0-9a-f]{32}$`, else 400.
  * `payment_user_agent`: constant `payvault.js/3.4.1; card-element`. Not validated.
  * `time_on_page`: **computed**: `Math.round(performance.now() - <performance.now() at script load>)`, in ms. Not validated.
* Response 200: `{id:"tok_<24 alnum>", object:"token", type:"card", livemode:false, created, card:{brand, last4, exp_month, exp_year, funding}, client_ip}`.
* The iframe sends the token back to the parent by **cross-frame postMessage**: `{type:'pv:token', token:{id, card:{brand,last4}}}`, from origin `http://127.0.0.1:4602`. The parent checks `ev.origin === config.payments.origin`. Other messages: `pv:ready` on load, and `pv:change` on number input.

**A16 `POST /api/quotes/{quoteId}/bind`**
* Header `Idempotency-Key`: a client-generated `crypto.randomUUID()`. It is created at the "Bind policy" click (after tokenization) and stored in `sessionStorage['qb.bind.idem.<quoteId>']`, which is removed after any response (success or error).
* Body (key order as sent):
  * `selectedOption`: the client's cached quote `selectedOption`, i.e. the A12 response `selectedOption` (= grid `tier`). Server: must equal the server-stored selection, else 409 `selection_mismatch`.
  * `acceptedTotal`: **from the latest PATCH response (A12)**: `options[code == selectedOption].total` (a number, e.g. 3337.8). Server: must equal the server-computed total for the stored option and deductible, else 409 `price_changed`.
  * `paymentPlan`: grid `paymentPlan` (ANNUAL|QUARTERLY|MONTHLY, the select value).
  * `billing`:
    * grid `billingMethod` = AGENCY → `{method:"AGENCY"}`. Server: a token here is rejected.
    * grid `billingMethod` = DIRECT → `{method:"DIRECT", paymentToken: <A15 response id>}`. Server: the token must match `^tok_[A-Za-z0-9]{24}$`, exist at PayVault, be **unused** (single use; the bind consumes it even when declined), be less than **10 minutes** old, and have been minted with the portal's publishable key.
  * `signature.name`: grid `signerName`, trimmed. Server: at least 2 characters.
  * `signature.consent`: constant `true`, from the checkbox the test checks; it is not a grid column. Server: must be `true`.
  * `signature.acceptedAt`: **client clock**, `new Date().toISOString()` at click time. Server: must be within **±10 minutes** of server time, else 422.
* Other server checks:
  * the quote is QUOTED and not already bound (409 `already_bound` with a new key);
  * the quote has not expired.
* Payment, DIRECT branch: the server charges `installments.dueToday` against the token in-process.
  * Card `4000000000000002` → **402** `{error:{code:'card_declined', message:'The card was declined by the issuer.', declineCode:'generic_decline'}}` (no policy is created; this is row r04).
  * Card `4000000000009995` → 402 `insufficient_funds` (not in the grid).
* Response 201:

  ```
  {policyId:<uuid>, policyNumber:"<product>-<state>-<global seq starting 200001>", status:"BOUND",
   effectiveDate, expirationDate, totalPremium, paymentPlan, billingMethod,
   installments:{count, dueToday, subsequentAmount, installmentFee},
   payment: {status:'SUCCEEDED', chargeId:'ch_…', amount, card:{brand,last4}}   // DIRECT
          | {status:'AGENCY_BILLED', amount},                                    // AGENCY
   documentsUrl:"/api/policies/<policyId>/documents"}
  ```

  plus a `Location` header.

**A19 `GET /api/policies/{policyId}/documents`**
* The URL is exactly the bind response `documentsUrl` (equivalently, it embeds the bind response `policyId`).
* Responses:
  * `{status:"GENERATING", retryAfterMs:500}`, or
  * `{status:"READY", documents:[{docId, type, title, url}]}`. There are 3 documents: `DECLARATIONS`, `POLICY_FORMS`, then `PAYMENT_RECEIPT` (DIRECT) or `AGENCY_BILL_STATEMENT` (AGENCY).

**A20 `GET /api/documents/{docId}?expires=&sig=`**
* The whole URL is `documents[type=='DECLARATIONS'].url` from the READY response. It is the first list item; the button labelled "View declarations" is index 0.
* `expires` = unix seconds of that documents response + 300.
* `sig` = HMAC-SHA256(per-process random key, `docId + '.' + expires`), first 32 hex. **It cannot be computed by a client** and must be taken from the response.
* Server: the signature must match (403 `invalid_signature`) and must not be expired (403 `link_expired`). No session or other headers are needed.
* The response is HTML containing `data-testid` elements: `dec-policy-number`, `dec-insured`, `dec-period`, `dec-total`.

### 1.3 Branch conditions (Flow A)

* **Agency picker**: see 0.3.
* **Product list**: BOP is not offered in CA. **The building-limit field** is shown and sent only for BOP; for GL the body sends `buildingLimit: null`.
* **Underwriting decision**: computed server-side at rating time from the stored submission, first match wins:
  1. `priorClaims >= 3` → **DECLINED**, reason "Loss history outside appetite: 3 or more claims in the past 5 years." (r06).
  2. Otherwise **REFERRED** if any of the following hold; each one adds a reason:
     * the class hazard grade is C (GL 91581 roofing, BOP 18501 auto repair) — r05;
     * annualRevenue > 5,000,000 — r07;
     * BOP buildingLimit > 3,000,000 — r10;
     * yearsInBusiness < 1.

     REFERRED quotes get `underwriting.referralNumber = "UW-<global seq starting 300001>"`.
  3. Otherwise **QUOTED**.
* REFERRED and DECLINED quotes have `options: []`. **The flow stops after A10**: no PATCH, no bind.
* **billingMethod DIRECT** → iframe and token requests (A14, A15). AGENCY → neither.
* **Card decline** (row r04, card 4000000000000002) → bind 402. No A18–A20 and no policy. The iframe is re-mounted. The quote stays QUOTED and unbound.

| Row | Expected path |
|---|---|
| r01, r08, r09 | QUOTED, AGENCY, bound |
| r02, r03, r11, r12 | QUOTED, DIRECT, bound |
| r04 | QUOTED, DIRECT, declined |
| r05, r07, r10 | REFERRED |
| r06 | DECLINED |

### 1.4 Polling and async behaviour (Flow A)

* **Rating job** (A8):
  * The job's `readyAt` = creation + 1100 ms + random(0..499) ms.
  * The client waits `pollAfterMs` from the A7 response (400 ms), then GETs; after each non-complete response it waits that response's `pollAfterMs` (400) again.
  * The status is `QUEUED` during the first 350 ms, then `RUNNING`, then `COMPLETE`.
  * **The quote is created lazily on the first poll after readyAt**, so the quoteId exists only once a poll has returned COMPLETE.
  * Typical count: 3–4 polls. There is a client timeout at 30 s. The number of polls varies from run to run.
* **Documents** (A19):
  * Documents are ready at bind time + 1300 ms + random(0..599) ms.
  * The client GETs immediately, then waits `retryAfterMs` (500) between polls. Typical count: 3–5. At most 40 polls.
  * The signed URLs are re-signed on every READY response.

### 1.5 Server-side rating (exact formula; this produces the premium, total, commission and due-today outcomes)

For the stored submission (all inputs come from the A5 body):

```
BASE:
  GL : base = annualRevenue/1000 * classRate
  BOP: base = annualRevenue/1000 * classRate + buildingLimit/100 * propRate
classRate: GL 41677=1.10, 10073=1.45, 16910=2.60, 91342=4.20, 92478=4.80, 98483=5.10, 91581=14.50
           BOP (rate, propRate): 65121=(0.45,0.18), 59988=(0.70,0.24), 51217=(0.90,0.28),
               56900=(1.10,0.30), 09341=(1.60,0.42), 18501=(2.80,0.55)
territory factor (territory from server ZIP table): T1 .90, T2 1.00, T3 1.10, T4 1.20, T5 1.35
  ZIP → territory: 78701 T2, 77002 T4, 75201 T3, 33101 T5, 32801 T3, 30303 T3, 94105 T4, 90012 T5,
                   89101 T3, 85004 T2, 10001 T5, 14604 T2, 07102 T4, 19103 T4, 60601 T4
experience factor: yearsInBusiness <3 → 1.15 ; 3..9 → 1.00 ; >=10 → 0.92
claims factor: 0 → .95 ; 1 → 1.10 ; 2 → 1.30
tier factor: BASIC 1.00 (1M/2M) ; STANDARD 1.18 (1M/2M + BLANKET_AI) ; PREMIUM 1.42 (2M/4M + BLANKET_AI + WAIVER[GL only])
deductible factor: 500 1.04 ; 1000 1.00 ; 2500 .93 ; 5000 .86
premium = max(minPremium, Math.round(base*terr*exp*claims*tier*ded))   minPremium GL 500, BOP 750
taxes   = round2(premium * stateTax)   TX .0485 FL .05 GA .04 CA .03 NV .035 AZ .03 NY .036 NJ .05 PA .03 IL .035
total   = round2(premium + taxes + 150)     (150 = policy fee)
installments(total, plan): n = ANNUAL 1 / QUARTERLY 4 / MONTHLY 10 ; fee = 0 / 5 / 7
  base = floor(total*100/n)/100 ; dueToday = round2(total - base*(n-1)) ; subsequentAmount = n>1 ? round2(base+fee) : 0
```

The bind page also shows a client-side preview with the same formula (`data-testid=plan-preview`). It is display only and is not an outcome.

### 1.6 Outcomes (Flow A)

| Outcome | Source | Expected |
|---|---|---|
| `quoteStatus` | A10 response `status`, mapped QUOTED→"Quoted", REFERRED→"Referred to underwriting", DECLINED→"Declined" | grid `expectedQuoteStatus`, mapped |
| `referralNumber` (REFERRED) | A10 `underwriting.referralNumber` | `UW-\d{6}` (server sequence; differs per run) |
| `declineReason` (DECLINED) | A10 `underwriting.reasons` joined with spaces | |
| `premium` | A12 response `options[selected].premium`, formatted as en-US currency | grid `expectedPremium` |
| `quoteTotal` | A12 `options[selected].total`, formatted | grid `expectedTotal` |
| `commission` | **computed client-side**: `round2(selectedOption.premium (A12) × /api/me memberships[agency].commissionRates[product])`, formatted. The label shows the rate % | grid `expectedCommission` |
| `bindError` (r04) | `"Payment declined: " + <bind 402 error.message>` | "Payment declined: The card was declined by the issuer." |
| `policyStatus` | bind response `status` BOUND → "Bound" | |
| `policyNumber` | bind response `policyNumber` | regex `^<product>-<state>-\d{6}$`; the number is a server sequence |
| `policyTotal` | bind response `totalPremium`, formatted | = grid `expectedTotal` |
| `dueToday` | bind response `installments.dueToday`, formatted | grid `expectedDueToday` |
| `documentsStatus` | `"Documents ready (" + READY documents.length + ")"` | "Documents ready (3)" |
| `declarationsPolicyNumber` | A20 HTML `dec-policy-number` (= bind `policyNumber`) | |
| `declarationsTotal` | A20 HTML `dec-total` (= policy totalPremium) | = grid `expectedTotal` |

Grid `expected*` values were precomputed with the 1.5 formulas:

| Row | Premium | Total | Commission | Due today |
|---|---|---|---|---|
| r01 | $964.00 | $1,160.75 | $120.50 | $1,160.75 |
| r02 | $3,036.00 | $3,337.80 | $455.40 | $333.78 |
| r03 | $9,798.00 | $10,241.94 | $1,175.76 | $2,560.50 |
| r04 | $5,138.00 | $5,442.14 | $719.32 | (declined) |
| r08 | $12,559.00 | $13,336.95 | $1,883.85 | $3,334.26 |
| r09 | $1,444.00 | $1,651.76 | $180.50 | $165.23 |
| r11 | $2,693.00 | $2,937.26 | $323.16 | $2,937.26 |
| r12 | $500.00 (minimum premium) | $667.50 | $50.00 | $66.75 |

---------------------------------------------------------------------------------------------------

## 2. Flow B — "issue certificate of insurance" (COI) on a seeded policy

Seeded policies are created at server start; their `policyId` UUIDs are random and new on every start. All have status ACTIVE, effective = server-start date − 60 days, and expiration = effective + 1 year.

| Policy number | Agency | Product | Endorsements |
|---|---|---|---|
| GL-TX-100101 | A100 | GL | BLANKET_AI, WAIVER |
| BOP-FL-100102 | A100 | BOP | none |
| GL-CA-100201 | A220 | GL | BLANKET_AI |
| BOP-AZ-100202 | A220 | BOP | none |
| GL-NY-100301 | A310 | GL | WAIVER |
| BOP-IL-100302 | A310 | BOP | BLANKET_AI |

Policies bound in Flow A also become searchable (their sequence numbers start at 200001), but Flow B's grid only uses the seeded numbers.

### 2.1 Request sequence

After the boot and login sequence (0.5):

| # | Request | Trigger |
|---|---|---|
| B1 | `POST /api/telemetry` (page_view `#/policies`) | Click the "Policies" nav link. The page loads no data |
| B2 | `GET /api/policies?q={q}&status=ACTIVE&page=1&pageSize=20` | `cap.fill('policyNumber')`. Fired by a **350 ms debounce** after the input event. Exactly one request, because fill sets the whole value at once |
| B3 | `POST /api/telemetry` (page_view `#/policies/:id`) | `cap.choose('policyNumber')` clicks the result link |
| B4 | `GET /api/policies/{policyId}` and `GET /api/policies/{policyId}/certificates` | **In parallel** |
| B5 | `POST /api/policies/{policyId}/certificates` | "Issue certificate" click |
| B6 | `POST /api/telemetry` (`certificate_issued`) | |
| B7 | `GET /api/policies/{policyId}/certificates` | List refresh |

### 2.2 Field origins

**B2**
* `q`: grid `policyNumber`, trimmed. The query string is built with `URLSearchParams` in the order q, status, page, pageSize.
* `status=ACTIVE`, `page=1`, `pageSize=20`: constants.
* Server:
  * `q` must be at least 3 characters (400 otherwise);
  * matching is a case-insensitive policyNumber prefix or an insuredName substring;
  * results are scoped to the `X-Agency-Code` agency;
  * results are sorted by policyNumber.
* Response: `{items:[{policyId, policyNumber, insuredName, product, state, status, effectiveDate, expirationDate}], page, pageSize, total}`.

**B4 / B5 / B7**
* Path `policyId`: **from the B2 response**, `items[policyNumber == grid policyNumber].policyId`, via the link the test clicks. It is not derivable from the grid.
* B4 response: policy detail, including `endorsements` and `product`. The product decides whether the waiver checkbox is rendered (GL only).

**B5 body** (key order as sent):
* `holder.name`: grid `holderName`, trimmed. Server: at least 2 characters.
* `holder.address`: grid `holderAddress`, trimmed. Server: at least 5 characters.
* `holder.zip`: grid `holderZip`, trimmed. Server: 5 digits.
* `holder.email`: grid `holderEmail`, trimmed. **The key is omitted entirely when the grid value is empty.** Server: email format if present.
* `additionalInsured`: boolean, true iff grid `additionalInsured` == "yes" (the test clicks the checkbox only then).
* `waiverOfSubrogation`: boolean, true iff grid `waiverOfSubrogation` == "yes" *and* the policy is GL (the checkbox exists only for GL). For BOP policies it is always `false`. Server: true on a non-GL policy → 422.
* `operationsDescription`: constant default textarea text `"Operations of the named insured."`. Not validated.
* Header `Idempotency-Key`: `crypto.randomUUID()` generated at submit. The same key is reused only if the identical body is re-submitted from the same page.
* Response 201:

  ```
  {certificateId:<uuid>, certificateNumber, status, holderName, additionalInsured,
   waiverOfSubrogation, validFrom:<server today>, validThrough:<policy expirationDate>,
   reviewReasons[], createdAt}
  ```

  plus a `Location` header.

### 2.3 Branches and rules (Flow B)

* Agency picker: as in 0.3. The policy must belong to the selected agency; the grid guarantees this.
* Certificate status:
  * **PENDING_REVIEW** if (`additionalInsured` and the policy lacks BLANKET_AI) or (`waiverOfSubrogation` and the policy lacks WAIVER);
  * otherwise **ISSUED**.
* Expected: r02, r07 and r11 are PENDING_REVIEW. All other rows are ISSUED.
* The waiver checkbox is clicked only for GL rows where `waiverOfSubrogation` = yes (r01, r05, r09, r11).

### 2.4 Outcomes (Flow B)

| Outcome | Source | Expected |
|---|---|---|
| `certificateNumber` | B5 response `certificateNumber` = `"COI-" + <last dash-segment of policyNumber> + "-" + <3-digit count of certificates on that policy in this server process, including this one>` | **Depends on server state**: earlier runs and other rows against the same policy increment it. The test asserts only the regex `^COI-<seq>-\d{3}$` |
| `certificateStatus` | B5 `status`: ISSUED → "Issued", PENDING_REVIEW → "Pending underwriter review" | grid `expectedCertStatus`, mapped |
| `certificateValidThrough` | B5 `validThrough` (= seeded policy expirationDate) | |

The test then checks (not as an outcome) that the B7 list contains the new number.

---------------------------------------------------------------------------------------------------

## 3. Dependencies that flow only through server state

* The pre-auth XSRF token issued by `/api/session` must be the one presented at login. It is single use.
* The session (`qb_sid`) and its bound csrf token are rotated at login.
* Chain: submission → rating job → quote. The quote exists only after a poll observes completion. The rating job's quoteId is fixed once created.
* The quote's `selectedOption` and `deductible` are stored server-side by the PATCHes:
  * bind validates `selectedOption` and `acceptedTotal` against them;
  * a replay that skips the PATCHes fails bind with 409 `selection_mismatch` (selectedOption null).
* The ETag `version` increments on every PATCH, so each If-Match value is valid only once.
* The PayVault token is minted at 4602 and consumed by the portal's bind via a back-channel. It is single use (consumed even when declined) and has a 10-minute TTL.
* A quote can be bound only once; after a successful bind, a new idempotency key gets 409 `already_bound`. The idempotency store replays the earlier response for the same key and body.
* Document readiness is time-based after bind. Signed document URLs depend on a per-process secret.
* Global sequences give different values across runs and across repeat-each:
  * submission number;
  * referral number;
  * policy number;
  * certificate count per policy.
* Seeded policy UUIDs change on every server start, so `policyId` must always come from the search response.
* The dashboard counts depend on all prior activity (not used).

## 4. What would make a replay fail (summary of server validation)

* Missing or invalid `qb_sid` → 401.
* CSRF header ≠ cookie ≠ session token on non-GET calls → 403. At login, a token that was not freshly issued → 403.
* Missing `X-Client-Version` → 400. A wrong value → 409.
* `X-Agency-Code` missing or not the user's agency → 403. A resource owned by another agency → 404.
* Missing or non-UUID `Idempotency-Key` on submissions, bind or certificates → 400. A reused key with a different body → 422.
* `If-Match` missing → 428. Stale → 412.
* Submission field validation (422): `producerCode` must match the membership; `territoryCode` must match the ZIP; `effectiveDate` must be in [today, today+90]; BOP needs `buildingLimit` and GL must not have one; licensed state / product availability.
* Bind:
  * `selectedOption` must equal the stored selection (409) and `acceptedTotal` the current total (409);
  * `signature.acceptedAt` must be within ±10 min of server time (422) and `consent` must be true (422);
  * a DIRECT bind needs a fresh, unused, unexpired PayVault token minted with the publishable key;
  * a token on an AGENCY bind → 422;
  * declined test card → 402.
* PayVault `/v1/tokens`:
  * `Authorization` must be the publishable key (401);
  * the body must be form-encoded (415);
  * the card must pass Luhn, expiry and CVC checks (402);
  * `guid` must be 32 hex (400).
* PayVault `/elements/card`: wrong key → 400.
* Document download: the `sig`/`expires` must match the per-process HMAC and not be expired (5 min) → otherwise 403.
* Policy search: `q` shorter than 3 characters → 400.

## 5. Mechanisms included (and why they are realistic)

1. **Cookie session + double-submit XSRF token, with a pre-auth token rotated at login.** This is the standard Angular/Spring-style CSRF defence; session fixation protection rotates the token.
2. **Multi-agency broker context in localStorage, sent as the `X-Agency-Code` header.** Broker portals commonly let a producer appointed with several agencies pick a working context.
3. **Client build version from a `<meta>` tag, enforced by the API (409 on mismatch).** SPAs do this to force a reload after a deploy.
4. **Per-request correlation ID (`X-Request-ID` UUID).** A common observability practice.
5. **Idempotency keys on create/bind/certificate POSTs, held in sessionStorage across retries.** This prevents double-binding or double-charging on retries, as in Stripe-style APIs.
6. **Cascading reference lookups** (products by state, classes by product, ZIP → territory). Values from the ZIP response are echoed in the submission and cross-checked by the server. Rating engines need the territory, and real UIs copy lookup results into the payload.
7. **Grid inputs transformed by the client**: currency strings to integers, name normalisation, an effective-date option turned into a date from the local clock, and expiry "MM/YY" turned into month without zero padding plus a 4-digit year.
8. **Asynchronous rating job with 202 + polling** (server-provided interval), and a lazily created quote. Rating and underwriting engines are often asynchronous.
9. **Underwriting rules producing QUOTED / REFERRED / DECLINED branches.** This mirrors binding authority limits in real MGA/carrier portals.
10. **Optimistic concurrency on the quote (ETag / If-Match) with server-stored selection.** A standard REST pattern for editable resources.
11. **Price-change protection (`acceptedTotal`) and e-signature timestamp freshness at bind.** Real bind endpoints confirm the premium the broker saw and record consent.
12. **Third-party payment iframe on a separate origin** (PayVault), tokenizing via form-encoded POST with a publishable key, a device guid in iframe localStorage, and postMessage back to the parent. A single-use token is charged server-to-server. This is how PCI-scoped card entry is done (Stripe Elements, Braintree Hosted Fields).
13. **Agency bill vs direct bill and payment plans with installment fees.** These are the real billing options in commercial lines.
14. **Async document generation with polling, then short-lived HMAC-signed download URLs.** This is typical of document services (S3 presigned URLs and similar).
15. **Policy search with a debounced typeahead, then opaque UUID resource IDs** chained from the search response.
16. **COI issuance with endorsement-dependent review status and per-policy certificate numbering.** Certificate-of-insurance requests are the most common broker service transaction.
17. **Telemetry beacons** (`sendBeacon`) with a persistent device ID. These are ubiquitous noise requests in production SPAs.
