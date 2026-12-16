# trace-to-api settlement report

Heuristic library: `5+19` · runs: 56

**Fields settled: 277/399** · residue items: 147

## Flow `existing patient: book then reschedule or cancel > {changeAction} — {row}`

Runs: 28 · rows: r01-bcx-primary-followup, r02-aetna-specialist-newpt, r03-selfpay-annual, r04-uhc-invalid-member-pt, r05-medicare-procedure, r06-bcx-preventive-lowercase-member, r07-selfpay-pt-no-email, r08-aetna-invalid-member-newpt, r09-uhc-primary-followup, r10-bcx-specialist-followup, r11-medicare-newpt-internal, r12-selfpay-specialist-followup, r13-aetna-lowercase-member-illness-cancel, r14-bcx-mixedcase-email-reschedule

| # | Step | Status codes | Condition | Poll | Fields settled |
|---|---|---|---|---|---|
| 1 | `GET /login#0` | 200 | always |  | 1/1 |
| 2 | `GET /api/v1/session#0` | 401 | always |  | 6/6 |
| 3 | `POST /api/v1/auth/login#0` | 200 | always |  | 12/12 |
| 4 | `GET /api/v1/patients#0` | 200 | always |  | 8/8 |
| 5 | `GET /api/v1/patients/{}#0` | 200 | always |  | 6/7 |
| 6 | `GET /api/v1/patients/{}/appointments#0` | 200 | always |  | 9/9 |
| 7 | `GET /api/v1/patients/{}#1` | 200 | always |  | 7/7 |
| 8 | `GET /api/v1/practitioners#0` | 200 | always |  | 6/6 |
| 9 | `GET /api/v1/visit-types#0` | 200 | always |  | 6/6 |
| 10 | `GET /api/v1/availability#0` | 200 | always |  | 10/10 |
| 11 | `GET /api/v1/slots#0` | 200 | always |  | 8/9 |
| 12 | `POST /api/v1/slot-holds#0` | 201 | always |  | 10/11 |
| 13 | `POST /api/v1/appointments#0` | 201 | always |  | 15/16 |
| 14 | `GET /api/v1/appointments/apt_NPxrvsMEnEXL#0` | 200 | ⚠ step is present in some repeats of the same row and absent in others (rows r06-bcx-preventive-lowercase-member) — non-deterministic or state-dependent | 3–3× until resp:GET /api/v1/appointments/apt_NPxrvsMEnEXL#0:header.etag == "W/\"apt_NPxrvsMEnEXL.2\"" | 0/7 |
| 15 | `GET /api/v1/appointments/apt_VSmGPHJRxqiN#0` | 200 | ⚠ step is present in some repeats of the same row and absent in others (rows r06-bcx-preventive-lowercase-member) — non-deterministic or state-dependent | 4–4× until resp:GET /api/v1/appointments/apt_VSmGPHJRxqiN#0:header.etag == "W/\"apt_VSmGPHJRxqiN.2\"" | 0/7 |
| 16 | `GET /api/v1/appointments/{}#0` | 200 | ⚠ step is present in some repeats of the same row and absent in others (rows r13-aetna-lowercase-member-illness-cancel) — non-deterministic or state-dependent | 1–4× | 7/7 |
| 17 | `GET /api/v1/availability#1` | 200 | if input.changeAction == "reschedule" |  | 11/11 |
| 18 | `GET /api/v1/appointments/apt_yPPPOgCcTMrG#0` | 200 | ⚠ step is present in some repeats of the same row and absent in others (rows r13-aetna-lowercase-member-illness-cancel) — non-deterministic or state-dependent | 3–3× until resp:GET /api/v1/appointments/apt_yPPPOgCcTMrG#0:header.etag == "W/\"apt_yPPPOgCcTMrG.2\"" | 0/7 |
| 19 | `GET /api/v1/slots#1` | 200 | if input.changeAction == "reschedule" |  | 9/10 |
| 20 | `POST /api/v1/appointments/apt_yPPPOgCcTMrG/{}#0` | 200 | ⚠ step is present in some repeats of the same row and absent in others (rows r13-aetna-lowercase-member-illness-cancel) — non-deterministic or state-dependent |  | 0/13 |
| 21 | `POST /api/v1/appointments/{}/{}#0` | 200 | ⚠ step is present in some repeats of the same row and absent in others (rows r13-aetna-lowercase-member-illness-cancel) — non-deterministic or state-dependent |  | 12/13 |
| 22 | `PATCH /api/v1/appointments/apt_NPxrvsMEnEXL#0` | 200 | ⚠ step is present in some repeats of the same row and absent in others (rows r06-bcx-preventive-lowercase-member) — non-deterministic or state-dependent |  | 0/13 |
| 23 | `PATCH /api/v1/appointments/apt_VSmGPHJRxqiN#0` | 200 | ⚠ step is present in some repeats of the same row and absent in others (rows r06-bcx-preventive-lowercase-member) — non-deterministic or state-dependent |  | 0/13 |
| 24 | `PATCH /api/v1/appointments/{}#0` | 200 | ⚠ no single feature explains when this step happens |  | 11/13 |

### `GET /login#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"login"` | constant | core.explain.constant | 28 | 1 |

### `GET /api/v1/session#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"api"` | constant | core.explain.constant | 28 | 1 |
| `path[1]` | ✓ | `"v1"` | constant | core.explain.constant | 28 | 1 |
| `path[2]` | ✓ | `"session"` | constant | core.explain.constant | 28 | 1 |
| `header.x-client-version` | ✓ | `"2.14.0"` | constant | core.explain.constant | 28 | 1 |
| `header.x-request-id` | ✓ | `gen:uuid` — crypto.randomUUID (tap-verified) | generated | core.explain.generated | 28 | 28 |
| `cookie.hc_sid` | ✓ | `cookieJar:hc_sid` (+3 alt) | cookie | core.explain.cookiejar | 28 | 28 |

### `POST /api/v1/auth/login#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"api"` (+1 alt) | constant | core.explain.constant | 28 | 1 |
| `path[1]` | ✓ | `"v1"` (+1 alt) | constant | core.explain.constant | 28 | 1 |
| `path[2]` | ✓ | `"auth"` | constant | core.explain.constant | 28 | 1 |
| `path[3]` | ✓ | `"login"` (+1 alt) | constant | core.explain.constant | 28 | 1 |
| `header.content-type` | ✓ | `"application/json"` | constant | core.explain.constant | 28 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+1 alt) | constant | core.explain.baseurl | 28 | 1 |
| `header.x-client-version` | ✓ | `"2.14.0"` (+1 alt) | constant | core.explain.constant | 28 | 1 |
| `header.x-csrf-token` | ✓ | `resp:GET /login#0:html.meta.csrf-token` (+1 alt) | correlated | core.explain.correlate | 28 | 28 |
| `header.x-request-id` | ✓ | `gen:uuid` — crypto.randomUUID (tap-verified) | generated | core.explain.generated | 28 | 28 |
| `cookie.hc_sid` | ✓ | `cookieJar:hc_sid` (+4 alt) | cookie | core.explain.cookiejar | 28 | 28 |
| `body$.email` | ✓ | `input.staffEmail` | input | core.explain.input | 28 | 3 |
| `body$.password` | ✓ | `input.staffPassword` — secret | input | core.explain.input | 28 | 3 |

### `GET /api/v1/patients#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"api"` (+2 alt) | constant | core.explain.constant | 28 | 1 |
| `path[1]` | ✓ | `"v1"` (+2 alt) | constant | core.explain.constant | 28 | 1 |
| `path[2]` | ✓ | `"patients"` | constant | core.explain.constant | 28 | 1 |
| `query.limit` | ✓ | `"20"` | constant | core.explain.constant | 28 | 1 |
| `query.q` | ✓ | `input.searchLastName` | input | core.explain.input | 28 | 5 |
| `header.x-client-version` | ✓ | `"2.14.0"` (+2 alt) | constant | core.explain.constant | 28 | 1 |
| `header.x-request-id` | ✓ | `gen:uuid` — crypto.randomUUID (tap-verified) | generated | core.explain.generated | 28 | 28 |
| `cookie.hc_sid` | ✓ | `cookieJar:hc_sid` (+1 alt) | cookie | core.explain.cookiejar | 28 | 28 |

### `GET /api/v1/patients/{}#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"api"` (+3 alt) | constant | core.explain.constant | 28 | 1 |
| `path[1]` | ✓ | `"v1"` (+3 alt) | constant | core.explain.constant | 28 | 1 |
| `path[2]` | ✓ | `"patients"` (+1 alt) | constant | core.explain.constant | 28 | 1 |
| `path[3]` | ⚠ no heuristic explains it (unexplained) |  |  |  | 28 | 6 |
| `header.x-client-version` | ✓ | `"2.14.0"` (+3 alt) | constant | core.explain.constant | 28 | 1 |
| `header.x-request-id` | ✓ | `gen:uuid` — crypto.randomUUID (tap-verified) | generated | core.explain.generated | 28 | 28 |
| `cookie.hc_sid` | ✓ | `cookieJar:hc_sid` (+2 alt) | cookie | core.explain.cookiejar | 28 | 28 |

### `GET /api/v1/patients/{}/appointments#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"api"` (+4 alt) | constant | core.explain.constant | 28 | 1 |
| `path[1]` | ✓ | `"v1"` (+4 alt) | constant | core.explain.constant | 28 | 1 |
| `path[2]` | ✓ | `"patients"` (+2 alt) | constant | core.explain.constant | 28 | 1 |
| `path[3]` | ✓ | `resp:GET /api/v1/patients/{}#0:body$.id` (+1 alt) | correlated | core.explain.correlate | 28 | 6 |
| `path[4]` | ✓ | `"appointments"` | constant | core.explain.constant | 28 | 1 |
| `query.scope` | ✓ | `"upcoming"` | constant | core.explain.constant | 28 | 1 |
| `header.x-client-version` | ✓ | `"2.14.0"` (+4 alt) | constant | core.explain.constant | 28 | 1 |
| `header.x-request-id` | ✓ | `gen:uuid` — crypto.randomUUID (tap-verified) | generated | core.explain.generated | 28 | 28 |
| `cookie.hc_sid` | ✓ | `cookieJar:hc_sid` (+3 alt) | cookie | core.explain.cookiejar | 28 | 28 |

