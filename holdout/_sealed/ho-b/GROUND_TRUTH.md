# GROUND TRUTH — ho-b "FreightPoint" freight booking portal

App: `/Users/avneeshsarwate/apiTestExtractorProj/holdout/apps/ho-b` (`node server.mjs`).
Main origin `http://localhost:4711`: server-rendered HTML portal (classic forms, 302/303 redirects) plus
JS widgets that call a JSON backend-for-frontend under `/bff/v2/*` (cookie session + CSRF header).
Third-party origin `http://127.0.0.1:4712` (same process, separate listener, different host so no cookies leak):
"PayGate" hosted card iframe + tokenization API + charges API (server-to-server only), and "Blobstore" object
storage with presigned PUT uploads.

All IDs are random per server start / per request unless stated. All state is in memory.
Server secrets (`APP_SECRET`, `STORE_SECRET`, `PAY_SK`) are random per server start; `PAY_PK` is the constant
`pk_test_fp51Hx7QmN2vKd8RtY`.

Grid: `grid.json`, 12 rows (r01–r12). Two flows, one test per row per flow:
- Flow A `tests/quote-and-book.spec.ts` — "quote and book shipment rNN"
- Flow B `tests/shipment-documents.spec.ts` — "track shipment and upload document rNN"
Both flows share the login step (`tests/helpers.ts`).

Static assets requested on every page (not business requests): `GET /assets/portal.css?v=2026.11.3`,
`/assets/common.js?v=…`, plus page script (`quote.js`, `booking.js`, `booking-status.js`, `shipment.js`).
`v=2026.11.3` is a constant build id.

---------------------------------------------------------------------------------------------------
## 0. Shared: Login (+ account selection) — step `login`

### 0.1 `GET /portal/quotes/new` (Flow A) or `GET /portal/shipments` (Flow B) — unauthenticated
- No cookies. Response **302** `Location: /login?next=<urlencoded original path+query>`
  (`/login?next=%2Fportal%2Fquotes%2Fnew` or `/login?next=%2Fportal%2Fshipments`).

### 0.2 `GET /login?next=…`
- Query `next`: from the 302 Location of 0.1 (server-generated from the requested path).
- Response 200 HTML; `Set-Cookie: fp_pre=<32 hex random>; Path=/; HttpOnly; SameSite=Lax` (pre-auth session,
  created only if the browser has no valid `fp_pre`).
- HTML form contains hidden `_csrf` = `HMAC-SHA256(APP_SECRET, "login:" + fp_pre)` hex (64 hex) and hidden
  `next` = the `next` query param echoed.

