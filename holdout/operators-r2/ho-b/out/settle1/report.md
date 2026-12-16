# trace-to-api settlement report

Heuristic library: `9+23` · runs: 76

**Fields settled: 198/211** · residue items: 31

## Flow `quote and book shipment {row}`

Runs: 38 · rows: r01, r02, r03, r04, r05, r06, r07, r08, r09, r10, r11, r12, r13, r14, r15, r16, r17, r18, r19

| # | Step | Status codes | Condition | Poll | Fields settled |
|---|---|---|---|---|---|
| 1 | `GET /portal/quotes/new#0` | 302 | always |  | 3/3 |
| 2 | `GET /login#0` | 200 | always |  | 2/2 |
| 3 | `POST /login#0` | 302 | always |  | 8/8 |
| 4 | `GET /select-account#0` | 200 | ⚠ 5 different conditions fit equally (resp:POST /login#0:header.location == "/select-account?next=%2Fportal%2Fquotes%2Fnew" | resp:POST /login#0:location.path[0] == "select-account" | input.accountCode in ["GLX","INI"] | input.shipmentRef in ["SHP-GLX-30551","SHP-GLX-30560","SHP-INI-77002"] | …) — add grid rows that separate them, or choose one in decisions.json |  | 3/3 |
| 5 | `POST /session/account#0` | 303 | ⚠ 6 different conditions fit equally (resp:GET /select-account#0:status == "200" | resp:POST /login#0:header.location == "/select-account?next=%2Fportal%2Fquotes%2Fnew" | resp:POST /login#0:location.path[0] == "select-account" | input.accountCode in ["GLX","INI"] | …) — add grid rows that separate them, or choose one in decisions.json |  | 7/8 |
| 6 | `GET /portal/quotes/new#1` | 200 | always |  | 4/4 |
| 7 | `GET /bff/v2/locations#0` | 200 | always |  | 8/9 |
| 8 | `GET /bff/v2/locations#1` | 200 | always |  | 8/9 |
| 9 | `POST /bff/v2/quote-requests#0` | 202 | always |  | 20/23 |
|  | ↳ body shape 1 (10 runs) |  | ⚠ no single feature explains when body shape happens |  |  |
|  | ↳ body shape 2 (4 runs) |  | if input.cargoValue in ["3,000","42,000"] |  |  |
|  | ↳ body shape 3 (6 runs) |  | ⚠ no single feature explains when body shape happens |  |  |
|  | ↳ body shape 4 (4 runs) |  | if input.expectBooking == "ON_HOLD" |  |  |
|  | ↳ body shape 5 (10 runs) |  | ⚠ no single feature explains when body shape happens |  |  |
|  | ↳ body shape 6 (4 runs) |  | ⚠ no single feature explains when body shape happens |  |  |
| 10 | `GET /bff/v2/quote-requests/{}#0` | 200 | always | 2–3× until resp:GET /bff/v2/quote-requests/{}#0:body$.status == "PRICED" | 7/7 |
| 11 | `POST /bff/v2/offers/{}/hold#0` | 201 | always |  | 12/12 |
| 12 | `GET /portal/bookings/new#0` | 200 | always |  | 4/5 |
| 13 | `GET /bff/v2/insurance/quote#0` | 200 | ⚠ 2 different conditions fit equally (input.cargoValue in ["12,750.50","18500","250,000","3,000","42,000","7,300.25","9500"] | input.insurance == "yes") — add grid rows that separate them, or choose one in decisions.json |  | 9/9 |
| 14 | `POST /portal/bookings#0` | 303,402 | if input.expectBooking in ["CONFIRMED","DECLINED","ON_HOLD","PENDING_CREDIT_REVIEW"] |  | 16/18 |
|  | ↳ body shape 1 (12 runs) |  | ⚠ no single feature explains when body shape happens |  |  |
|  | ↳ body shape 2 (6 runs) |  | if input.cargoValue in ["12,750.50","250,000","42,000"] |  |  |
|  | ↳ body shape 3 (8 runs) |  | ⚠ 2 different conditions fit equally (input.cardExpiry in ["05/30","09/29","11/27" |  |  |
|  | ↳ body shape 4 (8 runs) |  | if input.cardExpiry in ["01/29","03/30","08/28","10/29"] |  |  |
| 15 | `GET /portal/bookings/{}#0` | 200 | ⚠ 2 different conditions fit equally (resp:POST /portal/bookings#0:status == "303" | input.expectBooking in ["CONFIRMED","ON_HOLD","PENDING_CREDIT_REVIEW"]) — add grid rows that separate them, or choose one in decisions.json |  | 4/4 |
| 16 | `GET /bff/v2/bookings/{}#0` | 200 | ⚠ 3 different conditions fit equally (resp:GET /portal/bookings/{}#0:status == "200" | resp:POST /portal/bookings#0:status == "303" | input.expectBooking in ["CONFIRMED","ON_HOLD","PENDING_CREDIT_REVIEW"]) — add grid rows that separate them, or choose one in decisions.json | 4–4× until resp:GET /bff/v2/bookings/{}#0:body$.terminal == "true" | 7/7 |

### `GET /portal/quotes/new#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"portal"` | constant | core.explain.constant | 38 | 1 |
| `path[1]` | ✓ | `"quotes"` | constant | core.explain.constant | 38 | 1 |
| `path[2]` | ✓ | `"new"` | constant | core.explain.constant | 38 | 1 |

### `GET /login#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"login"` (+1 alt) | constant | core.explain.constant | 38 | 1 |
| `query.next` | ✓ | `"/portal/quotes/new"` (+3 alt) | constant | core.explain.constant | 38 | 1 |

### `POST /login#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"login"` (+3 alt) | constant | core.explain.constant | 38 | 1 |
| `header.content-type` | ✓ | `"application/x-www-form-urlencoded"` | constant | core.explain.constant | 38 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted | constant | core.explain.baseurl | 38 | 1 |
| `cookie.fp_pre` | ✓ | `cookieJar:fp_pre` (+2 alt) | cookie | core.explain.cookiejar | 38 | 38 |
| `form._csrf` | ✓ | `resp:GET /login#0:html.input._csrf` (+1 alt) | correlated | core.explain.correlate | 38 | 38 |
| `form.next` | ✓ | `"/portal/quotes/new"` (+7 alt) | constant | core.explain.constant | 38 | 1 |
| `form.password` | ✓ | `input.password` — secret | input | core.explain.input | 38 | 3 |
| `form.username` | ✓ | `input.username` | input | core.explain.input | 38 | 3 |

### `GET /select-account#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"select-account"` (+2 alt) | constant | core.explain.constant | 10 | 1 |
| `query.next` | ✓ | `"/portal/quotes/new"` (+9 alt) | constant | core.explain.constant | 10 | 1 |
| `cookie.fp_sess` | ✓ | `cookieJar:fp_sess` | cookie | core.explain.cookiejar | 10 | 10 |

### `POST /session/account#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"session"` (+2 alt) | constant | core.explain.constant | 10 | 1 |
| `path[1]` | ✓ | `"account"` (+5 alt) | constant | core.explain.constant | 10 | 1 |
| `header.content-type` | ✓ | `"application/x-www-form-urlencoded"` (+1 alt) | constant | core.explain.constant | 10 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+1 alt) | constant | core.explain.baseurl | 10 | 1 |
| `cookie.fp_sess` | ✓ | `cookieJar:fp_sess` (+1 alt) | cookie | core.explain.cookiejar | 10 | 10 |
| `form._csrf` | ✓ | `resp:GET /select-account#0:html.input._csrf` (+1 alt) | correlated | core.explain.correlate | 10 | 10 |
| `form.accountId` | ⚠ no heuristic explains it (unexplained) |  |  |  | 10 | 2 |
| `form.next` | ✓ | `"/portal/quotes/new"` (+13 alt) | constant | core.explain.constant | 10 | 1 |

### `GET /portal/quotes/new#1`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"portal"` (+8 alt) | constant | core.explain.constant | 38 | 1 |
| `path[1]` | ✓ | `"quotes"` (+7 alt) | constant | core.explain.constant | 38 | 1 |
| `path[2]` | ✓ | `"new"` (+1 alt) | constant | core.explain.constant | 38 | 1 |
| `cookie.fp_sess` | ✓ | `cookieJar:fp_sess` | cookie | core.explain.cookiejar | 38 | 38 |

### `GET /bff/v2/locations#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"bff"` | constant | core.explain.constant | 38 | 1 |
| `path[1]` | ✓ | `"v2"` | constant | core.explain.constant | 38 | 1 |
| `path[2]` | ✓ | `"locations"` | constant | core.explain.constant | 38 | 1 |
| `query.kind` | ⚠ no heuristic explains it (unexplained) |  |  |  | 38 | 2 |
| `query.limit` | ✓ | `"8"` | constant | core.explain.constant | 38 | 1 |
| `query.q` | ✓ | `input.originQuery` | input | core.explain.input | 38 | 11 |
| `header.x-device-id` | ✓ | `gen:uuid` — crypto.randomUUID (tap-verified) (+1 alt) | generated | core.explain.generated | 38 | 38 |
| `header.x-request-id` | ✓ | `gen:hex:8` — crypto.getRandomValues (tap-verified) | generated | core.explain.generated | 38 | 38 |
| `cookie.fp_sess` | ✓ | `cookieJar:fp_sess` (+3 alt) | cookie | core.explain.cookiejar | 38 | 38 |

### `GET /bff/v2/locations#1`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"bff"` (+1 alt) | constant | core.explain.constant | 38 | 1 |
| `path[1]` | ✓ | `"v2"` (+1 alt) | constant | core.explain.constant | 38 | 1 |
| `path[2]` | ✓ | `"locations"` (+1 alt) | constant | core.explain.constant | 38 | 1 |
| `query.kind` | ⚠ low-entropy value with 2 competing explanations (resp:GET /bff/v2/locations#0:body$.items[0].kind \| req:GET /bff/v2/locations#0:query.kind) — add more varied rows, or choose one in decisions.json |  |  |  | 38 | 2 |
| `query.limit` | ✓ | `"8"` (+1 alt) | constant | core.explain.constant | 38 | 1 |
| `query.q` | ✓ | `input.destQuery` | input | core.explain.input | 38 | 12 |
| `header.x-device-id` | ✓ | `req:GET /bff/v2/locations#0:header.x-device-id` (+2 alt) | correlated | core.explain.correlate | 38 | 38 |
| `header.x-request-id` | ✓ | `gen:hex:8` — crypto.getRandomValues (tap-verified) | generated | core.explain.generated | 38 | 38 |
| `cookie.fp_sess` | ✓ | `cookieJar:fp_sess` (+4 alt) | cookie | core.explain.cookiejar | 38 | 38 |

### `POST /bff/v2/quote-requests#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"bff"` (+2 alt) | constant | core.explain.constant | 38 | 1 |
| `path[1]` | ✓ | `"v2"` (+2 alt) | constant | core.explain.constant | 38 | 1 |
| `path[2]` | ✓ | `"quote-requests"` | constant | core.explain.constant | 38 | 1 |
| `header.content-type` | ✓ | `"application/json"` (+1 alt) | constant | core.explain.constant | 38 | 1 |
| `header.idempotency-key` | ✓ | `gen:uuid` — crypto.randomUUID (tap-verified) | generated | core.explain.generated | 38 | 38 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+1 alt) | constant | core.explain.baseurl | 38 | 1 |
| `header.x-csrf-token` | ✓ | `resp:GET /portal/quotes/new#1:html.input._csrf` (+2 alt) | correlated | core.explain.correlate | 38 | 38 |
| `header.x-device-id` | ✓ | `req:GET /bff/v2/locations#1:header.x-device-id` (+3 alt) | correlated | core.explain.correlate | 38 | 38 |
| `header.x-request-id` | ✓ | `gen:hex:8` — crypto.getRandomValues (tap-verified) | generated | core.explain.generated | 38 | 38 |
| `cookie.fp_sess` | ✓ | `cookieJar:fp_sess` (+5 alt) | cookie | core.explain.cookiejar | 38 | 38 |
| `body$.cargo.chargeableWeightKg` | ⚠ no heuristic explains it (unexplained) |  |  |  | 10 | 5 |
| `body$.cargo.grossWeightKg` | ✓ | `input.weightKg` — optional: present in 24/38 runs | input | core.explain.input | 24 | 12 |
| `body$.cargo.revenueTons` | ⚠ no heuristic explains it (unexplained) |  |  |  | 14 | 6 |
| `body$.cargo.volumeCbm` | ✓ | `input.volumeCbm` — optional: present in 24/38 runs | input | core.explain.input | 24 | 12 |
| `body$.cargoReadyDate` | ✓ | `dateRule(clock:ymd; {"rule":"+2d"})` — review: all runs were recorded on one day — weekday / business-day rules cannot be told apart; rerun on another day | clock | learned.explain.relative-date | 38 | 1 |
| `body$.dangerousGoods` | ✓ | `nullIfEmpty(input.unNumber)` — optional: null when empty optional: present in 26/38 runs | input | learned.explain.value-coercion | 26 | 1 |
| `body$.dangerousGoods.unNumber` | ⚠ no heuristic explains it (unexplained) |  |  |  | 12 | 3 |
| `body$.destinationLocationId` | ✓ | `resp:GET /bff/v2/locations#1:body$.items[0].id` | correlated | core.explain.correlate | 38 | 12 |
| `body$.equipment[0].quantity` | ✓ | `input.containerCount` — optional: present in 14/38 runs | input | core.explain.input | 14 | 4 |
| `body$.equipment[0].type` | ✓ | `input.containerType` — optional: present in 14/38 runs | input | core.explain.input | 14 | 4 |
| `body$.incoterm` | ✓ | `input.incoterm` | input | core.explain.input | 38 | 6 |
| `body$.mode` | ✓ | `input.mode` | input | core.explain.input | 38 | 3 |
| `body$.originLocationId` | ✓ | `resp:GET /bff/v2/locations#0:body$.items[0].id` | correlated | core.explain.correlate | 38 | 12 |

### `GET /bff/v2/quote-requests/{}#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"bff"` (+4 alt) | constant | core.explain.constant | 38 | 1 |
| `path[1]` | ✓ | `"v2"` (+4 alt) | constant | core.explain.constant | 38 | 1 |
| `path[2]` | ✓ | `"quote-requests"` (+4 alt) | constant | core.explain.constant | 38 | 1 |
| `path[3]` | ✓ | `resp:POST /bff/v2/quote-requests#0:body$.quoteRequestId` (+3 alt) | correlated | core.explain.correlate | 38 | 38 |
| `header.x-device-id` | ✓ | `req:POST /bff/v2/quote-requests#0:header.x-device-id` (+4 alt) | correlated | core.explain.correlate | 38 | 38 |
| `header.x-request-id` | ✓ | `gen:hex:8` — crypto.getRandomValues (tap-verified) | generated | core.explain.generated | 38 | 38 |
| `cookie.fp_sess` | ✓ | `cookieJar:fp_sess` (+6 alt) | cookie | core.explain.cookiejar | 38 | 38 |

### `POST /bff/v2/offers/{}/hold#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"bff"` (+5 alt) | constant | core.explain.constant | 38 | 1 |
| `path[1]` | ✓ | `"v2"` (+5 alt) | constant | core.explain.constant | 38 | 1 |
| `path[2]` | ✓ | `"offers"` (+1 alt) | constant | core.explain.constant | 38 | 1 |
| `path[3]` | ✓ | `pickJson(resp:GET /bff/v2/quote-requests/{}#0:json, input.service; {"arr":"$.offers","key":"$.service","field":"$.offerId"})` — record looked up by key (+1 alt) | correlated | learned.explain.keyed-lookup | 38 | 38 |
| `path[4]` | ✓ | `"hold"` | constant | core.explain.constant | 38 | 1 |
| `header.content-type` | ✓ | `"application/json"` (+2 alt) | constant | core.explain.constant | 38 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+2 alt) | constant | core.explain.baseurl | 38 | 1 |
| `header.x-csrf-token` | ✓ | `req:POST /bff/v2/quote-requests#0:header.x-csrf-token` (+3 alt) | correlated | core.explain.correlate | 38 | 38 |
| `header.x-device-id` | ✓ | `req:GET /bff/v2/quote-requests/{}#0:header.x-device-id` (+5 alt) | correlated | core.explain.correlate | 38 | 38 |
| `header.x-request-id` | ✓ | `gen:hex:8` — crypto.getRandomValues (tap-verified) | generated | core.explain.generated | 38 | 38 |
| `cookie.fp_sess` | ✓ | `cookieJar:fp_sess` (+7 alt) | cookie | core.explain.cookiejar | 38 | 38 |
| `body$.quoteRequestId` | ✓ | `resp:GET /bff/v2/quote-requests/{}#0:body$.quoteRequestId` (+5 alt) | correlated | core.explain.correlate | 38 | 38 |

### `GET /portal/bookings/new#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"portal"` (+13 alt) | constant | core.explain.constant | 38 | 1 |
| `path[1]` | ✓ | `"bookings"` | constant | core.explain.constant | 38 | 1 |
| `path[2]` | ✓ | `"new"` (+3 alt) | constant | core.explain.constant | 38 | 1 |
| `query.hold` | ⚠ no heuristic explains it (unexplained) |  |  |  | 38 | 38 |
| `cookie.fp_sess` | ✓ | `cookieJar:fp_sess` (+8 alt) | cookie | core.explain.cookiejar | 38 | 38 |

### `GET /bff/v2/insurance/quote#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"bff"` (+6 alt) | constant | core.explain.constant | 14 | 1 |
| `path[1]` | ✓ | `"v2"` (+6 alt) | constant | core.explain.constant | 14 | 1 |
| `path[2]` | ✓ | `"insurance"` (+1 alt) | constant | core.explain.constant | 14 | 1 |
| `path[3]` | ✓ | `"quote"` | constant | core.explain.constant | 14 | 1 |
| `query.holdId` | ✓ | `resp:GET /portal/bookings/new#0:html.input.holdId` (+3 alt) | correlated | core.explain.correlate | 14 | 14 |
| `query.insuredValue` | ✓ | `numfmt(input.cargoValue; {"dec":2,"group":"","point":"."})` — number re-formatted | transformed | learned.explain.number-format | 14 | 7 |
| `header.x-device-id` | ✓ | `req:POST /bff/v2/offers/{}/hold#0:header.x-device-id` (+6 alt) | correlated | core.explain.correlate | 14 | 14 |
| `header.x-request-id` | ✓ | `gen:hex:8` — crypto.getRandomValues (tap-verified) | generated | core.explain.generated | 14 | 14 |
| `cookie.fp_sess` | ✓ | `cookieJar:fp_sess` (+10 alt) | cookie | core.explain.cookiejar | 14 | 14 |

### `POST /portal/bookings#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"portal"` (+19 alt) | constant | core.explain.constant | 34 | 1 |
| `path[1]` | ✓ | `"bookings"` (+3 alt) | constant | core.explain.constant | 34 | 1 |
| `header.content-type` | ✓ | `"application/x-www-form-urlencoded"` (+1 alt) | constant | core.explain.constant | 34 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+3 alt) | constant | core.explain.baseurl | 34 | 1 |
| `cookie.fp_sess` | ✓ | `cookieJar:fp_sess` (+10 alt) | cookie | core.explain.cookiejar | 34 | 34 |
| `form._csrf` | ✓ | `resp:GET /portal/bookings/new#0:html.input._csrf` (+8 alt) | correlated | core.explain.correlate | 34 | 34 |
| `form.acceptTerms` | ✓ | `"on"` | constant | core.explain.constant | 34 | 1 |
| `form.cardLast4` | ⚠ depends on non-replayed request POST http://127.0.0.1:4712/v1/tokens#0 | `resp:POST http://127.0.0.1:4712/v1/tokens#0:body$.card.last4` | correlated | core.explain.correlate | 16 | 3 |
| `form.cargoValue` | ✓ | `input.cargoValue` | input | core.explain.input | 34 | 8 |
| `form.clientTz` | ✓ | `"America/New_York"` | constant | core.explain.constant | 34 | 1 |
| `form.consigneeName` | ✓ | `input.consigneeName` | input | core.explain.input | 34 | 17 |
| `form.goodsDescription` | ✓ | `input.goodsDescription` | input | core.explain.input | 34 | 15 |
| `form.holdId` | ✓ | `resp:GET /portal/bookings/new#0:html.input.holdId` (+3 alt) | correlated | core.explain.correlate | 34 | 34 |
| `form.insurance` | ✓ | `"on"` — optional: present in 14/34 runs | constant | core.explain.constant | 14 | 1 |
| `form.insuranceQuoteId` | ✓ | `first(resp:GET /bff/v2/insurance/quote#0:body$.insuranceQuoteId \| input.cargoValue)` — source depends on the path taken | correlated | core.explain.correlate | 34 | 15 |
| `form.paymentToken` | ⚠ depends on non-replayed request POST http://127.0.0.1:4712/v1/tokens#0 | `resp:POST http://127.0.0.1:4712/v1/tokens#0:body$.id` | correlated | core.explain.correlate | 16 | 16 |
| `form.poNumber` | ✓ | `input.poNumber` | input | core.explain.input | 34 | 17 |
| `form.submissionId` | ✓ | `resp:GET /portal/bookings/new#0:html.input.submissionId` (+1 alt) | correlated | core.explain.correlate | 34 | 34 |

### `GET /portal/bookings/{}#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"portal"` (+22 alt) | constant | core.explain.constant | 26 | 1 |
| `path[1]` | ✓ | `"bookings"` (+6 alt) | constant | core.explain.constant | 26 | 1 |
| `path[2]` | ✓ | `resp:POST /portal/bookings#0:location.path[2]` (+1 alt) | correlated | core.explain.correlate | 26 | 26 |
| `cookie.fp_sess` | ✓ | `cookieJar:fp_sess` (+11 alt) | cookie | core.explain.cookiejar | 26 | 26 |

### `GET /bff/v2/bookings/{}#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"bff"` (+6 alt) | constant | core.explain.constant | 26 | 1 |
| `path[1]` | ✓ | `"v2"` (+6 alt) | constant | core.explain.constant | 26 | 1 |
| `path[2]` | ✓ | `"bookings"` (+7 alt) | constant | core.explain.constant | 26 | 1 |
| `path[3]` | ✓ | `resp:GET /portal/bookings/{}#0:html.data.booking-ref` (+4 alt) | correlated | core.explain.correlate | 26 | 26 |
| `header.x-device-id` | ✓ | `req:POST /bff/v2/offers/{}/hold#0:header.x-device-id` (+6 alt) | correlated | core.explain.correlate | 26 | 26 |
| `header.x-request-id` | ✓ | `gen:hex:8` — crypto.getRandomValues (tap-verified) | generated | core.explain.generated | 26 | 26 |
| `cookie.fp_sess` | ✓ | `cookieJar:fp_sess` (+13 alt) | cookie | core.explain.cookiejar | 26 | 26 |

### Outcomes (UI assertions → API assertions)

| Outcome | Status | Source |
|---|---|---|
| bookingError | settled | `"Payment failed: Your " + resp:POST /portal/bookings#0:html.link.path[2]#1 + " was declined."` |
| bookingPo | settled | `between(resp:GET /portal/bookings/{}#0:raw; {"before":"booking-po\">","after":"<"})` |
| bookingRef | settled | `resp:GET /bff/v2/bookings/{}#0:body$.bookingRef` |
| bookingStatus | settled | `resp:GET /bff/v2/bookings/{}#0:body$.statusLabel` |
| bookingTotal | settled | `between(resp:GET /portal/bookings/{}#0:raw; {"before":"king-total\">","after":"<"})` |
| carrierRef | settled | `resp:GET /bff/v2/bookings/{}#0:body$.carrierBookingNo` |
| grandTotal | flagged | no heuristic explains it (unexplained) · the app keeps client-side state (storage writes captured): this result may be computed in the browser only |
| insurancePremium | flagged | no heuristic explains it (unexplained) · the app keeps client-side state (storage writes captured): this result may be computed in the browser only |
| offerCarrier | settled | `pickJson(resp:GET /bff/v2/quote-requests/{}#0:json, input.service; {"arr":"$.offers","key":"$.service","field":"$.carrier"})` |
| offerTotal | flagged | no heuristic explains it (unexplained) · the app keeps client-side state (storage writes captured): this result may be computed in the browser only |
| paymentError | settled | `"Your " + resp:GET /portal/bookings/new#0:html.link.path[2]#1 + " number is incorrect."` |

### Not replayed

| Request | Reason | Count |
|---|---|---|
| `GET /assets/portal.css#0` | static asset (stylesheet) [core.request.static] | 38 |
| `GET /assets/portal.css#1` | static asset (stylesheet) [core.request.static] | 38 |
| `GET /assets/common.js#0` | static asset (script) [core.request.static] | 38 |
| `GET /assets/quote.js#0` | static asset (script) [core.request.static] | 38 |
| `GET /assets/portal.css#2` | static asset (stylesheet) [core.request.static] | 38 |
| `GET /assets/common.js#1` | static asset (script) [core.request.static] | 38 |
| `GET /assets/booking.js#0` | static asset (script) [core.request.static] | 38 |
| `GET /assets/portal.css#3` | static asset (stylesheet) [core.request.static] | 34 |
| `GET /assets/common.js#2` | static asset (script) [core.request.static] | 34 |
| `GET /assets/booking-status.js#0` | static asset (script) [core.request.static] | 26 |
| `GET http://127.0.0.1:4712/elements/v1/card#0` | external origin http://127.0.0.1:4712 (not replayed by default) [core.request.external] | 20 |
| `GET http://127.0.0.1:4712/elements/v1/card.js#0` | static asset (script) [core.request.static] | 20 |
| `POST http://127.0.0.1:4712/v1/tokens#0` | external origin http://127.0.0.1:4712 (not replayed by default) [core.request.external] | 20 |
| `GET /assets/booking.js#1` | static asset (script) [core.request.static] | 8 |
| `GET http://127.0.0.1:4712/elements/v1/card#1` | external origin http://127.0.0.1:4712 (not replayed by default) [core.request.external] | 8 |
| `GET http://127.0.0.1:4712/elements/v1/card.js#1` | static asset (script) [core.request.static] | 8 |
| `GET /assets/portal.css#4` | static asset (stylesheet) [core.request.static] | 10 |

## Flow `track shipment and upload document {row}`

Runs: 38 · rows: r01, r02, r03, r04, r05, r06, r07, r08, r09, r10, r11, r12, r13, r14, r15, r16, r17, r18, r19

| # | Step | Status codes | Condition | Poll | Fields settled |
|---|---|---|---|---|---|
| 1 | `GET /portal/shipments#0` | 302 | always |  | 2/2 |
| 2 | `GET /login#0` | 200 | always |  | 2/2 |
| 3 | `POST /login#0` | 302 | always |  | 8/8 |
| 4 | `GET /select-account#0` | 200 | ⚠ 5 different conditions fit equally (resp:POST /login#0:header.location == "/select-account?next=%2Fportal%2Fshipments" | resp:POST /login#0:location.path[0] == "select-account" | input.accountCode in ["GLX","INI"] | input.shipmentRef in ["SHP-GLX-30551","SHP-GLX-30560","SHP-INI-77002"] | …) — add grid rows that separate them, or choose one in decisions.json |  | 3/3 |
| 5 | `POST /session/account#0` | 303 | ⚠ 6 different conditions fit equally (resp:GET /select-account#0:status == "200" | resp:POST /login#0:header.location == "/select-account?next=%2Fportal%2Fshipments" | resp:POST /login#0:location.path[0] == "select-account" | input.accountCode in ["GLX","INI"] | …) — add grid rows that separate them, or choose one in decisions.json |  | 7/8 |
| 6 | `GET /portal/shipments#1` | 200 | always |  | 3/3 |
| 7 | `GET /portal/shipments#2` | 200 | always |  | 5/5 |
| 8 | `GET /portal/shipments/{}#0` | 200 | always |  | 4/4 |
| 9 | `GET /bff/v2/shipments/{}/milestones#0` | 200 | always |  | 8/8 |
| 10 | `POST /bff/v2/shipments/{}/documents#0` | 201 | if input.expectDoc in ["ACCEPTED","REJECTED"] |  | 14/16 |
| 11 | `POST /bff/v2/shipments/{}/documents/{}/finalize#0` | 202 | ⚠ 2 different conditions fit equally (resp:POST /bff/v2/shipments/{}/documents#0:status == "201" | input.expectDoc in ["ACCEPTED","REJECTED"]) — add grid rows that separate them, or choose one in decisions.json |  | 13/14 |
| 12 | `GET /bff/v2/documents/{}#0` | 200 | ⚠ 3 different conditions fit equally (resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:status == "202" | resp:POST /bff/v2/shipments/{}/documents#0:status == "201" | input.expectDoc in ["ACCEPTED","REJECTED"]) — add grid rows that separate them, or choose one in decisions.json | 2–3× | 7/7 |

### `GET /portal/shipments#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"portal"` | constant | core.explain.constant | 38 | 1 |
| `path[1]` | ✓ | `"shipments"` | constant | core.explain.constant | 38 | 1 |

### `GET /login#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"login"` (+1 alt) | constant | core.explain.constant | 38 | 1 |
| `query.next` | ✓ | `"/portal/shipments"` (+3 alt) | constant | core.explain.constant | 38 | 1 |

### `POST /login#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"login"` (+3 alt) | constant | core.explain.constant | 38 | 1 |
| `header.content-type` | ✓ | `"application/x-www-form-urlencoded"` | constant | core.explain.constant | 38 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted | constant | core.explain.baseurl | 38 | 1 |
| `cookie.fp_pre` | ✓ | `cookieJar:fp_pre` (+2 alt) | cookie | core.explain.cookiejar | 38 | 38 |
| `form._csrf` | ✓ | `resp:GET /login#0:html.input._csrf` (+1 alt) | correlated | core.explain.correlate | 38 | 38 |
| `form.next` | ✓ | `"/portal/shipments"` (+8 alt) | constant | core.explain.constant | 38 | 1 |
| `form.password` | ✓ | `input.password` — secret | input | core.explain.input | 38 | 3 |
| `form.username` | ✓ | `input.username` | input | core.explain.input | 38 | 3 |

### `GET /select-account#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"select-account"` (+2 alt) | constant | core.explain.constant | 10 | 1 |
| `query.next` | ✓ | `"/portal/shipments"` (+10 alt) | constant | core.explain.constant | 10 | 1 |
| `cookie.fp_sess` | ✓ | `cookieJar:fp_sess` | cookie | core.explain.cookiejar | 10 | 10 |

### `POST /session/account#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"session"` (+2 alt) | constant | core.explain.constant | 10 | 1 |
| `path[1]` | ✓ | `"account"` (+5 alt) | constant | core.explain.constant | 10 | 1 |
| `header.content-type` | ✓ | `"application/x-www-form-urlencoded"` (+1 alt) | constant | core.explain.constant | 10 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+1 alt) | constant | core.explain.baseurl | 10 | 1 |
| `cookie.fp_sess` | ✓ | `cookieJar:fp_sess` (+1 alt) | cookie | core.explain.cookiejar | 10 | 10 |
| `form._csrf` | ✓ | `resp:GET /select-account#0:html.input._csrf` (+1 alt) | correlated | core.explain.correlate | 10 | 10 |
| `form.accountId` | ⚠ no heuristic explains it (unexplained) |  |  |  | 10 | 2 |
| `form.next` | ✓ | `"/portal/shipments"` (+15 alt) | constant | core.explain.constant | 10 | 1 |

### `GET /portal/shipments#1`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"portal"` (+8 alt) | constant | core.explain.constant | 38 | 1 |
| `path[1]` | ✓ | `"shipments"` (+8 alt) | constant | core.explain.constant | 38 | 1 |
| `cookie.fp_sess` | ✓ | `cookieJar:fp_sess` | cookie | core.explain.cookiejar | 38 | 38 |

### `GET /portal/shipments#2`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"portal"` (+15 alt) | constant | core.explain.constant | 38 | 1 |
| `path[1]` | ✓ | `"shipments"` (+14 alt) | constant | core.explain.constant | 38 | 1 |
| `query.q` | ✓ | `input.shipmentRef` | input | core.explain.input | 38 | 8 |
| `query.status` | ✓ | `""` | constant | core.explain.constant | 38 | 1 |
| `cookie.fp_sess` | ✓ | `cookieJar:fp_sess` (+2 alt) | cookie | core.explain.cookiejar | 38 | 38 |

### `GET /portal/shipments/{}#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"portal"` (+22 alt) | constant | core.explain.constant | 38 | 1 |
| `path[1]` | ✓ | `"shipments"` (+20 alt) | constant | core.explain.constant | 38 | 1 |
| `path[2]` | ✓ | `resp:GET /portal/shipments#2:html.link.path[2]#1` (+1 alt) | correlated | core.explain.correlate | 38 | 8 |
| `cookie.fp_sess` | ✓ | `cookieJar:fp_sess` (+3 alt) | cookie | core.explain.cookiejar | 38 | 38 |

### `GET /bff/v2/shipments/{}/milestones#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"bff"` | constant | core.explain.constant | 38 | 1 |
| `path[1]` | ✓ | `"v2"` | constant | core.explain.constant | 38 | 1 |
| `path[2]` | ✓ | `"shipments"` (+24 alt) | constant | core.explain.constant | 38 | 1 |
| `path[3]` | ✓ | `resp:GET /portal/shipments/{}#0:html.data.shipment-id` (+4 alt) | correlated | core.explain.correlate | 38 | 8 |
| `path[4]` | ✓ | `"milestones"` (+1 alt) | constant | core.explain.constant | 38 | 1 |
| `header.x-device-id` | ✓ | `gen:uuid` — crypto.randomUUID (tap-verified) (+1 alt) | generated | core.explain.generated | 38 | 38 |
| `header.x-request-id` | ✓ | `gen:hex:8` — crypto.getRandomValues (tap-verified) | generated | core.explain.generated | 38 | 38 |
| `cookie.fp_sess` | ✓ | `cookieJar:fp_sess` (+5 alt) | cookie | core.explain.cookiejar | 38 | 38 |

### `POST /bff/v2/shipments/{}/documents#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"bff"` (+1 alt) | constant | core.explain.constant | 34 | 1 |
| `path[1]` | ✓ | `"v2"` (+1 alt) | constant | core.explain.constant | 34 | 1 |
| `path[2]` | ✓ | `"shipments"` (+25 alt) | constant | core.explain.constant | 34 | 1 |
| `path[3]` | ✓ | `resp:GET /bff/v2/shipments/{}/milestones#0:body$.shipmentId` (+6 alt) | correlated | core.explain.correlate | 34 | 8 |
| `path[4]` | ✓ | `"documents"` | constant | core.explain.constant | 34 | 1 |
| `header.content-type` | ✓ | `"application/json"` | constant | core.explain.constant | 34 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+1 alt) | constant | core.explain.baseurl | 34 | 1 |
| `header.x-csrf-token` | ✓ | `resp:GET /portal/shipments/{}#0:html.input._csrf` (+8 alt) | correlated | core.explain.correlate | 34 | 34 |
| `header.x-device-id` | ✓ | `req:GET /bff/v2/shipments/{}/milestones#0:header.x-device-id` (+2 alt) | correlated | core.explain.correlate | 34 | 34 |
| `header.x-request-id` | ✓ | `gen:hex:8` — crypto.getRandomValues (tap-verified) | generated | core.explain.generated | 34 | 34 |
| `cookie.fp_sess` | ✓ | `cookieJar:fp_sess` (+6 alt) | cookie | core.explain.cookiejar | 34 | 34 |
| `body$.contentType` | ✓ | `"application/pdf"` (+1 alt) | constant | core.explain.constant | 34 | 1 |
| `body$.docType` | ✓ | `input.docType` | input | core.explain.input | 34 | 4 |
| `body$.fileName` | ✓ | `input.docFileName` | input | core.explain.input | 34 | 17 |
| `body$.sha256` | ⚠ no heuristic explains it (unexplained) |  |  |  | 34 | 17 |
| `body$.sizeBytes` | ⚠ no heuristic explains it (unexplained) |  |  |  | 34 | 6 |

### `POST /bff/v2/shipments/{}/documents/{}/finalize#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"bff"` (+2 alt) | constant | core.explain.constant | 34 | 1 |
| `path[1]` | ✓ | `"v2"` (+2 alt) | constant | core.explain.constant | 34 | 1 |
| `path[2]` | ✓ | `"shipments"` (+26 alt) | constant | core.explain.constant | 34 | 1 |
| `path[3]` | ✓ | `req:POST /bff/v2/shipments/{}/documents#0:path[3]` (+7 alt) | correlated | core.explain.correlate | 34 | 8 |
| `path[4]` | ✓ | `"documents"` (+1 alt) | constant | core.explain.constant | 34 | 1 |
| `path[5]` | ✓ | `resp:POST /bff/v2/shipments/{}/documents#0:body$.documentId` | correlated | core.explain.correlate | 34 | 34 |
| `path[6]` | ✓ | `"finalize"` | constant | core.explain.constant | 34 | 1 |
| `header.content-type` | ✓ | `"application/json"` (+1 alt) | constant | core.explain.constant | 34 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+2 alt) | constant | core.explain.baseurl | 34 | 1 |
| `header.x-csrf-token` | ✓ | `req:POST /bff/v2/shipments/{}/documents#0:header.x-csrf-token` (+9 alt) | correlated | core.explain.correlate | 34 | 34 |
| `header.x-device-id` | ✓ | `req:POST /bff/v2/shipments/{}/documents#0:header.x-device-id` (+3 alt) | correlated | core.explain.correlate | 34 | 34 |
| `header.x-request-id` | ✓ | `gen:hex:8` — crypto.getRandomValues (tap-verified) | generated | core.explain.generated | 34 | 34 |
| `cookie.fp_sess` | ✓ | `cookieJar:fp_sess` (+7 alt) | cookie | core.explain.cookiejar | 34 | 34 |
| `body$.etag` | ⚠ no heuristic explains it (unexplained) |  |  |  | 34 | 17 |

### `GET /bff/v2/documents/{}#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"bff"` (+3 alt) | constant | core.explain.constant | 34 | 1 |
| `path[1]` | ✓ | `"v2"` (+3 alt) | constant | core.explain.constant | 34 | 1 |
| `path[2]` | ✓ | `"documents"` (+3 alt) | constant | core.explain.constant | 34 | 1 |
| `path[3]` | ✓ | `resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:body$.documentId` (+3 alt) | correlated | core.explain.correlate | 34 | 34 |
| `header.x-device-id` | ✓ | `req:POST /bff/v2/shipments/{}/documents/{}/finalize#0:header.x-device-id` (+4 alt) | correlated | core.explain.correlate | 34 | 34 |
| `header.x-request-id` | ✓ | `gen:hex:8` — crypto.getRandomValues (tap-verified) | generated | core.explain.generated | 34 | 34 |
| `cookie.fp_sess` | ✓ | `cookieJar:fp_sess` (+8 alt) | cookie | core.explain.cookiejar | 34 | 34 |

### Outcomes (UI assertions → API assertions)

| Outcome | Status | Source |
|---|---|---|
| documentError | flagged | constant UI text "Only PDF files are accepted." — not traced to any response (a fixed label: assert it in the UI test, or trace it by capturing the response that carries it) · the app keeps client-side state (storage writes captured): this result may be computed in the browser only |
| documentMessage | settled | `first(resp:GET /bff/v2/documents/{}#0:body$.reason | "")` |
| documentStatus | settled | `sentenceCase(resp:GET /bff/v2/documents/{}#0:body$.status)` |
| lastMilestone | flagged | no heuristic explains it (unexplained) · the app keeps client-side state (storage writes captured): this result may be computed in the browser only |
| shipmentStatus | settled | `sentenceCase(resp:GET /bff/v2/shipments/{}/milestones#0:body$.status)` |

### Not replayed

| Request | Reason | Count |
|---|---|---|
| `GET /assets/portal.css#0` | static asset (stylesheet) [core.request.static] | 38 |
| `GET /assets/portal.css#1` | static asset (stylesheet) [core.request.static] | 38 |
| `GET /assets/common.js#0` | static asset (script) [core.request.static] | 38 |
| `GET /assets/portal.css#2` | static asset (stylesheet) [core.request.static] | 38 |
| `GET /assets/common.js#1` | static asset (script) [core.request.static] | 38 |
| `GET /assets/portal.css#3` | static asset (stylesheet) [core.request.static] | 38 |
| `GET /assets/common.js#2` | static asset (script) [core.request.static] | 38 |
| `GET /assets/shipment.js#0` | static asset (script) [core.request.static] | 38 |
| `PUT http://127.0.0.1:4712/store/fp-docs/acm/{}/{}/{}#0` | external origin http://127.0.0.1:4712 (not replayed by default) [core.request.external] | 12 |
| `PUT http://127.0.0.1:4712/store/fp-docs/nwt/{}/{}/{}#0` | external origin http://127.0.0.1:4712 (not replayed by default) [core.request.external] | 12 |
| `GET /assets/portal.css#4` | static asset (stylesheet) [core.request.static] | 10 |
| `PUT http://127.0.0.1:4712/store/fp-docs/glx/{}/{}/{}#0` | external origin http://127.0.0.1:4712 (not replayed by default) [core.request.external] | 6 |
| `PUT http://127.0.0.1:4712/store/fp-docs/ini/{}/{}/{}#0` | external origin http://127.0.0.1:4712 (not replayed by default) [core.request.external] | 4 |

## Residue (needs a heuristic, more grid rows, or an operator decision)

- **branch** `quote and book shipment {row}|GET /select-account#0|<branch>` — 5 different conditions fit equally (resp:POST /login#0:header.location == "/select-account?next=%2Fportal%2Fquotes%2Fnew" \| resp:POST /login#0:location.path[0] == "select-account" \| input.accountCode in ["GLX","INI"] \| input.shipmentRef in ["SHP-GLX-30551","SHP-GLX-30560","SHP-INI-77002"] \| …) — add grid rows that separate them, or choose one in decisions.json
- **field** `quote and book shipment {row}|POST /session/account#0|form.accountId` — no heuristic explains it (unexplained) · samples: `acct_316c4286238e`, `acct_75bd4bca844f`
- **branch** `quote and book shipment {row}|POST /session/account#0|<branch>` — 6 different conditions fit equally (resp:GET /select-account#0:status == "200" \| resp:POST /login#0:header.location == "/select-account?next=%2Fportal%2Fquotes%2Fnew" \| resp:POST /login#0:location.path[0] == "select-account" \| input.accountCode in ["GLX","INI"] \| …) — add grid rows that separate them, or choose one in decisions.json
- **field** `quote and book shipment {row}|GET /bff/v2/locations#0|query.kind` — no heuristic explains it (unexplained) · samples: `sea`, `air`
- **field** `quote and book shipment {row}|GET /bff/v2/locations#1|query.kind` — low-entropy value with 2 competing explanations (resp:GET /bff/v2/locations#0:body$.items[0].kind \| req:GET /bff/v2/locations#0:query.kind) — add more varied rows, or choose one in decisions.json · samples: `sea`, `air`
- **shape** `quote and book shipment {row}|POST /bff/v2/quote-requests#0|<shape>` — request body structure differs across runs (6 shapes); no condition found for 4 of them: no single feature explains when body shape happens
- **field** `quote and book shipment {row}|POST /bff/v2/quote-requests#0|body$.cargo.chargeableWeightKg` — no heuristic explains it (unexplained) · samples: `518`, `234`, `260`, `100.5`
- **field** `quote and book shipment {row}|POST /bff/v2/quote-requests#0|body$.cargo.revenueTons` — no heuristic explains it (unexplained) · samples: `6.2`, `9.5`, `2.4`, `4`
- **review** `quote and book shipment {row}|POST /bff/v2/quote-requests#0|body$.cargoReadyDate` — settled as dateRule(clock:ymd; {"rule":"+2d"}) but review: all runs were recorded on one day — weekday / business-day rules cannot be told apart; rerun on another day · samples: `2026-11-26`
- **field** `quote and book shipment {row}|POST /bff/v2/quote-requests#0|body$.dangerousGoods.unNumber` — no heuristic explains it (unexplained) · samples: `UN1263`, `UN3481`, `UN1993`
- **field** `quote and book shipment {row}|GET /portal/bookings/new#0|query.hold` — no heuristic explains it (unexplained) · samples: `hld_990e0f808333e6e4`, `hld_7c8cc0ddaad947f9`, `hld_5a0bb1455aee12cf`, `hld_e492b96f1237833f`
- **branch** `quote and book shipment {row}|GET /bff/v2/insurance/quote#0|<branch>` — 2 different conditions fit equally (input.cargoValue in ["12,750.50","18500","250,000","3,000","42,000","7,300.25","9500"] \| input.insurance == "yes") — add grid rows that separate them, or choose one in decisions.json
- **shape** `quote and book shipment {row}|POST /portal/bookings#0|<shape>` — request body structure differs across runs (4 shapes); no condition found for 2 of them: no single feature explains when body shape happens
- **external** `quote and book shipment {row}|POST /portal/bookings#0|form.cardLast4` — depends on non-replayed request POST http://127.0.0.1:4712/v1/tokens#0 · samples: `1111`, `4444`, `0002`
- **external** `quote and book shipment {row}|POST /portal/bookings#0|form.paymentToken` — depends on non-replayed request POST http://127.0.0.1:4712/v1/tokens#0 · samples: `tok_0bead2ab8f05a9df27f2ce96`, `tok_ac26f0867deebed138ef0160`, `tok_bd8f6c905c9dcea473edd1b3`, `tok_2c4306689c4d14c91a274ce1`
- **branch** `quote and book shipment {row}|GET /portal/bookings/{}#0|<branch>` — 2 different conditions fit equally (resp:POST /portal/bookings#0:status == "303" \| input.expectBooking in ["CONFIRMED","ON_HOLD","PENDING_CREDIT_REVIEW"]) — add grid rows that separate them, or choose one in decisions.json
- **branch** `quote and book shipment {row}|GET /bff/v2/bookings/{}#0|<branch>` — 3 different conditions fit equally (resp:GET /portal/bookings/{}#0:status == "200" \| resp:POST /portal/bookings#0:status == "303" \| input.expectBooking in ["CONFIRMED","ON_HOLD","PENDING_CREDIT_REVIEW"]) — add grid rows that separate them, or choose one in decisions.json
- **outcome** `quote and book shipment {row}|<outcome>|grandTotal` — no heuristic explains it (unexplained) · the app keeps client-side state (storage writes captured): this result may be computed in the browser only · samples: `$5,665.23`, `$1,383.05`, `$2,728.71`, `$2,356.23`
- **outcome** `quote and book shipment {row}|<outcome>|insurancePremium` — no heuristic explains it (unexplained) · the app keeps client-side state (storage writes captured): this result may be computed in the browser only · samples: `$147.00`, `$64.75`, `$45.00`, `$875.00`
- **outcome** `quote and book shipment {row}|<outcome>|offerTotal` — no heuristic explains it (unexplained) · the app keeps client-side state (storage writes captured): this result may be computed in the browser only · samples: `$5,665.23`, `$1,236.05`, `$2,728.71`, `$2,291.48`
- **branch** `track shipment and upload document {row}|GET /select-account#0|<branch>` — 5 different conditions fit equally (resp:POST /login#0:header.location == "/select-account?next=%2Fportal%2Fshipments" \| resp:POST /login#0:location.path[0] == "select-account" \| input.accountCode in ["GLX","INI"] \| input.shipmentRef in ["SHP-GLX-30551","SHP-GLX-30560","SHP-INI-77002"] \| …) — add grid rows that separate them, or choose one in decisions.json
- **field** `track shipment and upload document {row}|POST /session/account#0|form.accountId` — no heuristic explains it (unexplained) · samples: `acct_316c4286238e`, `acct_75bd4bca844f`
- **branch** `track shipment and upload document {row}|POST /session/account#0|<branch>` — 6 different conditions fit equally (resp:GET /select-account#0:status == "200" \| resp:POST /login#0:header.location == "/select-account?next=%2Fportal%2Fshipments" \| resp:POST /login#0:location.path[0] == "select-account" \| input.accountCode in ["GLX","INI"] \| …) — add grid rows that separate them, or choose one in decisions.json
- **field** `track shipment and upload document {row}|POST /bff/v2/shipments/{}/documents#0|body$.sha256` — no heuristic explains it (unexplained) · samples: `9489f4466836d8173b5454a132106c9f03dcd8bb59213c5…`, `3a21dc982b66f7223053d3ac57b92ed6d6f0626feded0b5…`, `6c0106d765e43dd4339f59ebc7950b24345db4f59599912…`, `95636729be09c5a387e3b6b18619232b2077dedcf8183ba…`
- **field** `track shipment and upload document {row}|POST /bff/v2/shipments/{}/documents#0|body$.sizeBytes` — no heuristic explains it (unexplained) · samples: `176`, `177`, `179`, `175`
- **field** `track shipment and upload document {row}|POST /bff/v2/shipments/{}/documents/{}/finalize#0|body$.etag` — no heuristic explains it (unexplained) · samples: `"a0a4c97caca18980ea9fe998033c3bc8"`, `"bd4a954cf4d933182dace240340c4689"`, `"7ebede0df348e488efc5c646094b587f"`, `"aee9cf8518f0bba0c5e1108874eab92c"`
- **branch** `track shipment and upload document {row}|POST /bff/v2/shipments/{}/documents/{}/finalize#0|<branch>` — 2 different conditions fit equally (resp:POST /bff/v2/shipments/{}/documents#0:status == "201" \| input.expectDoc in ["ACCEPTED","REJECTED"]) — add grid rows that separate them, or choose one in decisions.json
- **branch** `track shipment and upload document {row}|GET /bff/v2/documents/{}#0|<branch>` — 3 different conditions fit equally (resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:status == "202" \| resp:POST /bff/v2/shipments/{}/documents#0:status == "201" \| input.expectDoc in ["ACCEPTED","REJECTED"]) — add grid rows that separate them, or choose one in decisions.json
- **poll** `track shipment and upload document {row}|GET /bff/v2/documents/{}#0|<poll>` — repeated 2–3 times; no response field marks the final attempt
- **outcome** `track shipment and upload document {row}|<outcome>|documentError` — constant UI text "Only PDF files are accepted." — not traced to any response (a fixed label: assert it in the UI test, or trace it by capturing the response that carries it) · the app keeps client-side state (storage writes captured): this result may be computed in the browser only · samples: `Only PDF files are accepted.`
- **outcome** `track shipment and upload document {row}|<outcome>|lastMilestone` — no heuristic explains it (unexplained) · the app keeps client-side state (storage writes captured): this result may be computed in the browser only · samples: `Vessel departed — Rotterdam`, `Delivered to consignee — New York`, `Booking confirmed — Shanghai`, `Flight departed — Hong Kong`