### `GET /api/v1/patients/{}#1`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"api"` (+5 alt) | constant | core.explain.constant | 28 | 1 |
| `path[1]` | ✓ | `"v1"` (+5 alt) | constant | core.explain.constant | 28 | 1 |
| `path[2]` | ✓ | `"patients"` (+3 alt) | constant | core.explain.constant | 28 | 1 |
| `path[3]` | ✓ | `req:GET /api/v1/patients/{}/appointments#0:path[3]` (+2 alt) | correlated | core.explain.correlate | 28 | 6 |
| `header.x-client-version` | ✓ | `"2.14.0"` (+5 alt) | constant | core.explain.constant | 28 | 1 |
| `header.x-request-id` | ✓ | `gen:uuid` — crypto.randomUUID (tap-verified) | generated | core.explain.generated | 28 | 28 |
| `cookie.hc_sid` | ✓ | `cookieJar:hc_sid` (+4 alt) | cookie | core.explain.cookiejar | 28 | 28 |

### `GET /api/v1/practitioners#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"api"` (+6 alt) | constant | core.explain.constant | 28 | 1 |
| `path[1]` | ✓ | `"v1"` (+6 alt) | constant | core.explain.constant | 28 | 1 |
| `path[2]` | ✓ | `"practitioners"` | constant | core.explain.constant | 28 | 1 |
| `header.x-client-version` | ✓ | `"2.14.0"` (+6 alt) | constant | core.explain.constant | 28 | 1 |
| `header.x-request-id` | ✓ | `gen:uuid` — crypto.randomUUID (tap-verified) | generated | core.explain.generated | 28 | 28 |
| `cookie.hc_sid` | ✓ | `cookieJar:hc_sid` (+5 alt) | cookie | core.explain.cookiejar | 28 | 28 |

### `GET /api/v1/visit-types#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"api"` (+7 alt) | constant | core.explain.constant | 28 | 1 |
| `path[1]` | ✓ | `"v1"` (+7 alt) | constant | core.explain.constant | 28 | 1 |
| `path[2]` | ✓ | `"visit-types"` | constant | core.explain.constant | 28 | 1 |
| `header.x-client-version` | ✓ | `"2.14.0"` (+7 alt) | constant | core.explain.constant | 28 | 1 |
| `header.x-request-id` | ✓ | `gen:uuid` — crypto.randomUUID (tap-verified) | generated | core.explain.generated | 28 | 28 |
| `cookie.hc_sid` | ✓ | `cookieJar:hc_sid` (+6 alt) | cookie | core.explain.cookiejar | 28 | 28 |

### `GET /api/v1/availability#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"api"` (+8 alt) | constant | core.explain.constant | 28 | 1 |
| `path[1]` | ✓ | `"v1"` (+8 alt) | constant | core.explain.constant | 28 | 1 |
| `path[2]` | ✓ | `"availability"` | constant | core.explain.constant | 28 | 1 |
| `query.from` | ✓ | `dateRule(clock:ymd; {"rule":"+1d"})` (+1 alt) | clock | learned.explain.relative-date | 28 | 1 |
| `query.practitionerId` | ✓ | `pickJson(resp:GET /api/v1/practitioners#0:json, input.practitioner; {"arr":"$.items","key":"$.name","field":"$.id"})` — record looked up by key | correlated | learned.explain.keyed-lookup | 28 | 4 |
| `query.to` | ✓ | `dateRule(clock:ymd; {"rule":"+14d"})` | clock | learned.explain.relative-date | 28 | 1 |
| `query.visitTypeId` | ✓ | `pickJson(resp:GET /api/v1/visit-types#0:json, input.visitType; {"arr":"$.items","key":"$.name","field":"$.id"})` — record looked up by key | correlated | learned.explain.keyed-lookup | 28 | 4 |
| `header.x-client-version` | ✓ | `"2.14.0"` (+8 alt) | constant | core.explain.constant | 28 | 1 |
| `header.x-request-id` | ✓ | `gen:uuid` — crypto.randomUUID (tap-verified) | generated | core.explain.generated | 28 | 28 |
| `cookie.hc_sid` | ✓ | `cookieJar:hc_sid` (+7 alt) | cookie | core.explain.cookiejar | 28 | 28 |

### `GET /api/v1/slots#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"api"` (+9 alt) | constant | core.explain.constant | 28 | 1 |
| `path[1]` | ✓ | `"v1"` (+9 alt) | constant | core.explain.constant | 28 | 1 |
| `path[2]` | ✓ | `"slots"` | constant | core.explain.constant | 28 | 1 |
| `query.date` | ⚠ no heuristic explains it (unexplained) |  |  |  | 28 | 10 |
| `query.practitionerId` | ✓ | `resp:GET /api/v1/availability#0:body$.practitionerId` (+2 alt) | correlated | core.explain.correlate | 28 | 4 |
| `query.visitTypeId` | ✓ | `resp:GET /api/v1/availability#0:body$.visitTypeId` (+2 alt) | correlated | core.explain.correlate | 28 | 4 |
| `header.x-client-version` | ✓ | `"2.14.0"` (+9 alt) | constant | core.explain.constant | 28 | 1 |
| `header.x-request-id` | ✓ | `gen:uuid` — crypto.randomUUID (tap-verified) | generated | core.explain.generated | 28 | 28 |
| `cookie.hc_sid` | ✓ | `cookieJar:hc_sid` (+8 alt) | cookie | core.explain.cookiejar | 28 | 28 |

### `POST /api/v1/slot-holds#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"api"` (+10 alt) | constant | core.explain.constant | 28 | 1 |
| `path[1]` | ✓ | `"v1"` (+10 alt) | constant | core.explain.constant | 28 | 1 |
| `path[2]` | ✓ | `"slot-holds"` | constant | core.explain.constant | 28 | 1 |
| `header.content-type` | ✓ | `"application/json"` (+1 alt) | constant | core.explain.constant | 28 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+2 alt) | constant | core.explain.baseurl | 28 | 1 |
| `header.x-client-version` | ✓ | `"2.14.0"` (+10 alt) | constant | core.explain.constant | 28 | 1 |
| `header.x-csrf-token` | ✓ | `resp:POST /api/v1/auth/login#0:body$.csrfToken` | correlated | core.explain.correlate | 28 | 28 |
| `header.x-request-id` | ✓ | `gen:uuid` — crypto.randomUUID (tap-verified) | generated | core.explain.generated | 28 | 28 |
| `cookie.hc_sid` | ✓ | `cookieJar:hc_sid` (+9 alt) | cookie | core.explain.cookiejar | 28 | 28 |
| `body$.slotId` | ⚠ no heuristic explains it (unexplained) |  |  |  | 28 | 28 |
| `body$.visitTypeId` | ✓ | `resp:GET /api/v1/slots#0:body$.visitTypeId` (+4 alt) | correlated | core.explain.correlate | 28 | 4 |

### `POST /api/v1/appointments#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"api"` (+11 alt) | constant | core.explain.constant | 28 | 1 |
| `path[1]` | ✓ | `"v1"` (+11 alt) | constant | core.explain.constant | 28 | 1 |
| `path[2]` | ✓ | `"appointments"` (+1 alt) | constant | core.explain.constant | 28 | 1 |
| `header.content-type` | ✓ | `"application/json"` (+2 alt) | constant | core.explain.constant | 28 | 1 |
| `header.idempotency-key` | ✓ | `gen:uuid` — crypto.randomUUID (tap-verified) | generated | core.explain.generated | 28 | 28 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+3 alt) | constant | core.explain.baseurl | 28 | 1 |
| `header.x-client-version` | ✓ | `"2.14.0"` (+11 alt) | constant | core.explain.constant | 28 | 1 |
| `header.x-csrf-token` | ✓ | `req:POST /api/v1/slot-holds#0:header.x-csrf-token` (+1 alt) | correlated | core.explain.correlate | 28 | 28 |
| `header.x-request-id` | ✓ | `gen:uuid` — crypto.randomUUID (tap-verified) | generated | core.explain.generated | 28 | 28 |
| `cookie.hc_sid` | ✓ | `cookieJar:hc_sid` (+10 alt) | cookie | core.explain.cookiejar | 28 | 28 |
| `body$.holdToken` | ✓ | `resp:POST /api/v1/slot-holds#0:body$.holdToken` | correlated | core.explain.correlate | 28 | 28 |
| `body$.patientId` | ✓ | `resp:GET /api/v1/patients/{}#1:body$.id` (+4 alt) | correlated | core.explain.correlate | 28 | 6 |
| `body$.practitionerId` | ✓ | `resp:GET /api/v1/slots#0:body$.practitionerId` (+4 alt) | correlated | core.explain.correlate | 28 | 4 |
| `body$.reason` | ✓ | `input.reason` | input | core.explain.input | 28 | 14 |
| `body$.reminderChannel` | ⚠ no heuristic explains it (unexplained) |  |  |  | 28 | 2 |
| `body$.visitTypeId` | ✓ | `req:POST /api/v1/slot-holds#0:body$.visitTypeId` (+5 alt) | correlated | core.explain.correlate | 28 | 4 |

### `GET /api/v1/appointments/apt_NPxrvsMEnEXL#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `path[1]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `path[2]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `path[3]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `header.x-client-version` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `header.x-request-id` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `cookie.hc_sid` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |

### `GET /api/v1/appointments/apt_VSmGPHJRxqiN#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `path[1]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `path[2]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `path[3]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `header.x-client-version` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `header.x-request-id` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `cookie.hc_sid` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |

### `GET /api/v1/appointments/{}#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"api"` (+13 alt) | constant | core.explain.constant | 25 | 1 |
| `path[1]` | ✓ | `"v1"` (+13 alt) | constant | core.explain.constant | 25 | 1 |
| `path[2]` | ✓ | `"appointments"` (+4 alt) | constant | core.explain.constant | 25 | 1 |
| `path[3]` | ✓ | `resp:POST /api/v1/appointments#0:body$.id` (+3 alt) | correlated | core.explain.correlate | 25 | 25 |
| `header.x-client-version` | ✓ | `"2.14.0"` (+12 alt) | constant | core.explain.constant | 25 | 1 |
| `header.x-request-id` | ✓ | `gen:uuid` — crypto.randomUUID (tap-verified) | generated | core.explain.generated | 25 | 25 |
| `cookie.hc_sid` | ✓ | `cookieJar:hc_sid` (+11 alt) | cookie | core.explain.cookiejar | 25 | 25 |

### `GET /api/v1/availability#1`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"api"` (+13 alt) | constant | core.explain.constant | 16 | 1 |
| `path[1]` | ✓ | `"v1"` (+13 alt) | constant | core.explain.constant | 16 | 1 |
| `path[2]` | ✓ | `"availability"` (+1 alt) | constant | core.explain.constant | 16 | 1 |
| `query.from` | ✓ | `dateRule(clock:ymd; {"rule":"+1d"})` (+3 alt) | clock | learned.explain.relative-date | 16 | 1 |
| `query.ignoreAppointment` | ✓ | `resp:POST /api/v1/appointments#0:body$.id` (+3 alt) | correlated | core.explain.correlate | 16 | 16 |
| `query.practitionerId` | ✓ | `resp:POST /api/v1/appointments#0:body$.practitioner.id` (+6 alt) | correlated | core.explain.correlate | 16 | 3 |
| `query.to` | ✓ | `dateRule(clock:ymd; {"rule":"+14d"})` (+2 alt) | clock | learned.explain.relative-date | 16 | 1 |
| `query.visitTypeId` | ✓ | `resp:POST /api/v1/appointments#0:body$.visitType.id` (+7 alt) | correlated | core.explain.correlate | 16 | 4 |
| `header.x-client-version` | ✓ | `"2.14.0"` (+12 alt) | constant | core.explain.constant | 16 | 1 |
| `header.x-request-id` | ✓ | `gen:uuid` — crypto.randomUUID (tap-verified) | generated | core.explain.generated | 16 | 16 |
| `cookie.hc_sid` | ✓ | `cookieJar:hc_sid` (+11 alt) | cookie | core.explain.cookiejar | 16 | 16 |

### `GET /api/v1/appointments/apt_yPPPOgCcTMrG#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `path[1]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `path[2]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `path[3]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `header.x-client-version` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `header.x-request-id` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `cookie.hc_sid` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |

### `GET /api/v1/slots#1`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"api"` (+14 alt) | constant | core.explain.constant | 16 | 1 |
| `path[1]` | ✓ | `"v1"` (+14 alt) | constant | core.explain.constant | 16 | 1 |
| `path[2]` | ✓ | `"slots"` (+1 alt) | constant | core.explain.constant | 16 | 1 |
| `query.date` | ⚠ no heuristic explains it (unexplained) |  |  |  | 16 | 7 |
| `query.ignoreAppointment` | ✓ | `req:GET /api/v1/availability#1:query.ignoreAppointment` (+4 alt) | correlated | core.explain.correlate | 16 | 16 |
| `query.practitionerId` | ✓ | `resp:GET /api/v1/availability#1:body$.practitionerId` (+8 alt) | correlated | core.explain.correlate | 16 | 3 |
| `query.visitTypeId` | ✓ | `resp:GET /api/v1/availability#1:body$.visitTypeId` (+9 alt) | correlated | core.explain.correlate | 16 | 4 |
| `header.x-client-version` | ✓ | `"2.14.0"` (+13 alt) | constant | core.explain.constant | 16 | 1 |
| `header.x-request-id` | ✓ | `gen:uuid` — crypto.randomUUID (tap-verified) | generated | core.explain.generated | 16 | 16 |
| `cookie.hc_sid` | ✓ | `cookieJar:hc_sid` (+12 alt) | cookie | core.explain.cookiejar | 16 | 16 |

### `POST /api/v1/appointments/apt_yPPPOgCcTMrG/{}#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `path[1]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `path[2]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `path[3]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `path[4]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `header.content-type` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `header.if-match` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `header.origin` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `header.x-client-version` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `header.x-csrf-token` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `header.x-request-id` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `cookie.hc_sid` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `body$.reasonCode` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |

### `POST /api/v1/appointments/{}/{}#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"api"` (+14 alt) | constant | core.explain.constant | 11 | 1 |
| `path[1]` | ✓ | `"v1"` (+14 alt) | constant | core.explain.constant | 11 | 1 |
| `path[2]` | ✓ | `"appointments"` (+5 alt) | constant | core.explain.constant | 11 | 1 |
| `path[3]` | ✓ | `resp:GET /api/v1/appointments/{}#0:body$.id` (+6 alt) | correlated | core.explain.correlate | 11 | 11 |
| `path[4]` | ✓ | `input.changeAction` | input | core.explain.input | 11 | 1 |
| `header.content-type` | ✓ | `"application/json"` (+3 alt) | constant | core.explain.constant | 11 | 1 |
| `header.if-match` | ✓ | `resp:GET /api/v1/appointments/{}#0:header.etag` | correlated | core.explain.correlate | 11 | 11 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+4 alt) | constant | core.explain.baseurl | 11 | 1 |
| `header.x-client-version` | ✓ | `"2.14.0"` (+13 alt) | constant | core.explain.constant | 11 | 1 |
| `header.x-csrf-token` | ✓ | `req:POST /api/v1/appointments#0:header.x-csrf-token` (+2 alt) | correlated | core.explain.correlate | 11 | 11 |
| `header.x-request-id` | ✓ | `gen:uuid` — crypto.randomUUID (tap-verified) | generated | core.explain.generated | 11 | 11 |
| `cookie.hc_sid` | ✓ | `cookieJar:hc_sid` (+12 alt) | cookie | core.explain.cookiejar | 11 | 11 |
| `body$.reasonCode` | ⚠ no heuristic explains it (unexplained) |  |  |  | 11 | 4 |

### `PATCH /api/v1/appointments/apt_NPxrvsMEnEXL#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `path[1]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `path[2]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `path[3]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `header.content-type` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `header.if-match` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `header.origin` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `header.x-client-version` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `header.x-csrf-token` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `header.x-request-id` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `cookie.hc_sid` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `body$.changeReason` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `body$.slotId` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |

### `PATCH /api/v1/appointments/apt_VSmGPHJRxqiN#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `path[1]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `path[2]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `path[3]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `header.content-type` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `header.if-match` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `header.origin` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `header.x-client-version` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `header.x-csrf-token` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `header.x-request-id` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `cookie.hc_sid` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `body$.changeReason` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `body$.slotId` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |

### `PATCH /api/v1/appointments/{}#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"api"` (+16 alt) | constant | core.explain.constant | 14 | 1 |
| `path[1]` | ✓ | `"v1"` (+16 alt) | constant | core.explain.constant | 14 | 1 |
| `path[2]` | ✓ | `"appointments"` (+5 alt) | constant | core.explain.constant | 14 | 1 |
| `path[3]` | ✓ | `req:GET /api/v1/slots#1:query.ignoreAppointment` (+8 alt) | correlated | core.explain.correlate | 14 | 14 |
| `header.content-type` | ✓ | `"application/json"` (+3 alt) | constant | core.explain.constant | 14 | 1 |
| `header.if-match` | ✓ | `resp:GET /api/v1/appointments/{}#0:header.etag` | correlated | core.explain.correlate | 14 | 14 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+4 alt) | constant | core.explain.baseurl | 14 | 1 |
| `header.x-client-version` | ✓ | `"2.14.0"` (+15 alt) | constant | core.explain.constant | 14 | 1 |
| `header.x-csrf-token` | ✓ | `req:POST /api/v1/appointments#0:header.x-csrf-token` (+2 alt) | correlated | core.explain.correlate | 14 | 14 |
| `header.x-request-id` | ✓ | `gen:uuid` — crypto.randomUUID (tap-verified) | generated | core.explain.generated | 14 | 14 |
| `cookie.hc_sid` | ✓ | `cookieJar:hc_sid` (+14 alt) | cookie | core.explain.cookiejar | 14 | 14 |
| `body$.changeReason` | ⚠ no heuristic explains it (unexplained) |  |  |  | 14 | 3 |
| `body$.slotId` | ⚠ no heuristic explains it (unexplained) |  |  |  | 14 | 14 |

### Outcomes (UI assertions → API assertions)

| Outcome | Status | Source |
|---|---|---|
| appointmentStatus | flagged | constant UI text "Cancelled" — not traced to any response (assert it via a response field override) |
| bookingStatus | flagged | no heuristic explains it (unexplained) |
| cancellationFee | settled | `input.expectedChangeFee` |
| changeResult | flagged | no heuristic explains it (unexplained) |
| rescheduledBadge | flagged | constant UI text "Rescheduled" — not traced to any response (assert it via a response field override) |

### Not replayed

| Request | Reason | Count |
|---|---|---|
| `GET /assets/styles.css#0` | static asset (stylesheet) [core.request.static] | 28 |
| `GET /assets/app.js#0` | static asset (script) [core.request.static] | 28 |

## Flow `new patient registration and booking > register and book — {row}`

Runs: 28 · rows: r01-bcx-primary-followup, r02-aetna-specialist-newpt, r03-selfpay-annual, r04-uhc-invalid-member-pt, r05-medicare-procedure, r06-bcx-preventive-lowercase-member, r07-selfpay-pt-no-email, r08-aetna-invalid-member-newpt, r09-uhc-primary-followup, r10-bcx-specialist-followup, r11-medicare-newpt-internal, r12-selfpay-specialist-followup, r13-aetna-lowercase-member-illness-cancel, r14-bcx-mixedcase-email-reschedule