### 0.3 `POST /login` (application/x-www-form-urlencoded) — field order `_csrf, next, username, password`
- Cookie `fp_pre`: from Set-Cookie of 0.2.
- `_csrf`: from the DOM hidden input of the 0.2 HTML (value bound to fp_pre; must match HMAC).
- `next`: from DOM hidden input (= original path, e.g. `/portal/quotes/new`).
- `username`: grid `username` (typed). Server lower-cases + trims before lookup.
- `password`: grid `password` (secret; typed).
- Server validates: fp_pre exists in server pre-session table AND `_csrf` matches HMAC (else 403 HTML "Your
  sign-in form expired"); password via scrypt (else 401 re-render with "Incorrect username or password.").
- Success response **302**, `Set-Cookie: fp_sess=<48 hex random>; Path=/; HttpOnly; SameSite=Lax` and
  `fp_pre=; Max-Age=0` (cleared; pre-session deleted server side, so the login token is single-use).
  - Single-account users (`acme.ops`→ACM, `northwind.ship`→NWT): Location = `next` (sanitised: must start with
    `/portal`, otherwise `/portal/shipments`). Account is bound to the session immediately.
  - Multi-account user `broker.lee` (GLX, INI): Location = `/select-account?next=<urlencoded next>`.
- Session gets a per-session CSRF token: 24 random bytes base64url (32 chars), stored server-side, rendered
  into `<meta name="csrf-token">` and into hidden `_csrf` fields on later portal pages.
- Session idle TTL 30 min.

### 0.4 (only rows with non-empty grid `accountCode`: r07, r08 = GLX; r09, r10 = INI)
`GET /select-account?next=%2Fportal%2F…` — cookie fp_sess. HTML: one form with hidden `_csrf` (session CSRF),
hidden `next`, and one `<button name="accountId" value="acct_<12 hex>">` per account; button text
`"<Account name> (<CODE>)"` e.g. `Globex Corporation (GLX)`, `Initech Components (INI)`.

`POST /session/account` (form) — fields `_csrf, next, accountId`
- `_csrf`: DOM hidden (session CSRF token, from the select-account HTML).
- `next`: DOM hidden (echo).
- `accountId`: value of the clicked button — chosen by grid `accountCode` (test clicks the button whose text
  contains `(<accountCode>)`); the actual value is the opaque `acct_…` id from the HTML (random per server start).
- Validates CSRF and that the account belongs to the user. **303** → `next`.

### 0.5 Landing page `GET /portal/quotes/new` or `GET /portal/shipments` with cookie `fp_sess`. 200 HTML.

Login has no outcomes.

---------------------------------------------------------------------------------------------------
## Common BFF request conventions (every `/bff/v2/*` call made by `common.js` `fp.api`)

| Field | Origin |
|---|---|
| Cookie `fp_sess` | Set-Cookie from POST /login. Required (401 JSON otherwise). |
| `X-Device-Id` | **Client storage**: `localStorage["fp.deviceId"]`; created on first portal page load by `crypto.randomUUID()` if absent (new browser context per test ⇒ new uuid per test). **Validated**: must be present and UUID-shaped (400 `device_id_required`), value otherwise not checked. |
| `X-Request-Id` | Client-generated per request: `crypto.getRandomValues(8 bytes)` → 16 lowercase hex. Not validated. |
| `Accept: application/json` | Constant. |
| `X-CSRF-Token` | Only on non-GET. **From the DOM**: `<meta name="csrf-token" content>` of the current page = session CSRF token (created at login). Validated (403 `csrf`). |
| `Origin` | Browser-set on POST; if present must equal `http://<Host>` (403 `bad_origin`). |
| `Content-Type: application/json` | Constant when there is a body. |

GET BFF calls do NOT carry/require X-CSRF-Token.

---------------------------------------------------------------------------------------------------
## Flow A — Quote → hold → book (→ pay) → confirmation

### A1. `GET /bff/v2/locations?q=<q>&kind=<kind>&limit=8` (origin lookup), step `request rates`
Preceded by the test selecting grid `mode` in "Transport mode" (no request) — mode must be chosen first.
- Fired by the origin combobox `input` event, debounced 250 ms; `cap.fill` produces exactly one request.
- `q` = grid `originQuery`, `.trim()`, URL-encoded (e.g. `new y` → `new%20y`).
- `kind` = **transformation of grid `mode`**: `FCL`→`sea`, `LCL`→`sea`, `AIR`→`air`.
- `limit` = constant `8`.
- Response `{items:[{id:"loc_<10 hex>", locode, name, country, kind}]}`. Server match: `name` lower contains q,
  OR locode lower startsWith q, OR alias string contains q; filtered by kind. Location ids are random per server
  start but stable during a run.
- The test then clicks the option whose text is `"<name> (<locode>)"` with locode = grid `originLocode`
  (`cap.choose('originLocode')`). **Selection rule**: the response item whose `locode` == grid `originLocode`
  (within the requested kind; e.g. r05 HKHKG/air → "Hong Kong Intl Airport", r09 dest HKHKG/air the same).
  Its `id` is kept in JS memory (not storage) and used in A3.

### A2. `GET /bff/v2/locations?q=<destQuery>&kind=<kind>&limit=8` — same as A1 for destination
(grid `destQuery`, selected item by grid `destLocode`).

Then (no requests): FCL rows: select grid `containerType`, fill grid `containerCount`. LCL/AIR rows: fill
grid `weightKg`, `volumeCbm`. If grid `hazmat == "yes"` (r02, r05, r10): click the hazmat checkbox
(`cap.choose('hazmat')`) and fill grid `unNumber`. Select grid `incoterm`. Click "Get rates".

### A3. `POST /bff/v2/quote-requests` (JSON) — 202
Headers: common BFF headers (incl. X-CSRF-Token) plus
- `Idempotency-Key`: client-generated `crypto.randomUUID()` per click. Validated: required, UUID-shaped (400).
  Same key + byte-identical body ⇒ cached 202 replayed (`Idempotent-Replayed: true`); same key + different body ⇒ 422.
Body (key order as sent):
```
{ "mode": <grid mode>,
  "originLocationId": <A1 response items[].id where locode == grid originLocode>,
  "destinationLocationId": <A2 response items[].id where locode == grid destLocode>,
  "incoterm": <grid incoterm>,
  "cargoReadyDate": <computed, see below>,
  // FCL only:
  "equipment": [ { "type": <grid containerType>, "quantity": parseInt(grid containerCount) (number) } ],
  // LCL/AIR only:
  "cargo": { "grossWeightKg": Number(grid weightKg), "volumeCbm": Number(grid volumeCbm),
             // LCL:  "revenueTons": round3(max(weightKg/1000, volumeCbm))
             // AIR:  "chargeableWeightKg": ceil(max(weightKg, volumeCbm*167) * 2) / 2 },
  "dangerousGoods": { "unNumber": <normalised grid unNumber> } | null   // null when grid hazmat != yes
}
```
- `cargoReadyDate`: **client-computed from the browser clock**: local today + 2 days, then while Saturday/Sunday
  add 1 day; formatted `YYYY-MM-DD` (local). (Run date 2026-11-24 ⇒ `2026-11-26`.) It is placed in a readonly
  date input on page load and read from there.
- `unNumber` normalisation: `trim().toUpperCase()`, whitespace removed, and if it is exactly 4 digits prefix
  `"UN"`. Grid r02 `1263`→`UN1263`; r05 `UN3481`→`UN3481`; r10 `1993`→`UN1993`.
- `round3(x)` = `Math.round(x*1000)/1000`. Per-row computed values: r02 revenueTons 6.2; r03 chargeable 518;
  r05 chargeable 234; r06 revenueTons 9.5; r08 revenueTons 2.4; r09 chargeable 260; r12 revenueTons 4.
- Weight/volume parse: `value.replace(',', '.')` then `Number`.
- Server validation (422 `validation_failed` with details): mode ∈ {FCL,LCL,AIR}; both location ids exist,
  differ, and their kind matches mode (sea for FCL/LCL, air for AIR); incoterm ∈ {EXW,FCA,FOB,CIF,DAP,DDP};
  cargoReadyDate matches `YYYY-MM-DD` and `todayUTC-1 ≤ d ≤ todayUTC+90`; FCL: equipment[0].type ∈
  {20GP,40GP,40HC,40RF}, integer quantity 1–20; LCL/AIR: weight>0, volume>0; **LCL revenueTons and AIR
  chargeableWeightKg are recomputed server-side and must be exactly equal** (else 422); LCL weight ≤ 15000;
  dangerousGoods (if non-null) unNumber `^UN\d{4}$`.
- Response 202 `{quoteRequestId:"qr_<16 hex>", status:"PRICING", pollIntervalMs:500, links:{self:"/bff/v2/quote-requests/<id>"}}`,
  header `Location` = same self link.

### A4. `GET /bff/v2/quote-requests/<quoteRequestId>` — polling (async pricing)
- Path id: A3 response `quoteRequestId`.
- Client waits `pollIntervalMs` (from A3 response, 500 ms) before each GET; repeats while `status == "PRICING"`
  (max 40). Server prices asynchronously 900–1500 ms (random) after A3 ⇒ typically 2–3 GETs; only the last
  returns `PRICED`. PRICING responses: `{quoteRequestId,status:"PRICING"}` + `Retry-After: 1`.
- PRICED response: `{quoteRequestId, status:"PRICED", offers:[{offerId:"ofr_<16 hex>", service, serviceLabel,
  carrier, transitDays, currency:"USD", totalMinor, breakdown:[{code,label,amountMinor}], validUntil}]}`.
  Services: LCL ⇒ [ECONOMY, STANDARD]; FCL/AIR ⇒ [ECONOMY, STANDARD, EXPRESS].
- **Pricing formula** (server; all amounts cents; `c(usd)=Math.round(usd*100)`; `dist` = haversine great-circle km
  between the two locations' lat/lon with R=6371; mult ECONOMY 0.85, STANDARD 1, EXPRESS 1.35):
  - FCL: `OCF = c((450 + 0.11*dist) * EQ[type] * quantity * mult)` with EQ 20GP 1, 40GP 1.6, 40HC 1.75, 40RF 2.6;
    `BAF = round(OCF*0.12)`; hazmat `DGS = c(275*quantity)`.
  - LCL: `OCF = c(max(1,revenueTons) * (35 + 0.012*dist) * mult)`; `BAF = round(OCF*0.12)`; hazmat `DGS = c(275)`.
  - AIR: `AFR = c(max(150, chargeableWeightKg * (2.1 + dist/10000*1.5) * mult))`; `FSC = round(AFR*0.12)`;
    hazmat `DGS = c(180)`.
  - Incoterm: EXW adds PUP c(180) + ECL c(95); FCA adds ECL c(95); DAP adds DLV c(220); DDP adds DLV c(220) + DTH c(140); FOB/CIF nothing.
  - Always DOC c(45). `totalMinor` = sum of lines.
  - Carrier: sea FCL ECONOMY "Pacific Meridian Shipping", STANDARD "Nordline Container Lines", EXPRESS "Nordline Priority";
    LCL ECONOMY "Atlas Consolidators", STANDARD "Atlas Consolidators Direct"; AIR ECONOMY "Orion Air Cargo (Deferred)",
    STANDARD "Orion Air Cargo", EXPRESS "Skybridge Express".
  - transitDays: FCL round(dist/711)+4, LCL round(dist/711)+9, AIR 3 (+1 if dist>8000); ECONOMY +6 (sea) / +2 (air);
    EXPRESS max(1, d−3 sea / d−2 air).
  - validUntil = now + 72h. Offers stored server-side bound to account + quoteRequestId.
- Location coordinates (lat, lon): NLRTM 51.95,4.14; DEHAM(sea) 53.54,9.98; CNSHA 31.23,121.47; SGSIN 1.26,103.84;
  USLAX 33.74,−118.27; USNYC 40.68,−74.04; GBFXT 51.96,1.35; BEANR 51.26,4.40; INNSA 18.95,72.95; BRSSZ −23.96,−46.30;
  AEJEA 25.01,55.06; HKHKG(sea) 22.30,114.17; DEFRA(air) 50.03,8.57; USORD(air) 41.98,−87.90; HKHKG(air) 22.31,113.92;
  CNPVG(air) 31.14,121.81; DEHAM(air) 53.63,9.99; USJFK(air) 40.64,−73.78.

Outcomes (step `select offer`):
- `offerTotal` = `Intl en-US USD` format (`$1,234.56`) of `totalMinor/100` of the offer whose `service` == grid
  `service` (DOM: `article.offer[data-service=<service>] .offer-total`). Deterministic per row (e.g. r01 $5,665.23,
  r02 $1,236.05, r03 $2,728.71, r04 $2,291.48, r05 $1,548.80, r06 $1,577.68, r07 $13,314.68, r08 $314.58,
  r09 $1,478.49, r10 $1,694.13, r11 $15,091.17, r12 $944.24).
- `offerCarrier` = that offer's `carrier`.

### A5. `POST /bff/v2/offers/<offerId>/hold` (JSON) — 201
- Triggered by clicking "Select <serviceLabel>" on the card for grid `service` (`cap.choose('service')`).
- Path `offerId`: A4 final response `offers[]` element with `service == grid service` → `.offerId`.
- Body `{"quoteRequestId": <A3 quoteRequestId>}`. Server validates offer exists, belongs to account, and its
  quoteRequestId equals body value (404 otherwise); offer not expired (409).
- Headers: common BFF incl. X-CSRF-Token (no Idempotency-Key).
- Response `{holdId:"hld_<16 hex>", expiresAt (now+20 min), bookingUrl:"/portal/bookings/new?hold=<holdId>"}`.
- Client writes `sessionStorage["fp.lastQuote"] = JSON {quoteRequestId, offerId, service, holdId}` (informational;
  never read back / not sent), then `location.assign(bookingUrl)`.

### A6. `GET /portal/bookings/new?hold=<holdId>` — 200 HTML
- `hold`: A5 response `bookingUrl` (= holdId). Validates hold belongs to account, not expired, not consumed (404/410).
- **Server creates a single-use `submissionId`** (`sub_<20 hex>`) bound to (session sid, holdId) on every render.
- HTML provides: `<meta name="csrf-token">`; form `#booking-form` with `data-freight-minor` (= offer totalMinor),
  `data-hold-id`, `data-terms` (CREDIT|PREPAID); hidden `_csrf`, `submissionId`, `holdId`.
- Prepaid accounts (NWT: r04,r05,r06,r12; INI: r09,r10) additionally render an iframe:
  `src = http://127.0.0.1:4712/elements/v1/card?pk=pk_test_fp51Hx7QmN2vKd8RtY&parent=<urlencoded "http://"+Host>&locale=en`
  → A6a `GET 127.0.0.1:4712/elements/v1/card?...` (validates pk; CSP frame-ancestors = parent) and
  A6b `GET 127.0.0.1:4712/elements/v1/card.js`. The pk comes from the booking-page HTML (constant).
  On load, iframe stores `sessionStorage["__pg_muid"]` (`crypto.randomUUID()`, in the 4712 origin) if absent,
  generates `sid = crypto.randomUUID()` in memory, and posts `{type:"paygate:ready"}` to parent.
- `booking.js` sets hidden `clientTz` = `Intl.DateTimeFormat().resolvedOptions().timeZone` (browser).

Test then (step `booking details`) fills grid `poNumber`, `consigneeName`, `goodsDescription`. If grid
`insurance == "yes"` (r02, r04, r08, r09, r11): clicks "Add all-risk cargo insurance" (`cap.choose('insurance')`)
and fills grid `cargoValue` → A7. Ticks "accept terms" checkbox (constant, not grid).

### A7. `GET /bff/v2/insurance/quote?holdId=<holdId>&insuredValue=<v>` (only insurance rows)
- Fired by `input` on cargo value, debounced 350 ms (one request per fill).
- `holdId`: from DOM `#booking-form[data-hold-id]` (= A5 holdId).
- `insuredValue`: grid `cargoValue` with all commas and whitespace removed (`"42,000"`→`42000`,
  `"12,750.50"`→`12750.50`, `"250,000"`→`250000`, `18500`, `9500`), URL-encoded.
- Server: `insuredValueMinor = round(Number(v)*100)`; must be >0 and ≤ 50,000,000 cents;
  `premiumMinor = max(4500, round(insuredValueMinor * 0.0035))`. Creates `insq_<16 hex>` bound to hold (15 min).
- Response `{insuranceQuoteId, insuredValueMinor, premiumMinor, currency:"USD", rate:0.0035, minimumPremiumMinor:4500}`.
- JS copies `insuranceQuoteId` into hidden `insuranceQuoteId` input; total = freight + premium.

Outcomes (step `booking details`):
- `insurancePremium` (insurance rows) = USD format of `premiumMinor` (r02 $147.00, r04 $64.75, r08 $45.00 (minimum),
  r09 $45.00 (minimum), r11 $875.00).
- `grandTotal` = USD format of `offer.totalMinor + premiumMinor` (premium 0 if not insured), computed client-side
  from `data-freight-minor` + A7 response.

### A8 (prepaid rows only). `POST 127.0.0.1:4712/v1/tokens` (x-www-form-urlencoded) — from inside the iframe
Triggered when the test clicks "Pay and book": parent JS intercepts submit, sends
`postMessage({type:"paygate:tokenize", requestId:"req_"+Math.random().toString(36).slice(2,10)})` to the iframe
(target origin = iframe src origin); iframe only accepts messages whose `ev.origin` == its `parent` param.
Card fields are typed inside the iframe: grid `cardNumber`, `cardExpiry`, `cardCvc` (all via cap.fill; number & cvc secret).
- Header `Authorization: Bearer pk_test_fp51Hx7QmN2vKd8RtY` (constant pk from iframe URL / config). Validated (401).
- No cookies (different host).
- Body fields (order): 
  - `card[number]` = grid cardNumber with spaces/dashes removed (`"4111 1111 1111 1111"`→`4111111111111111`).
  - `card[exp_month]` = `String(parseInt(MM,10))` from grid cardExpiry `MM/YY` (e.g. `08/28`→`8`, `12/29`→`12`).
  - `card[exp_year]` = `"20"+YY` (`2029`).
  - `card[cvc]` = grid cardCvc trimmed.
  - `muid` = iframe-origin `sessionStorage["__pg_muid"]` (randomUUID; required non-empty, else 400).
  - `sid` = per-iframe-load randomUUID (not validated).
  - `payment_user_agent` = constant `paygate.js/1.4.2; card-element`.
  - `time_on_page` = `Math.round(performance.now())` in the iframe (ms; not validated).
- Server validation: Luhn + 13–19 digits (else 402 `{error:{type:"card_error",code:"incorrect_number",
  message:"Your card number is incorrect."}}`), expiry month 1–12 and not in the past, cvc 3–4 digits.
- Success 200 `{id:"tok_<24 hex>", object:"token", created, livemode:false, card:{brand,last4,exp_month,exp_year}}`.
  Token is stored server-side (unused).
- Iframe posts back `{type:"paygate:token", requestId, token:{id, card}}` or `{type:"paygate:error", requestId, error}`.
- **Branch r12** (`4242424242424241`, Luhn fails): 402; parent shows error in `#payment-error`; **no booking POST is made**.
  Outcome `paymentError` = `error.message` from the 402 body = "Your card number is incorrect."

### A9. `POST /portal/bookings` (classic form submit, x-www-form-urlencoded)
Credit rows click "Confirm booking"; prepaid rows: JS sets hidden fields then `form.submit()` after A8 success.
Fields (DOM order):
- `_csrf`: DOM hidden = session CSRF token. Validated (403).
- `submissionId`: DOM hidden from A6 HTML. Validated: exists, same session sid, same holdId, not used (400/409);
  marked used. (Resubmitting a used one that produced a booking ⇒ 303 to that booking.)
- `holdId`: DOM hidden (= A5 holdId). Validated: account, not consumed, not expired (410).
- `poNumber`: grid `poNumber` (server trims + upper-cases; must match `^[A-Z0-9][A-Z0-9\-/]{2,29}$`).
- `consigneeName`: grid `consigneeName` (required non-empty).
- `goodsDescription`: grid `goodsDescription` (required non-empty).
- `insurance=on`: present only if checkbox checked (grid insurance == yes).
- `cargoValue`: always present; raw typed grid `cargoValue` (with commas) for insurance rows, `""` otherwise.
- `insuranceQuoteId`: from A7 response (`""` if not insured). Validated when insurance=on: exists, bound to this
  hold, not expired, and `round(Number(cargoValue without commas/whitespace)*100) == insuredValueMinor` of that quote.
- `paymentToken` (prepaid only): A8 response `id`. Must match `^tok_[0-9a-f]{24}$`.
- `cardLast4` (prepaid only): A8 response `card.last4` (informational, not used by server).
- `clientTz`: browser timezone (not validated, stored).
- `acceptTerms=on`: constant (checkbox ticked by the test). Required.
- Cookie fp_sess.
Server logic:
- total = offer.totalMinor + premiumMinor.
- bookingRef generated: `FBK-<YYMMDD of server UTC date>-<5 random Crockford-base32 chars>`.
- Prepaid: **server-to-server** `POST http://127.0.0.1:4712/v1/charges` (NOT visible in browser trace):
  `Authorization: Bearer <PAY_SK random per start>`, `Idempotency-Key: <submissionId>`, form
  `amount=<total cents>&currency=usd&source=<paymentToken>&description=FreightPoint booking <ref>&metadata[account]=<code>`.
  Token must exist and be unused (single use). Card `4000000000000002` ⇒ 402 `card_declined` "Your card was declined.".
- **Branch r06 (declined)**: A9 responds **402 HTML** (booking form re-rendered with a NEW submissionId, entered values
  kept, error banner). No redirect. Outcome `bookingError` = `"Payment failed: " + charge error.message` =
  "Payment failed: Your card was declined.". Flow ends.
- Other validation failures re-render the form with 422.
- Success: hold marked consumed, booking stored with status `SUBMITTED`, version 1; **303** `Location: /portal/bookings/<ref>`.
- Async (1400 ms after A9): status becomes
  1. `ON_HOLD` if mode AIR and dangerousGoods present (r05), reason "Dangerous goods acceptance pending airline review";
  2. else `PENDING_CREDIT_REVIEW` if account terms CREDIT and total > per-booking credit limit (ACM 5,000,000 cents;
     GLX 800,000 cents) (r07, $13,314.68 > $8,000);
  3. else `CONFIRMED`, carrierBookingNo = first 3 chars of carrier name upper-cased + 8 random digits (e.g. `NOR77443885`).
  version → 2.

### A10. `GET /portal/bookings/<ref>` — 200 HTML (redirect target; ref from 303 Location)
Server-rendered: `booking-ref`, initial status label (normally "Submitted"), `carrier-ref` ("Awaiting carrier"),
`booking-po` (upper-cased poNumber), `booking-total`.

### A11. `GET /bff/v2/bookings/<ref>` — polling with conditional GET
- Path `ref`: from page DOM `#booking[data-booking-ref]` (= A9 Location).
- First call immediately on page load without `If-None-Match`; thereafter every 600 ms (first 10 iterations,
  then 2000 ms) with `If-None-Match: <ETag from the last 200 response>`; ETag = `W/"<ref>-v<version>"`.
- Response 304 while version unchanged; 200 `{bookingRef,status,statusLabel,statusReason,carrierBookingNo,totalMinor,
  terminal}` when changed. Stops when `terminal` (status != SUBMITTED). Typical: 200 (v1), 1–2× 304, 200 (v2).
- Number of 304s is timing-dependent.

Outcomes (step `booking confirmation`, rows not r06/r12):
- `bookingRef` = A9 redirect ref (regex `^FBK-\d{6}-[0-9A-Z]{5}$`), random.
- `bookingStatus` = `statusLabel` of the terminal A11 response: "Confirmed" | "On hold" (r05) | "Pending credit review" (r07).
- `bookingTotal` = USD format of `totalMinor` (= grandTotal).
- `bookingPo` = grid poNumber upper-cased (server).
- `carrierRef` (CONFIRMED rows only) = A11 `carrierBookingNo` (random digits).

### Branch summary Flow A
| Condition | Effect |
|---|---|
| grid accountCode non-empty (r07–r10) | 0.4 select-account GET + POST |
| mode FCL vs LCL/AIR | `kind` param; `equipment` vs `cargo` body; LCL→2 offers |
| hazmat yes | `dangerousGoods` object; DGS surcharge; AIR+hazmat → ON_HOLD |
| insurance yes | A7 request; insurance/cargoValue/insuranceQuoteId fields |
| account PREPAID (NWT, INI) | iframe loads A6a/A6b, A8 token call, paymentToken/cardLast4 fields, server charge |
| card Luhn invalid (r12) | A8 402, no A9–A11 |
| card 4000000000000002 (r06) | A9 → 402 HTML re-render, no A10/A11 |
| CREDIT & total > limit (r07) | PENDING_CREDIT_REVIEW |

---------------------------------------------------------------------------------------------------
## Flow B — Find shipment → tracking → document upload (presigned) → async scan

Login as §0 with landing `/portal/shipments`.

### B1. `GET /portal/shipments?q=<shipmentRef>&status=` (classic GET form "Search")
- `q`: grid `shipmentRef` (typed). Server trims + upper-cases, substring match against refs of the session account.
- `status`: empty constant (status filter select left at "All statuses"; browser includes it).
- HTML table: link text = ref, `href="/portal/shipments/shp_<12 hex>"` (opaque id random per server start).

### B2. `GET /portal/shipments/<shipmentId>` — 200 HTML
- `shipmentId`: **from the DOM** — href of the result link whose text == grid shipmentRef.
- Server checks shipment belongs to the account (404 otherwise).
- HTML: `data-shipment-id`, `shipment-status` (server-rendered label), meta csrf-token, document list.

### B3. `GET /bff/v2/shipments/<shipmentId>/milestones`
- Path id: DOM `#shipment[data-shipment-id]`. Common BFF headers (GET).
- Response `{shipmentId, ref, status, milestones:[{code,label,locode,at,locationName}]}` (seeded fixed data;
  `locationName` = name of the FIRST location entry with that locode, i.e. sea port for HKHKG/DEHAM).
Outcomes (step `review tracking`):
- `shipmentStatus` = server-rendered status label of the seeded shipment (B2 HTML): Booked / In transit / At customs / Delivered.
- `lastMilestone` = `<last milestone label> — <locationName>` from B3 (client-rendered).

Seed (ref, account, status, hazmat): SHP-ACM-24017 ACM IN_TRANSIT no; SHP-ACM-24022 ACM DELIVERED no;
SHP-ACM-24031 ACM BOOKED **yes**; SHP-NWT-11008 NWT IN_TRANSIT no; SHP-NWT-11012 NWT AT_CUSTOMS no;
SHP-GLX-30551 GLX IN_TRANSIT no; SHP-GLX-30560 GLX DELIVERED no; SHP-INI-77002 INI BOOKED **yes**.

Test (step `upload document`): select grid `docType` (CI|PL|DGD|POD) in "Document type"; attach a test-generated
file named grid `docFileName` (cap.note `file`), click "Upload".
File bytes (test-generated, deterministic per row):
- `.pdf` names, mime `application/pdf`, latin1 text:
  `"%PDF-1.4\n%âãÏÓ\n1 0 obj <</Type /Catalog /Pages 2 0 R>> endobj\n2 0 obj <</Type /Pages /Kids [] /Count 0>> endobj\n% <docType> for <shipmentRef> (<poNumber>)\ntrailer <</Root 1 0 R>>\n%%EOF\n"`
- `.png` (r06 `invoice-scan.png`), mime `image/png`: PNG signature bytes + `"scan <shipmentRef>"`.
**Branch r06**: client-side check (`file.type == application/pdf` or name ends `.pdf`) fails ⇒ **no requests**;
outcome `documentError` = "Only PDF files are accepted." Flow ends.

### B4. `POST /bff/v2/shipments/<shipmentId>/documents` (JSON) — 201
- Headers: common BFF incl. X-CSRF-Token.
- Body (order): `docType` = grid docType; `fileName` = file name (= grid docFileName); `contentType` = constant
  `"application/pdf"`; `sizeBytes` = file byte length; `sha256` = **client-computed** lowercase hex of
  `crypto.subtle.digest('SHA-256', fileBytes)`.
- Server validates docType known (422), contentType == application/pdf (415), 0 < size ≤ 10 MiB, sha256 64-hex.
- fileName sanitised server-side (`[^\w.\-]+`→`_`, max 80).
- Response `{documentId:"doc_<16 hex>", status:"AWAITING_UPLOAD", upload:{method:"PUT", url, headers:{"Content-Type":
  "application/pdf","x-checksum-sha256": base64(raw sha256 bytes)}, expiresAt}}` where
  `url = http://127.0.0.1:4712/store/fp-docs/<acct lower>/<shipmentRef>/<documentId>/<fileName>?X-Expires=<unix s now+300>&X-Signature=<hex>`
  and `X-Signature = HMAC-SHA256(STORE_SECRET, "PUT\n"+objectKey+"\n"+contentType+"\n"+checksumB64+"\n"+expires)`
  (objectKey = path after `/store/fp-docs/`, unencoded).

### B5. `PUT <upload.url>` on 127.0.0.1:4712 (cross-origin, CORS)
- URL (path + X-Expires + X-Signature): verbatim from B4 `upload.url`.
- Headers verbatim from B4 `upload.headers`: `Content-Type: application/pdf`, `x-checksum-sha256: <base64>`.
- Body: the raw file bytes. No cookies, no CSRF.
- Browser performs a CORS preflight `OPTIONS` (204) first — Chromium does not record it as a separate trace entry.
- Storage validates: not expired (403 XML AccessDenied), signature over (key, Content-Type header, checksum header,
  expires) (403 SignatureDoesNotMatch), base64 sha256 of body == checksum header (400 BadDigest).
- Response 200, `ETag: "<md5 hex of body>"` (exposed via CORS), `x-request-id`.

### B6. `POST /bff/v2/shipments/<shipmentId>/documents/<documentId>/finalize` (JSON) — 202
- Path: shipmentId (DOM), documentId (B4 response).
- Body `{"etag": <B5 response header ETag, including the quotes>}`.
- Server validates doc AWAITING_UPLOAD (409 already_finalized), object exists in storage (409 upload_missing —
  **dependency via server state on B5**), etag equals stored (409 etag_mismatch). Sets SCANNING, schedules scan.
- Response `{documentId, status:"SCANNING", links:{self:"/bff/v2/documents/<documentId>"}}`.

### B7. `GET /bff/v2/documents/<documentId>` — polling
- Path: B6 `links.self`. Every 500 ms (first after 500 ms) while status == SCANNING (max 30). Scan completes
  700–1200 ms (random) after B6 ⇒ typically 2–3 GETs.
- Scan rules (in order) on stored object bytes / seeded shipment: first 5 bytes != `%PDF-` ⇒ REJECTED "File is not
  a valid PDF document"; DGD on non-hazmat shipment ⇒ REJECTED "Not applicable: shipment has no dangerous goods";
  POD on shipment whose status != DELIVERED ⇒ REJECTED "Proof of delivery can only be filed after delivery";
  else ACCEPTED (reason null).
- Response `{documentId, docType, fileName, status, reason}`.

Outcomes:
- `documentStatus` = "Accepted"/"Rejected" mapped from final B7 `status`.
  Accepted: r01,r02,r03,r04,r07,r08,r09,r11,r12. Rejected: r05 (DGD on non-DG SHP-NWT-11012), r10 (POD on BOOKED SHP-INI-77002).
- `documentMessage` = final B7 `reason` or "" .
Documents accumulate on seeded shipments across runs (list grows; not asserted).

---------------------------------------------------------------------------------------------------
## Grid column → usage map
username, password (secret) → 0.3. accountCode → 0.4 button choice (→ opaque accountId). mode → kind param + body.mode.
originQuery/destQuery → A1/A2 `q`. originLocode/destLocode → which item id is used in A3. containerType/containerCount →
A3 equipment (FCL). weightKg/volumeCbm → A3 cargo (+ computed revenueTons/chargeableWeightKg). hazmat → presence of
dangerousGoods. unNumber → normalised unNumber. incoterm → A3. service → offer chosen (A5 path). poNumber,
consigneeName, goodsDescription → A9. insurance → A7 + insurance=on. cargoValue → A7 insuredValue (commas stripped)
and A9 cargoValue (raw). cardNumber/cardExpiry/cardCvc (number, cvc secret) → A8 (spaces stripped / MM→int, YY→20YY).
expectBooking → only test assertions/branches. shipmentRef → B1 q and link choice. docType → B4. docFileName → file
name (B4 fileName, B5 object key) and .pdf/.png branch. expectDoc → assertions only.

## Mechanisms included (and why realistic)
- Pre-auth session cookie + HMAC-bound login CSRF token, session rotation at login, `next` redirect param — standard
  server-rendered auth hardening.
- Multi-account (broker) users choosing a customer account via a form whose values are opaque server ids — common in
  logistics portals (forwarders/brokers act for several shippers).
- Synchronizer CSRF token in `<meta>` sent as `X-CSRF-Token` by a BFF client, and in hidden `_csrf` on classic forms.
- Persisted device id in localStorage sent as a header; per-request correlation id — typical telemetry/fraud signals.
- Debounced autocomplete returning opaque location ids (UN/LOCODE shown to user, id used in API) — real rate tools.
- Client-computed defaults and derived values (cargo ready date from clock; chargeable weight / revenue tons) that
  the server recomputes and rejects on mismatch — freight pricing rules (IATA 1:6000 → 167 kg/m³, W/M for LCL).
- Idempotency-Key on the rate request; async rating engine with 202 + polling — carrier rate APIs are slow.
- Offer hold (rate lock) creating a server resource consumed by booking; single-use server-issued submissionId
  (double-submit protection) on the classic booking form.
- Cargo insurance premium quote bound to the hold and re-validated on submit.
- Hosted card fields in a cross-origin iframe with postMessage tokenization, publishable vs secret keys and a
  server-to-server charge with idempotency — PCI-scope reduction as done with Stripe-like providers.
- Booking confirmation arriving asynchronously (carrier EDI) polled with ETag/If-None-Match → 304.
- Search via GET form, detail via opaque id scraped from HTML links.
- Direct-to-storage presigned PUT (signature over key/content-type/checksum/expiry, CORS, ETag) followed by a
  finalize call that depends on storage state, then async virus/content scan with polling — standard S3-style upload.
- Branching business rules: credit limits, DG on air, payment declines, invalid card, document applicability.