| # | Step | Status codes | Condition | Poll | Fields settled |
|---|---|---|---|---|---|
| 1 | `GET /login#0` | 200 | always |  | 1/1 |
| 2 | `GET /api/v1/session#0` | 401 | always |  | 6/6 |
| 3 | `POST /api/v1/auth/login#0` | 200 | always |  | 12/12 |
| 4 | `GET /api/v1/insurance-plans#0` | 200 | always |  | 6/6 |
| 5 | `POST /api/v1/patients#0` | 201 | always |  | 13/18 |
| 6 | `GET /api/v1/patients/{}#0` | 200 | ⚠ step is present in some repeats of the same row and absent in others (rows r11-medicare-newpt-internal, r10-bcx-specialist-followup) — non-deterministic or state-dependent |  | 7/7 |
| 7 | `GET /api/v1/patients/pat_WPQCYRcvnG#0` | 200 | ⚠ step is present in some repeats of the same row and absent in others (rows r10-bcx-specialist-followup) — non-deterministic or state-dependent |  | 0/7 |
| 8 | `GET /api/v1/patients/pat_WWPzmoXbNn#0` | 200 | ⚠ step is present in some repeats of the same row and absent in others (rows r11-medicare-newpt-internal) — non-deterministic or state-dependent |  | 0/7 |
| 9 | `GET /api/v1/patients/pat_WPQCYRcvnG/appointments#0` | 200 | ⚠ step is present in some repeats of the same row and absent in others (rows r10-bcx-specialist-followup) — non-deterministic or state-dependent |  | 0/9 |
| 10 | `GET /api/v1/patients/pat_WWPzmoXbNn/appointments#0` | 200 | ⚠ step is present in some repeats of the same row and absent in others (rows r11-medicare-newpt-internal) — non-deterministic or state-dependent |  | 0/9 |
| 11 | `GET /api/v1/patients/{}/appointments#0` | 200 | ⚠ step is present in some repeats of the same row and absent in others (rows r11-medicare-newpt-internal, r10-bcx-specialist-followup) — non-deterministic or state-dependent |  | 9/9 |
| 12 | `GET /api/v1/patients/pat_WPQCYRcvnG#1` | 200 | ⚠ step is present in some repeats of the same row and absent in others (rows r10-bcx-specialist-followup) — non-deterministic or state-dependent |  | 0/7 |
| 13 | `GET /api/v1/patients/pat_WWPzmoXbNn#1` | 200 | ⚠ step is present in some repeats of the same row and absent in others (rows r11-medicare-newpt-internal) — non-deterministic or state-dependent |  | 0/7 |
| 14 | `GET /api/v1/patients/{}#1` | 200 | ⚠ step is present in some repeats of the same row and absent in others (rows r11-medicare-newpt-internal, r10-bcx-specialist-followup) — non-deterministic or state-dependent |  | 7/7 |
| 15 | `GET /api/v1/practitioners#0` | 200 | always |  | 6/6 |
| 16 | `GET /api/v1/visit-types#0` | 200 | always |  | 6/6 |
| 17 | `GET /api/v1/availability#0` | 200 | always |  | 10/10 |
| 18 | `GET /api/v1/slots#0` | 200 | always |  | 8/9 |
| 19 | `POST /api/v1/slot-holds#0` | 201 | always |  | 10/11 |
| 20 | `POST /api/v1/appointments#0` | 201 | always |  | 15/16 |
| 21 | `GET /api/v1/appointments/{}#0` | 200 | always | 1–4× | 7/7 |

### `GET /login#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"login"` | constant | core.explain.constant | 28 | 1 |

### `GET /api/v1/session#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"api"` | constant | core.explain.constant | 28 | 1 |
| `path[1]` | ✓ | `"v1"` | constant | core.explain.constant | 28 | 1 |
| `path[2]` | ✓ | `"session"` | constant | core.explain.constant | 28 | 1 |
| `header.x-client-version` | ✓ | `"2.14.0"` | constant | core.explain.constant | 28 | 1 |
| `header.x-request-id` | ✓ | `gen:uuid` — crypto.randomUUID (tap-verified) | generated | core.explain.generated | 28 | 28 |
| `cookie.hc_sid` | ✓ | `cookieJar:hc_sid` (+3 alt) | cookie | core.explain.cookiejar | 28 | 28 |

### `POST /api/v1/auth/login#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"api"` (+1 alt) | constant | core.explain.constant | 28 | 1 |
| `path[1]` | ✓ | `"v1"` (+1 alt) | constant | core.explain.constant | 28 | 1 |
| `path[2]` | ✓ | `"auth"` | constant | core.explain.constant | 28 | 1 |
| `path[3]` | ✓ | `"login"` (+1 alt) | constant | core.explain.constant | 28 | 1 |
| `header.content-type` | ✓ | `"application/json"` | constant | core.explain.constant | 28 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+1 alt) | constant | core.explain.baseurl | 28 | 1 |
| `header.x-client-version` | ✓ | `"2.14.0"` (+1 alt) | constant | core.explain.constant | 28 | 1 |
| `header.x-csrf-token` | ✓ | `resp:GET /login#0:html.meta.csrf-token` (+1 alt) | correlated | core.explain.correlate | 28 | 28 |
| `header.x-request-id` | ✓ | `gen:uuid` — crypto.randomUUID (tap-verified) | generated | core.explain.generated | 28 | 28 |
| `cookie.hc_sid` | ✓ | `cookieJar:hc_sid` (+4 alt) | cookie | core.explain.cookiejar | 28 | 28 |
| `body$.email` | ✓ | `input.staffEmail` | input | core.explain.input | 28 | 3 |
| `body$.password` | ✓ | `input.staffPassword` — secret | input | core.explain.input | 28 | 3 |

### `GET /api/v1/insurance-plans#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"api"` (+2 alt) | constant | core.explain.constant | 28 | 1 |
| `path[1]` | ✓ | `"v1"` (+2 alt) | constant | core.explain.constant | 28 | 1 |
| `path[2]` | ✓ | `"insurance-plans"` | constant | core.explain.constant | 28 | 1 |
| `header.x-client-version` | ✓ | `"2.14.0"` (+2 alt) | constant | core.explain.constant | 28 | 1 |
| `header.x-request-id` | ✓ | `gen:uuid` — crypto.randomUUID (tap-verified) | generated | core.explain.generated | 28 | 28 |
| `cookie.hc_sid` | ✓ | `cookieJar:hc_sid` (+1 alt) | cookie | core.explain.cookiejar | 28 | 28 |

### `POST /api/v1/patients#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"api"` (+3 alt) | constant | core.explain.constant | 28 | 1 |
| `path[1]` | ✓ | `"v1"` (+3 alt) | constant | core.explain.constant | 28 | 1 |
| `path[2]` | ✓ | `"patients"` | constant | core.explain.constant | 28 | 1 |
| `header.content-type` | ✓ | `"application/json"` (+1 alt) | constant | core.explain.constant | 28 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+2 alt) | constant | core.explain.baseurl | 28 | 1 |
| `header.x-client-version` | ✓ | `"2.14.0"` (+3 alt) | constant | core.explain.constant | 28 | 1 |
| `header.x-csrf-token` | ✓ | `resp:POST /api/v1/auth/login#0:body$.csrfToken` | correlated | core.explain.correlate | 28 | 28 |
| `header.x-request-id` | ✓ | `gen:uuid` — crypto.randomUUID (tap-verified) | generated | core.explain.generated | 28 | 28 |
| `cookie.hc_sid` | ✓ | `cookieJar:hc_sid` (+2 alt) | cookie | core.explain.cookiejar | 28 | 28 |
| `body$.coverage.memberId` | ✓ | `upper(input.memberId)` — optional: present in 22/28 runs | transformed | core.explain.input | 22 | 9 |
| `body$.coverage.planId` | ✓ | `pickJson(resp:GET /api/v1/insurance-plans#0:json, input.planName; {"arr":"$.items","key":"$.name","field":"$.id"})` — record looked up by key optional: present in 22/28 runs | correlated | learned.explain.keyed-lookup | 22 | 4 |
| `body$.coverage.type` | ⚠ no heuristic explains it (unexplained) |  |  |  | 28 | 2 |
| `body$.dateOfBirth` | ⚠ no heuristic explains it (unexplained) |  |  |  | 28 | 14 |
| `body$.email` | ⚠ no heuristic explains it (unexplained) |  |  |  | 28 | 13 |
| `body$.firstName` | ✓ | `input.firstName` | input | core.explain.input | 28 | 14 |
| `body$.lastName` | ✓ | `input.lastName` | input | core.explain.input | 28 | 14 |
| `body$.phone` | ⚠ no heuristic explains it (unexplained) |  |  |  | 28 | 14 |
| `body$.sex` | ⚠ no heuristic explains it (unexplained) |  |  |  | 28 | 4 |

### `GET /api/v1/patients/{}#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"api"` (+5 alt) | constant | core.explain.constant | 26 | 1 |
| `path[1]` | ✓ | `"v1"` (+5 alt) | constant | core.explain.constant | 26 | 1 |
| `path[2]` | ✓ | `"patients"` (+3 alt) | constant | core.explain.constant | 26 | 1 |
| `path[3]` | ✓ | `resp:POST /api/v1/patients#0:body$.id` (+2 alt) | correlated | core.explain.correlate | 26 | 26 |
| `header.x-client-version` | ✓ | `"2.14.0"` (+4 alt) | constant | core.explain.constant | 26 | 1 |
| `header.x-request-id` | ✓ | `gen:uuid` — crypto.randomUUID (tap-verified) | generated | core.explain.generated | 26 | 26 |
| `cookie.hc_sid` | ✓ | `cookieJar:hc_sid` (+3 alt) | cookie | core.explain.cookiejar | 26 | 26 |

### `GET /api/v1/patients/pat_WPQCYRcvnG#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `path[1]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `path[2]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `path[3]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `header.x-client-version` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `header.x-request-id` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `cookie.hc_sid` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |

### `GET /api/v1/patients/pat_WWPzmoXbNn#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `path[1]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `path[2]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `path[3]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `header.x-client-version` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `header.x-request-id` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `cookie.hc_sid` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |

### `GET /api/v1/patients/pat_WPQCYRcvnG/appointments#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `path[1]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `path[2]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `path[3]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `path[4]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `query.scope` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `header.x-client-version` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `header.x-request-id` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `cookie.hc_sid` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |

### `GET /api/v1/patients/pat_WWPzmoXbNn/appointments#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `path[1]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `path[2]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `path[3]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `path[4]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `query.scope` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `header.x-client-version` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `header.x-request-id` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `cookie.hc_sid` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |

### `GET /api/v1/patients/{}/appointments#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"api"` (+6 alt) | constant | core.explain.constant | 26 | 1 |
| `path[1]` | ✓ | `"v1"` (+6 alt) | constant | core.explain.constant | 26 | 1 |
| `path[2]` | ✓ | `"patients"` (+4 alt) | constant | core.explain.constant | 26 | 1 |
| `path[3]` | ✓ | `resp:GET /api/v1/patients/{}#0:body$.id` (+4 alt) | correlated | core.explain.correlate | 26 | 26 |
| `path[4]` | ✓ | `"appointments"` | constant | core.explain.constant | 26 | 1 |
| `query.scope` | ✓ | `"upcoming"` | constant | core.explain.constant | 26 | 1 |
| `header.x-client-version` | ✓ | `"2.14.0"` (+5 alt) | constant | core.explain.constant | 26 | 1 |
| `header.x-request-id` | ✓ | `gen:uuid` — crypto.randomUUID (tap-verified) | generated | core.explain.generated | 26 | 26 |
| `cookie.hc_sid` | ✓ | `cookieJar:hc_sid` (+4 alt) | cookie | core.explain.cookiejar | 26 | 26 |

### `GET /api/v1/patients/pat_WPQCYRcvnG#1`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `path[1]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `path[2]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `path[3]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `header.x-client-version` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `header.x-request-id` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `cookie.hc_sid` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |

### `GET /api/v1/patients/pat_WWPzmoXbNn#1`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `path[1]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `path[2]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `path[3]` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `header.x-client-version` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `header.x-request-id` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |
| `cookie.hc_sid` | ⚠ observed in only one run — not enough evidence |  |  |  | 1 | 1 |

### `GET /api/v1/patients/{}#1`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"api"` (+7 alt) | constant | core.explain.constant | 26 | 1 |
| `path[1]` | ✓ | `"v1"` (+7 alt) | constant | core.explain.constant | 26 | 1 |
| `path[2]` | ✓ | `"patients"` (+5 alt) | constant | core.explain.constant | 26 | 1 |
| `path[3]` | ✓ | `req:GET /api/v1/patients/{}/appointments#0:path[3]` (+5 alt) | correlated | core.explain.correlate | 26 | 26 |
| `header.x-client-version` | ✓ | `"2.14.0"` (+6 alt) | constant | core.explain.constant | 26 | 1 |
| `header.x-request-id` | ✓ | `gen:uuid` — crypto.randomUUID (tap-verified) | generated | core.explain.generated | 26 | 26 |
| `cookie.hc_sid` | ✓ | `cookieJar:hc_sid` (+5 alt) | cookie | core.explain.cookiejar | 26 | 26 |

### `GET /api/v1/practitioners#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"api"` (+5 alt) | constant | core.explain.constant | 28 | 1 |
| `path[1]` | ✓ | `"v1"` (+5 alt) | constant | core.explain.constant | 28 | 1 |
| `path[2]` | ✓ | `"practitioners"` | constant | core.explain.constant | 28 | 1 |
| `header.x-client-version` | ✓ | `"2.14.0"` (+4 alt) | constant | core.explain.constant | 28 | 1 |
| `header.x-request-id` | ✓ | `gen:uuid` — crypto.randomUUID (tap-verified) | generated | core.explain.generated | 28 | 28 |
| `cookie.hc_sid` | ✓ | `cookieJar:hc_sid` (+3 alt) | cookie | core.explain.cookiejar | 28 | 28 |

### `GET /api/v1/visit-types#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"api"` (+6 alt) | constant | core.explain.constant | 28 | 1 |
| `path[1]` | ✓ | `"v1"` (+6 alt) | constant | core.explain.constant | 28 | 1 |
| `path[2]` | ✓ | `"visit-types"` | constant | core.explain.constant | 28 | 1 |
| `header.x-client-version` | ✓ | `"2.14.0"` (+5 alt) | constant | core.explain.constant | 28 | 1 |
| `header.x-request-id` | ✓ | `gen:uuid` — crypto.randomUUID (tap-verified) | generated | core.explain.generated | 28 | 28 |
| `cookie.hc_sid` | ✓ | `cookieJar:hc_sid` (+4 alt) | cookie | core.explain.cookiejar | 28 | 28 |

### `GET /api/v1/availability#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"api"` (+7 alt) | constant | core.explain.constant | 28 | 1 |
| `path[1]` | ✓ | `"v1"` (+7 alt) | constant | core.explain.constant | 28 | 1 |
| `path[2]` | ✓ | `"availability"` | constant | core.explain.constant | 28 | 1 |
| `query.from` | ✓ | `dateRule(clock:ymd; {"rule":"+1d"})` (+1 alt) | clock | learned.explain.relative-date | 28 | 1 |
| `query.practitionerId` | ✓ | `pickJson(resp:GET /api/v1/practitioners#0:json, input.practitioner; {"arr":"$.items","key":"$.name","field":"$.id"})` — record looked up by key | correlated | learned.explain.keyed-lookup | 28 | 4 |
| `query.to` | ✓ | `dateRule(clock:ymd; {"rule":"+14d"})` | clock | learned.explain.relative-date | 28 | 1 |
| `query.visitTypeId` | ✓ | `pickJson(resp:GET /api/v1/visit-types#0:json, input.visitType; {"arr":"$.items","key":"$.name","field":"$.id"})` — record looked up by key | correlated | learned.explain.keyed-lookup | 28 | 4 |
| `header.x-client-version` | ✓ | `"2.14.0"` (+6 alt) | constant | core.explain.constant | 28 | 1 |
| `header.x-request-id` | ✓ | `gen:uuid` — crypto.randomUUID (tap-verified) | generated | core.explain.generated | 28 | 28 |
| `cookie.hc_sid` | ✓ | `cookieJar:hc_sid` (+5 alt) | cookie | core.explain.cookiejar | 28 | 28 |

### `GET /api/v1/slots#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"api"` (+8 alt) | constant | core.explain.constant | 28 | 1 |
| `path[1]` | ✓ | `"v1"` (+8 alt) | constant | core.explain.constant | 28 | 1 |
| `path[2]` | ✓ | `"slots"` | constant | core.explain.constant | 28 | 1 |
| `query.date` | ⚠ no heuristic explains it (unexplained) |  |  |  | 28 | 10 |
| `query.practitionerId` | ✓ | `resp:GET /api/v1/availability#0:body$.practitionerId` (+2 alt) | correlated | core.explain.correlate | 28 | 4 |
| `query.visitTypeId` | ✓ | `resp:GET /api/v1/availability#0:body$.visitTypeId` (+2 alt) | correlated | core.explain.correlate | 28 | 4 |
| `header.x-client-version` | ✓ | `"2.14.0"` (+7 alt) | constant | core.explain.constant | 28 | 1 |
| `header.x-request-id` | ✓ | `gen:uuid` — crypto.randomUUID (tap-verified) | generated | core.explain.generated | 28 | 28 |
| `cookie.hc_sid` | ✓ | `cookieJar:hc_sid` (+6 alt) | cookie | core.explain.cookiejar | 28 | 28 |

### `POST /api/v1/slot-holds#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"api"` (+9 alt) | constant | core.explain.constant | 28 | 1 |
| `path[1]` | ✓ | `"v1"` (+9 alt) | constant | core.explain.constant | 28 | 1 |
| `path[2]` | ✓ | `"slot-holds"` | constant | core.explain.constant | 28 | 1 |
| `header.content-type` | ✓ | `"application/json"` (+2 alt) | constant | core.explain.constant | 28 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+3 alt) | constant | core.explain.baseurl | 28 | 1 |
| `header.x-client-version` | ✓ | `"2.14.0"` (+8 alt) | constant | core.explain.constant | 28 | 1 |
| `header.x-csrf-token` | ✓ | `req:POST /api/v1/patients#0:header.x-csrf-token` (+1 alt) | correlated | core.explain.correlate | 28 | 28 |
| `header.x-request-id` | ✓ | `gen:uuid` — crypto.randomUUID (tap-verified) | generated | core.explain.generated | 28 | 28 |
| `cookie.hc_sid` | ✓ | `cookieJar:hc_sid` (+7 alt) | cookie | core.explain.cookiejar | 28 | 28 |
| `body$.slotId` | ⚠ no heuristic explains it (unexplained) |  |  |  | 28 | 28 |
| `body$.visitTypeId` | ✓ | `resp:GET /api/v1/slots#0:body$.visitTypeId` (+4 alt) | correlated | core.explain.correlate | 28 | 4 |

### `POST /api/v1/appointments#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"api"` (+10 alt) | constant | core.explain.constant | 28 | 1 |
| `path[1]` | ✓ | `"v1"` (+10 alt) | constant | core.explain.constant | 28 | 1 |
| `path[2]` | ✓ | `"appointments"` | constant | core.explain.constant | 28 | 1 |
| `header.content-type` | ✓ | `"application/json"` (+3 alt) | constant | core.explain.constant | 28 | 1 |
| `header.idempotency-key` | ✓ | `gen:uuid` — crypto.randomUUID (tap-verified) | generated | core.explain.generated | 28 | 28 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+4 alt) | constant | core.explain.baseurl | 28 | 1 |
| `header.x-client-version` | ✓ | `"2.14.0"` (+9 alt) | constant | core.explain.constant | 28 | 1 |
| `header.x-csrf-token` | ✓ | `req:POST /api/v1/slot-holds#0:header.x-csrf-token` (+2 alt) | correlated | core.explain.correlate | 28 | 28 |
| `header.x-request-id` | ✓ | `gen:uuid` — crypto.randomUUID (tap-verified) | generated | core.explain.generated | 28 | 28 |
| `cookie.hc_sid` | ✓ | `cookieJar:hc_sid` (+8 alt) | cookie | core.explain.cookiejar | 28 | 28 |
| `body$.holdToken` | ✓ | `resp:POST /api/v1/slot-holds#0:body$.holdToken` | correlated | core.explain.correlate | 28 | 28 |
| `body$.patientId` | ✓ | `resp:POST /api/v1/patients#0:body$.id` (+2 alt) | correlated | core.explain.correlate | 28 | 28 |
| `body$.practitionerId` | ✓ | `resp:GET /api/v1/slots#0:body$.practitionerId` (+4 alt) | correlated | core.explain.correlate | 28 | 4 |
| `body$.reason` | ✓ | `input.reason` | input | core.explain.input | 28 | 14 |
| `body$.reminderChannel` | ⚠ no heuristic explains it (unexplained) |  |  |  | 28 | 2 |
| `body$.visitTypeId` | ✓ | `req:POST /api/v1/slot-holds#0:body$.visitTypeId` (+5 alt) | correlated | core.explain.correlate | 28 | 4 |

### `GET /api/v1/appointments/{}#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"api"` (+12 alt) | constant | core.explain.constant | 28 | 1 |
| `path[1]` | ✓ | `"v1"` (+12 alt) | constant | core.explain.constant | 28 | 1 |
| `path[2]` | ✓ | `"appointments"` (+3 alt) | constant | core.explain.constant | 28 | 1 |
| `path[3]` | ✓ | `resp:POST /api/v1/appointments#0:body$.id` (+3 alt) | correlated | core.explain.correlate | 28 | 28 |
| `header.x-client-version` | ✓ | `"2.14.0"` (+10 alt) | constant | core.explain.constant | 28 | 1 |
| `header.x-request-id` | ✓ | `gen:uuid` — crypto.randomUUID (tap-verified) | generated | core.explain.generated | 28 | 28 |
| `cookie.hc_sid` | ✓ | `cookieJar:hc_sid` (+9 alt) | cookie | core.explain.cookiejar | 28 | 28 |

### Outcomes (UI assertions → API assertions)

| Outcome | Status | Source |
|---|---|---|
| amountDue | settled | `input.expectedAmountDue` |
| appointmentStatus | settled | `input.expectedStatus` |
| confirmationCode | settled | `resp:GET /api/v1/appointments/{}#0:body$.confirmationCode` |
| patientMrn | settled | `resp:POST /api/v1/patients#0:body$.mrn` |

### Not replayed

| Request | Reason | Count |
|---|---|---|
| `GET /assets/styles.css#0` | static asset (stylesheet) [core.request.static] | 28 |
| `GET /assets/app.js#0` | static asset (script) [core.request.static] | 28 |

## Residue (needs a heuristic, more grid rows, or an override)

- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|GET /api/v1/patients/{}#0|path[3]` — no heuristic explains it (unexplained) · samples: `pat_p9Rt2mXe4A`, `pat_m1Gx5vRb7N`, `pat_b2Lw7nYc1F`, `pat_h6Qs1zKd8M`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|GET /api/v1/slots#0|query.date` — no heuristic explains it (unexplained) · samples: `2026-12-04`, `2026-12-03`, `2026-12-01`, `2026-12-07`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|POST /api/v1/slot-holds#0|body$.slotId` — no heuristic explains it (unexplained) · samples: `cHJjXzJuSDZ2TDNkfDIwMjYtMTItMDR8MDg6MDA`, `cHJjXzJuSDZ2TDNkfDIwMjYtMTItMDR8MDg6MTU`, `cHJjXzRrVDltWjJhfDIwMjYtMTItMDN8MTM6MDA`, `cHJjXzRrVDltWjJhfDIwMjYtMTItMDN8MTM6MTU`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|POST /api/v1/appointments#0|body$.reminderChannel` — no heuristic explains it (unexplained) · samples: `email`, `sms`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|GET /api/v1/appointments/apt_NPxrvsMEnEXL#0|path[0]` — observed in only one run — not enough evidence · samples: `api`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|GET /api/v1/appointments/apt_NPxrvsMEnEXL#0|path[1]` — observed in only one run — not enough evidence · samples: `v1`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|GET /api/v1/appointments/apt_NPxrvsMEnEXL#0|path[2]` — observed in only one run — not enough evidence · samples: `appointments`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|GET /api/v1/appointments/apt_NPxrvsMEnEXL#0|path[3]` — observed in only one run — not enough evidence · samples: `apt_NPxrvsMEnEXL`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|GET /api/v1/appointments/apt_NPxrvsMEnEXL#0|header.x-client-version` — observed in only one run — not enough evidence · samples: `2.14.0`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|GET /api/v1/appointments/apt_NPxrvsMEnEXL#0|header.x-request-id` — observed in only one run — not enough evidence · samples: `9abab724-c182-4d08-a8b9-655c58c3e441`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|GET /api/v1/appointments/apt_NPxrvsMEnEXL#0|cookie.hc_sid` — observed in only one run — not enough evidence · samples: `ZXaEYuOwAad97bjm2Q4HAXy1aEpms3sal9ffe_eBRx0`
- **branch** `existing patient: book then reschedule or cancel > {changeAction} — {row}|GET /api/v1/appointments/apt_NPxrvsMEnEXL#0|<branch>` — step is present in some repeats of the same row and absent in others (rows r06-bcx-preventive-lowercase-member) — non-deterministic or state-dependent
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|GET /api/v1/appointments/apt_VSmGPHJRxqiN#0|path[0]` — observed in only one run — not enough evidence · samples: `api`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|GET /api/v1/appointments/apt_VSmGPHJRxqiN#0|path[1]` — observed in only one run — not enough evidence · samples: `v1`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|GET /api/v1/appointments/apt_VSmGPHJRxqiN#0|path[2]` — observed in only one run — not enough evidence · samples: `appointments`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|GET /api/v1/appointments/apt_VSmGPHJRxqiN#0|path[3]` — observed in only one run — not enough evidence · samples: `apt_VSmGPHJRxqiN`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|GET /api/v1/appointments/apt_VSmGPHJRxqiN#0|header.x-client-version` — observed in only one run — not enough evidence · samples: `2.14.0`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|GET /api/v1/appointments/apt_VSmGPHJRxqiN#0|header.x-request-id` — observed in only one run — not enough evidence · samples: `af3a7d4b-75f4-4b4d-b349-023f534506f2`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|GET /api/v1/appointments/apt_VSmGPHJRxqiN#0|cookie.hc_sid` — observed in only one run — not enough evidence · samples: `FYSGyunB51Nx5f3CFjTe4SuVw9_PcnGhv6DWqOWQZaA`
- **branch** `existing patient: book then reschedule or cancel > {changeAction} — {row}|GET /api/v1/appointments/apt_VSmGPHJRxqiN#0|<branch>` — step is present in some repeats of the same row and absent in others (rows r06-bcx-preventive-lowercase-member) — non-deterministic or state-dependent
- **branch** `existing patient: book then reschedule or cancel > {changeAction} — {row}|GET /api/v1/appointments/{}#0|<branch>` — step is present in some repeats of the same row and absent in others (rows r13-aetna-lowercase-member-illness-cancel) — non-deterministic or state-dependent
- **poll** `existing patient: book then reschedule or cancel > {changeAction} — {row}|GET /api/v1/appointments/{}#0|<poll>` — repeated 1–4 times; no response field marks the final attempt
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|GET /api/v1/appointments/apt_yPPPOgCcTMrG#0|path[0]` — observed in only one run — not enough evidence · samples: `api`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|GET /api/v1/appointments/apt_yPPPOgCcTMrG#0|path[1]` — observed in only one run — not enough evidence · samples: `v1`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|GET /api/v1/appointments/apt_yPPPOgCcTMrG#0|path[2]` — observed in only one run — not enough evidence · samples: `appointments`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|GET /api/v1/appointments/apt_yPPPOgCcTMrG#0|path[3]` — observed in only one run — not enough evidence · samples: `apt_yPPPOgCcTMrG`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|GET /api/v1/appointments/apt_yPPPOgCcTMrG#0|header.x-client-version` — observed in only one run — not enough evidence · samples: `2.14.0`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|GET /api/v1/appointments/apt_yPPPOgCcTMrG#0|header.x-request-id` — observed in only one run — not enough evidence · samples: `972c0d10-32b6-4665-b0c4-5125b9658874`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|GET /api/v1/appointments/apt_yPPPOgCcTMrG#0|cookie.hc_sid` — observed in only one run — not enough evidence · samples: `GwonzjQHxHZmOorwT7eORPW36M95a4FCJ0Q9pVza5rc`
- **branch** `existing patient: book then reschedule or cancel > {changeAction} — {row}|GET /api/v1/appointments/apt_yPPPOgCcTMrG#0|<branch>` — step is present in some repeats of the same row and absent in others (rows r13-aetna-lowercase-member-illness-cancel) — non-deterministic or state-dependent
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|GET /api/v1/slots#1|query.date` — no heuristic explains it (unexplained) · samples: `2026-12-07`, `2026-12-08`, `2026-12-01`, `2026-11-27`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|POST /api/v1/appointments/apt_yPPPOgCcTMrG/{}#0|path[0]` — observed in only one run — not enough evidence · samples: `api`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|POST /api/v1/appointments/apt_yPPPOgCcTMrG/{}#0|path[1]` — observed in only one run — not enough evidence · samples: `v1`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|POST /api/v1/appointments/apt_yPPPOgCcTMrG/{}#0|path[2]` — observed in only one run — not enough evidence · samples: `appointments`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|POST /api/v1/appointments/apt_yPPPOgCcTMrG/{}#0|path[3]` — observed in only one run — not enough evidence · samples: `apt_yPPPOgCcTMrG`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|POST /api/v1/appointments/apt_yPPPOgCcTMrG/{}#0|path[4]` — observed in only one run — not enough evidence · samples: `cancel`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|POST /api/v1/appointments/apt_yPPPOgCcTMrG/{}#0|header.content-type` — observed in only one run — not enough evidence · samples: `application/json`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|POST /api/v1/appointments/apt_yPPPOgCcTMrG/{}#0|header.if-match` — observed in only one run — not enough evidence · samples: `W/"apt_yPPPOgCcTMrG.2"`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|POST /api/v1/appointments/apt_yPPPOgCcTMrG/{}#0|header.origin` — observed in only one run — not enough evidence · samples: `http://localhost:4701`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|POST /api/v1/appointments/apt_yPPPOgCcTMrG/{}#0|header.x-client-version` — observed in only one run — not enough evidence · samples: `2.14.0`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|POST /api/v1/appointments/apt_yPPPOgCcTMrG/{}#0|header.x-csrf-token` — observed in only one run — not enough evidence · samples: `fsw1s7TtpMRiFY1PeMtq_rgVZxUYkj5W1zoFRWMqzyA`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|POST /api/v1/appointments/apt_yPPPOgCcTMrG/{}#0|header.x-request-id` — observed in only one run — not enough evidence · samples: `b2637164-cd74-4c4c-810e-593b66645ec2`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|POST /api/v1/appointments/apt_yPPPOgCcTMrG/{}#0|cookie.hc_sid` — observed in only one run — not enough evidence · samples: `GwonzjQHxHZmOorwT7eORPW36M95a4FCJ0Q9pVza5rc`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|POST /api/v1/appointments/apt_yPPPOgCcTMrG/{}#0|body$.reasonCode` — observed in only one run — not enough evidence · samples: `illness`
- **branch** `existing patient: book then reschedule or cancel > {changeAction} — {row}|POST /api/v1/appointments/apt_yPPPOgCcTMrG/{}#0|<branch>` — step is present in some repeats of the same row and absent in others (rows r13-aetna-lowercase-member-illness-cancel) — non-deterministic or state-dependent
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|POST /api/v1/appointments/{}/{}#0|body$.reasonCode` — no heuristic explains it (unexplained) · samples: `clinic_initiated`, `no_longer_needed`, `patient_request`, `illness`
- **branch** `existing patient: book then reschedule or cancel > {changeAction} — {row}|POST /api/v1/appointments/{}/{}#0|<branch>` — step is present in some repeats of the same row and absent in others (rows r13-aetna-lowercase-member-illness-cancel) — non-deterministic or state-dependent
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|PATCH /api/v1/appointments/apt_NPxrvsMEnEXL#0|path[0]` — observed in only one run — not enough evidence · samples: `api`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|PATCH /api/v1/appointments/apt_NPxrvsMEnEXL#0|path[1]` — observed in only one run — not enough evidence · samples: `v1`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|PATCH /api/v1/appointments/apt_NPxrvsMEnEXL#0|path[2]` — observed in only one run — not enough evidence · samples: `appointments`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|PATCH /api/v1/appointments/apt_NPxrvsMEnEXL#0|path[3]` — observed in only one run — not enough evidence · samples: `apt_NPxrvsMEnEXL`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|PATCH /api/v1/appointments/apt_NPxrvsMEnEXL#0|header.content-type` — observed in only one run — not enough evidence · samples: `application/json`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|PATCH /api/v1/appointments/apt_NPxrvsMEnEXL#0|header.if-match` — observed in only one run — not enough evidence · samples: `W/"apt_NPxrvsMEnEXL.2"`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|PATCH /api/v1/appointments/apt_NPxrvsMEnEXL#0|header.origin` — observed in only one run — not enough evidence · samples: `http://localhost:4701`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|PATCH /api/v1/appointments/apt_NPxrvsMEnEXL#0|header.x-client-version` — observed in only one run — not enough evidence · samples: `2.14.0`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|PATCH /api/v1/appointments/apt_NPxrvsMEnEXL#0|header.x-csrf-token` — observed in only one run — not enough evidence · samples: `EkzP40q2Ab39E_mdek7qs8IMXp934sltnq-x7N-hRxE`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|PATCH /api/v1/appointments/apt_NPxrvsMEnEXL#0|header.x-request-id` — observed in only one run — not enough evidence · samples: `2bb12f9d-9f93-47f6-b02c-e7994ed77672`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|PATCH /api/v1/appointments/apt_NPxrvsMEnEXL#0|cookie.hc_sid` — observed in only one run — not enough evidence · samples: `ZXaEYuOwAad97bjm2Q4HAXy1aEpms3sal9ffe_eBRx0`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|PATCH /api/v1/appointments/apt_NPxrvsMEnEXL#0|body$.changeReason` — observed in only one run — not enough evidence · samples: `patient_request`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|PATCH /api/v1/appointments/apt_NPxrvsMEnEXL#0|body$.slotId` — observed in only one run — not enough evidence · samples: `cHJjXzhiVzF4UTdjfDIwMjYtMTItMDN8MDg6MDA`
- **branch** `existing patient: book then reschedule or cancel > {changeAction} — {row}|PATCH /api/v1/appointments/apt_NPxrvsMEnEXL#0|<branch>` — step is present in some repeats of the same row and absent in others (rows r06-bcx-preventive-lowercase-member) — non-deterministic or state-dependent
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|PATCH /api/v1/appointments/apt_VSmGPHJRxqiN#0|path[0]` — observed in only one run — not enough evidence · samples: `api`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|PATCH /api/v1/appointments/apt_VSmGPHJRxqiN#0|path[1]` — observed in only one run — not enough evidence · samples: `v1`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|PATCH /api/v1/appointments/apt_VSmGPHJRxqiN#0|path[2]` — observed in only one run — not enough evidence · samples: `appointments`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|PATCH /api/v1/appointments/apt_VSmGPHJRxqiN#0|path[3]` — observed in only one run — not enough evidence · samples: `apt_VSmGPHJRxqiN`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|PATCH /api/v1/appointments/apt_VSmGPHJRxqiN#0|header.content-type` — observed in only one run — not enough evidence · samples: `application/json`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|PATCH /api/v1/appointments/apt_VSmGPHJRxqiN#0|header.if-match` — observed in only one run — not enough evidence · samples: `W/"apt_VSmGPHJRxqiN.2"`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|PATCH /api/v1/appointments/apt_VSmGPHJRxqiN#0|header.origin` — observed in only one run — not enough evidence · samples: `http://localhost:4701`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|PATCH /api/v1/appointments/apt_VSmGPHJRxqiN#0|header.x-client-version` — observed in only one run — not enough evidence · samples: `2.14.0`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|PATCH /api/v1/appointments/apt_VSmGPHJRxqiN#0|header.x-csrf-token` — observed in only one run — not enough evidence · samples: `DjBzvW-pEdwhz0iHmcMIFD-gOYmd3BsGeEY1QxIyJ2U`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|PATCH /api/v1/appointments/apt_VSmGPHJRxqiN#0|header.x-request-id` — observed in only one run — not enough evidence · samples: `11816ff5-d347-477b-bda7-b7db2e08c9fa`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|PATCH /api/v1/appointments/apt_VSmGPHJRxqiN#0|cookie.hc_sid` — observed in only one run — not enough evidence · samples: `FYSGyunB51Nx5f3CFjTe4SuVw9_PcnGhv6DWqOWQZaA`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|PATCH /api/v1/appointments/apt_VSmGPHJRxqiN#0|body$.changeReason` — observed in only one run — not enough evidence · samples: `patient_request`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|PATCH /api/v1/appointments/apt_VSmGPHJRxqiN#0|body$.slotId` — observed in only one run — not enough evidence · samples: `cHJjXzhiVzF4UTdjfDIwMjYtMTItMDN8MDg6MzA`
- **branch** `existing patient: book then reschedule or cancel > {changeAction} — {row}|PATCH /api/v1/appointments/apt_VSmGPHJRxqiN#0|<branch>` — step is present in some repeats of the same row and absent in others (rows r06-bcx-preventive-lowercase-member) — non-deterministic or state-dependent
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|PATCH /api/v1/appointments/{}#0|body$.changeReason` — no heuristic explains it (unexplained) · samples: `practitioner_unavailable`, `scheduling_error`, `patient_request`
- **field** `existing patient: book then reschedule or cancel > {changeAction} — {row}|PATCH /api/v1/appointments/{}#0|body$.slotId` — no heuristic explains it (unexplained) · samples: `cHJjXzRrVDltWjJhfDIwMjYtMTItMDd8MDg6MDA`, `cHJjXzRrVDltWjJhfDIwMjYtMTItMDd8MDg6MTU`, `cHJjXzhiVzF4UTdjfDIwMjYtMTItMDh8MTM6MDA`, `cHJjXzhiVzF4UTdjfDIwMjYtMTItMDh8MTM6MzA`
- **branch** `existing patient: book then reschedule or cancel > {changeAction} — {row}|PATCH /api/v1/appointments/{}#0|<branch>` — no single feature explains when this step happens
- **outcome** `existing patient: book then reschedule or cancel > {changeAction} — {row}|<outcome>|appointmentStatus` — constant UI text "Cancelled" — not traced to any response (assert it via a response field override) · samples: `Cancelled`
- **outcome** `existing patient: book then reschedule or cancel > {changeAction} — {row}|<outcome>|bookingStatus` — no heuristic explains it (unexplained) · samples: `Confirmed`, `Insurance review`
- **outcome** `existing patient: book then reschedule or cancel > {changeAction} — {row}|<outcome>|changeResult` — no heuristic explains it (unexplained) · samples: `Appointment moved to Mon, Dec 7 · 8:00 AM`, `Appointment moved to Mon, Dec 7 · 8:15 AM`, `Appointment moved to Tue, Dec 8 · 1:00 PM`, `Appointment moved to Tue, Dec 8 · 1:30 PM`
- **outcome** `existing patient: book then reschedule or cancel > {changeAction} — {row}|<outcome>|rescheduledBadge` — constant UI text "Rescheduled" — not traced to any response (assert it via a response field override) · samples: `Rescheduled`
- **shape** `new patient registration and booking > register and book — {row}|POST /api/v1/patients#0|<shape>` — request body structure differs across runs (2 shapes) — replay needs a rule for which shape to send
- **field** `new patient registration and booking > register and book — {row}|POST /api/v1/patients#0|body$.coverage.type` — no heuristic explains it (unexplained) · samples: `self_pay`, `insurance`
- **field** `new patient registration and booking > register and book — {row}|POST /api/v1/patients#0|body$.dateOfBirth` — no heuristic explains it (unexplained) · samples: `1987-04-03`, `1952-09-15`, `1994-07-23`, `1990-05-30`
- **field** `new patient registration and booking > register and book — {row}|POST /api/v1/patients#0|body$.email` — no heuristic explains it (unexplained) · samples: `jamal.carter@example.com`, `amelia.novak@example.org`, `isabella.moreau@example.com`, `wei.zhang@example.com`
- **field** `new patient registration and booking > register and book — {row}|POST /api/v1/patients#0|body$.phone` — no heuristic explains it (unexplained) · samples: `+16305550177`, `+18475550122`, `+17735550199`, `+13125550176`
- **field** `new patient registration and booking > register and book — {row}|POST /api/v1/patients#0|body$.sex` — no heuristic explains it (unexplained) · samples: `male`, `female`, `unknown`, `other`
- **branch** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/{}#0|<branch>` — step is present in some repeats of the same row and absent in others (rows r11-medicare-newpt-internal, r10-bcx-specialist-followup) — non-deterministic or state-dependent
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WPQCYRcvnG#0|path[0]` — observed in only one run — not enough evidence · samples: `api`
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WPQCYRcvnG#0|path[1]` — observed in only one run — not enough evidence · samples: `v1`
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WPQCYRcvnG#0|path[2]` — observed in only one run — not enough evidence · samples: `patients`
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WPQCYRcvnG#0|path[3]` — observed in only one run — not enough evidence · samples: `pat_WPQCYRcvnG`
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WPQCYRcvnG#0|header.x-client-version` — observed in only one run — not enough evidence · samples: `2.14.0`
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WPQCYRcvnG#0|header.x-request-id` — observed in only one run — not enough evidence · samples: `ffcd79ff-1567-4f01-bd39-3686e5d9bceb`
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WPQCYRcvnG#0|cookie.hc_sid` — observed in only one run — not enough evidence · samples: `PDek69NqfizIERcafbv9dZv9XLq_FcN4u1Z2mE2SFAI`
- **branch** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WPQCYRcvnG#0|<branch>` — step is present in some repeats of the same row and absent in others (rows r10-bcx-specialist-followup) — non-deterministic or state-dependent
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WWPzmoXbNn#0|path[0]` — observed in only one run — not enough evidence · samples: `api`
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WWPzmoXbNn#0|path[1]` — observed in only one run — not enough evidence · samples: `v1`
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WWPzmoXbNn#0|path[2]` — observed in only one run — not enough evidence · samples: `patients`
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WWPzmoXbNn#0|path[3]` — observed in only one run — not enough evidence · samples: `pat_WWPzmoXbNn`
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WWPzmoXbNn#0|header.x-client-version` — observed in only one run — not enough evidence · samples: `2.14.0`
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WWPzmoXbNn#0|header.x-request-id` — observed in only one run — not enough evidence · samples: `60bf5c43-9633-432d-afd8-8bbf740b1cdc`
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WWPzmoXbNn#0|cookie.hc_sid` — observed in only one run — not enough evidence · samples: `CPBFn0LSvqNSthfvuiIG-BMTpgiSV3fgX8WXDE-I6Oc`
- **branch** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WWPzmoXbNn#0|<branch>` — step is present in some repeats of the same row and absent in others (rows r11-medicare-newpt-internal) — non-deterministic or state-dependent
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WPQCYRcvnG/appointments#0|path[0]` — observed in only one run — not enough evidence · samples: `api`
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WPQCYRcvnG/appointments#0|path[1]` — observed in only one run — not enough evidence · samples: `v1`
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WPQCYRcvnG/appointments#0|path[2]` — observed in only one run — not enough evidence · samples: `patients`
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WPQCYRcvnG/appointments#0|path[3]` — observed in only one run — not enough evidence · samples: `pat_WPQCYRcvnG`
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WPQCYRcvnG/appointments#0|path[4]` — observed in only one run — not enough evidence · samples: `appointments`
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WPQCYRcvnG/appointments#0|query.scope` — observed in only one run — not enough evidence · samples: `upcoming`
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WPQCYRcvnG/appointments#0|header.x-client-version` — observed in only one run — not enough evidence · samples: `2.14.0`
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WPQCYRcvnG/appointments#0|header.x-request-id` — observed in only one run — not enough evidence · samples: `753ce823-9e5e-4c2a-8add-7470d3cd4687`
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WPQCYRcvnG/appointments#0|cookie.hc_sid` — observed in only one run — not enough evidence · samples: `PDek69NqfizIERcafbv9dZv9XLq_FcN4u1Z2mE2SFAI`
- **branch** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WPQCYRcvnG/appointments#0|<branch>` — step is present in some repeats of the same row and absent in others (rows r10-bcx-specialist-followup) — non-deterministic or state-dependent
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WWPzmoXbNn/appointments#0|path[0]` — observed in only one run — not enough evidence · samples: `api`
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WWPzmoXbNn/appointments#0|path[1]` — observed in only one run — not enough evidence · samples: `v1`
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WWPzmoXbNn/appointments#0|path[2]` — observed in only one run — not enough evidence · samples: `patients`
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WWPzmoXbNn/appointments#0|path[3]` — observed in only one run — not enough evidence · samples: `pat_WWPzmoXbNn`
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WWPzmoXbNn/appointments#0|path[4]` — observed in only one run — not enough evidence · samples: `appointments`
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WWPzmoXbNn/appointments#0|query.scope` — observed in only one run — not enough evidence · samples: `upcoming`
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WWPzmoXbNn/appointments#0|header.x-client-version` — observed in only one run — not enough evidence · samples: `2.14.0`
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WWPzmoXbNn/appointments#0|header.x-request-id` — observed in only one run — not enough evidence · samples: `478747d2-c1f3-4c99-9e78-6304fb23cb8f`
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WWPzmoXbNn/appointments#0|cookie.hc_sid` — observed in only one run — not enough evidence · samples: `CPBFn0LSvqNSthfvuiIG-BMTpgiSV3fgX8WXDE-I6Oc`
- **branch** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WWPzmoXbNn/appointments#0|<branch>` — step is present in some repeats of the same row and absent in others (rows r11-medicare-newpt-internal) — non-deterministic or state-dependent
- **branch** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/{}/appointments#0|<branch>` — step is present in some repeats of the same row and absent in others (rows r11-medicare-newpt-internal, r10-bcx-specialist-followup) — non-deterministic or state-dependent
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WPQCYRcvnG#1|path[0]` — observed in only one run — not enough evidence · samples: `api`
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WPQCYRcvnG#1|path[1]` — observed in only one run — not enough evidence · samples: `v1`
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WPQCYRcvnG#1|path[2]` — observed in only one run — not enough evidence · samples: `patients`
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WPQCYRcvnG#1|path[3]` — observed in only one run — not enough evidence · samples: `pat_WPQCYRcvnG`
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WPQCYRcvnG#1|header.x-client-version` — observed in only one run — not enough evidence · samples: `2.14.0`
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WPQCYRcvnG#1|header.x-request-id` — observed in only one run — not enough evidence · samples: `afe52156-17a8-46f5-96d0-5c29efc0871e`
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WPQCYRcvnG#1|cookie.hc_sid` — observed in only one run — not enough evidence · samples: `PDek69NqfizIERcafbv9dZv9XLq_FcN4u1Z2mE2SFAI`
- **branch** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WPQCYRcvnG#1|<branch>` — step is present in some repeats of the same row and absent in others (rows r10-bcx-specialist-followup) — non-deterministic or state-dependent
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WWPzmoXbNn#1|path[0]` — observed in only one run — not enough evidence · samples: `api`
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WWPzmoXbNn#1|path[1]` — observed in only one run — not enough evidence · samples: `v1`
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WWPzmoXbNn#1|path[2]` — observed in only one run — not enough evidence · samples: `patients`
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WWPzmoXbNn#1|path[3]` — observed in only one run — not enough evidence · samples: `pat_WWPzmoXbNn`
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WWPzmoXbNn#1|header.x-client-version` — observed in only one run — not enough evidence · samples: `2.14.0`
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WWPzmoXbNn#1|header.x-request-id` — observed in only one run — not enough evidence · samples: `6170edda-122d-4d21-ab57-ef4eb914cd6c`
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WWPzmoXbNn#1|cookie.hc_sid` — observed in only one run — not enough evidence · samples: `CPBFn0LSvqNSthfvuiIG-BMTpgiSV3fgX8WXDE-I6Oc`
- **branch** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/pat_WWPzmoXbNn#1|<branch>` — step is present in some repeats of the same row and absent in others (rows r11-medicare-newpt-internal) — non-deterministic or state-dependent
- **branch** `new patient registration and booking > register and book — {row}|GET /api/v1/patients/{}#1|<branch>` — step is present in some repeats of the same row and absent in others (rows r11-medicare-newpt-internal, r10-bcx-specialist-followup) — non-deterministic or state-dependent
- **field** `new patient registration and booking > register and book — {row}|GET /api/v1/slots#0|query.date` — no heuristic explains it (unexplained) · samples: `2026-12-08`, `2026-12-07`, `2026-11-26`, `2026-11-30`
- **field** `new patient registration and booking > register and book — {row}|POST /api/v1/slot-holds#0|body$.slotId` — no heuristic explains it (unexplained) · samples: `cHJjXzJuSDZ2TDNkfDIwMjYtMTItMDh8MDg6MDA`, `cHJjXzJuSDZ2TDNkfDIwMjYtMTItMDh8MDg6MTU`, `cHJjXzhiVzF4UTdjfDIwMjYtMTItMDd8MTM6MDA`, `cHJjXzhiVzF4UTdjfDIwMjYtMTItMDd8MTM6MzA`
- **field** `new patient registration and booking > register and book — {row}|POST /api/v1/appointments#0|body$.reminderChannel` — no heuristic explains it (unexplained) · samples: `sms`, `email`
- **poll** `new patient registration and booking > register and book — {row}|GET /api/v1/appointments/{}#0|<poll>` — repeated 1–4 times; no response field marks the final attempt
