# API replay vs UI runs

| Flow | Row | Verdict | Steps sent | Outcomes ok | Notes |
|---|---|---|---|---|---|
| `quote and book shipment {row}` | r01 | **FAIL** | 11/16 | 1/11 | GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged); POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row; GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged) … |
| `quote and book shipment {row}` | r02 | **FAIL** | 12/16 | 1/11 | GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged); POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.revenueTons (flagged), body$.dangerousGoods.unNumber (flagged); GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged) … |
| `quote and book shipment {row}` | r03 | **FAIL** | 11/16 | 1/11 | GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged); POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row; POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.chargeableWeightKg (flagged) … |
| `quote and book shipment {row}` | r04 | **FAIL** | 12/16 | 1/11 | GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged); POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row; GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged) … |
| `quote and book shipment {row}` | r05 | **FAIL** | 11/16 | 1/11 | GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged); POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.chargeableWeightKg (flagged), body$.dangerousGoods.unNumber (flagged); GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged) … |
| `quote and book shipment {row}` | r06 | **FAIL** | 11/16 | 1/11 | GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged); POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row; POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.revenueTons (flagged) … |
| `quote and book shipment {row}` | r07 | **FAIL** | 13/16 | 0/11 | POST /session/account#0: copied recorded UI values for unsettled fields: form.accountId (flagged); POST /session/account#0: status 403, UI got 303; GET /portal/quotes/new#1: status 302, UI got 200 … |
| `quote and book shipment {row}` | r08 | **FAIL** | 14/16 | 0/11 | POST /session/account#0: copied recorded UI values for unsettled fields: form.accountId (flagged); POST /session/account#0: status 403, UI got 303; GET /portal/quotes/new#1: status 302, UI got 200 … |
| `quote and book shipment {row}` | r09 | **FAIL** | 14/16 | 0/11 | POST /session/account#0: copied recorded UI values for unsettled fields: form.accountId (flagged); POST /session/account#0: status 403, UI got 303; GET /portal/quotes/new#1: status 302, UI got 200 … |
| `quote and book shipment {row}` | r10 | **FAIL** | 13/16 | 0/11 | POST /session/account#0: copied recorded UI values for unsettled fields: form.accountId (flagged); POST /session/account#0: status 403, UI got 303; GET /portal/quotes/new#1: status 302, UI got 200 … |
| `quote and book shipment {row}` | r11 | **FAIL** | 12/16 | 1/11 | GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged); POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row; GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged) … |
| `quote and book shipment {row}` | r12 | **FAIL** | 10/16 | 1/11 | GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged); POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row; POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.revenueTons (flagged) … |
| `quote and book shipment {row}` | r13 | **FAIL** | 10/16 | 1/11 | GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged); POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row; POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.revenueTons (flagged) … |
| `quote and book shipment {row}` | r14 | **FAIL** | 12/16 | 1/11 | GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged); POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row; POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.chargeableWeightKg (flagged) … |
| `quote and book shipment {row}` | r15 | **FAIL** | 11/16 | 1/11 | GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged); POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row; GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged) … |
| `quote and book shipment {row}` | r16 | **FAIL** | 11/16 | 1/11 | GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged); POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row; POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.dangerousGoods.unNumber (flagged) … |
| `quote and book shipment {row}` | r17 | **FAIL** | 12/16 | 1/11 | GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged); POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.revenueTons (flagged), body$.dangerousGoods.unNumber (flagged); GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged) … |
| `quote and book shipment {row}` | r18 | **FAIL** | 13/16 | 0/11 | POST /session/account#0: copied recorded UI values for unsettled fields: form.accountId (flagged); POST /session/account#0: status 403, UI got 303; GET /portal/quotes/new#1: status 302, UI got 200 … |
| `quote and book shipment {row}` | r19 | **FAIL** | 11/16 | 1/11 | GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged); POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row; POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.revenueTons (flagged) … |
| `track shipment and upload document {row}` | r01 | **FAIL** | 9/12 | 2/5 | POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged); POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged); POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202 … |
| `track shipment and upload document {row}` | r02 | **FAIL** | 9/12 | 2/5 | POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged); POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged); POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202 … |
| `track shipment and upload document {row}` | r03 | **FAIL** | 9/12 | 2/5 | POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged); POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged); POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202 … |
| `track shipment and upload document {row}` | r04 | **FAIL** | 9/12 | 2/5 | POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged); POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged); POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202 … |
| `track shipment and upload document {row}` | r05 | **FAIL** | 9/12 | 1/5 | POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged); POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged); POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202 … |
| `track shipment and upload document {row}` | r06 | **PASS** | 7/12 | 1/5 |  |
| `track shipment and upload document {row}` | r07 | **FAIL** | 10/12 | 1/5 | POST /session/account#0: copied recorded UI values for unsettled fields: form.accountId (flagged); POST /session/account#0: status 403, UI got 303; GET /portal/shipments#1: status 302, UI got 200 … |
| `track shipment and upload document {row}` | r08 | **FAIL** | 10/12 | 1/5 | POST /session/account#0: copied recorded UI values for unsettled fields: form.accountId (flagged); POST /session/account#0: status 403, UI got 303; GET /portal/shipments#1: status 302, UI got 200 … |
| `track shipment and upload document {row}` | r09 | **FAIL** | 10/12 | 1/5 | POST /session/account#0: copied recorded UI values for unsettled fields: form.accountId (flagged); POST /session/account#0: status 403, UI got 303; GET /portal/shipments#1: status 302, UI got 200 … |
| `track shipment and upload document {row}` | r10 | **FAIL** | 10/12 | 0/5 | POST /session/account#0: copied recorded UI values for unsettled fields: form.accountId (flagged); POST /session/account#0: status 403, UI got 303; GET /portal/shipments#1: status 302, UI got 200 … |
| `track shipment and upload document {row}` | r11 | **FAIL** | 9/12 | 2/5 | POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged); POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged); POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202 … |
| `track shipment and upload document {row}` | r12 | **FAIL** | 9/12 | 2/5 | POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged); POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged); POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202 … |
| `track shipment and upload document {row}` | r13 | **PASS** | 7/12 | 1/5 |  |
| `track shipment and upload document {row}` | r14 | **FAIL** | 9/12 | 2/5 | POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged); POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged); POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202 … |
| `track shipment and upload document {row}` | r15 | **FAIL** | 9/12 | 2/5 | POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged); POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged); POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202 … |
| `track shipment and upload document {row}` | r16 | **FAIL** | 9/12 | 2/5 | POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged); POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged); POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202 … |
| `track shipment and upload document {row}` | r17 | **FAIL** | 9/12 | 2/5 | POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged); POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged); POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202 … |
| `track shipment and upload document {row}` | r18 | **FAIL** | 10/12 | 1/5 | POST /session/account#0: copied recorded UI values for unsettled fields: form.accountId (flagged); POST /session/account#0: status 403, UI got 303; GET /portal/shipments#1: status 302, UI got 200 … |
| `track shipment and upload document {row}` | r19 | **FAIL** | 9/12 | 2/5 | POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged); POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged); POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202 … |

## quote and book shipment {row} / r01: FAIL

- GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged)
- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200
- POST /portal/bookings#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- POST /portal/bookings#0: status 400, UI got 303
- GET /portal/bookings/{}#0: condition resp:POST /portal/bookings#0:status == "303" could not be evaluated
- GET /portal/bookings/{}#0: API path skips this step but the UI run did
- GET /bff/v2/bookings/{}#0: API path skips this step but the UI run did

## quote and book shipment {row} / r02: FAIL

- GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged)
- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.revenueTons (flagged), body$.dangerousGoods.unNumber (flagged)
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200
- GET /bff/v2/insurance/quote#0: copied recorded UI values for unsettled fields: query.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- GET /bff/v2/insurance/quote#0: status 404, UI got 200
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- POST /portal/bookings#0: status 400, UI got 303
- GET /portal/bookings/{}#0: condition resp:POST /portal/bookings#0:status == "303" could not be evaluated
- GET /portal/bookings/{}#0: API path skips this step but the UI run did
- GET /bff/v2/bookings/{}#0: API path skips this step but the UI run did

## quote and book shipment {row} / r03: FAIL

- GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged)
- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.chargeableWeightKg (flagged)
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200
- POST /portal/bookings#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- POST /portal/bookings#0: status 400, UI got 303
- GET /portal/bookings/{}#0: condition resp:POST /portal/bookings#0:status == "303" could not be evaluated
- GET /portal/bookings/{}#0: API path skips this step but the UI run did
- GET /bff/v2/bookings/{}#0: API path skips this step but the UI run did

## quote and book shipment {row} / r04: FAIL

- GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged)
- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200
- GET /bff/v2/insurance/quote#0: copied recorded UI values for unsettled fields: query.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- GET /bff/v2/insurance/quote#0: status 404, UI got 200
- POST /portal/bookings#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId), form.paymentToken (flagged), form.cardLast4 (flagged)
- POST /portal/bookings#0: status 400, UI got 303
- GET /portal/bookings/{}#0: condition resp:POST /portal/bookings#0:status == "303" could not be evaluated
- GET /portal/bookings/{}#0: API path skips this step but the UI run did
- GET /bff/v2/bookings/{}#0: API path skips this step but the UI run did

## quote and book shipment {row} / r05: FAIL

- GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged)
- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.chargeableWeightKg (flagged), body$.dangerousGoods.unNumber (flagged)
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId), form.paymentToken (flagged), form.cardLast4 (flagged)
- POST /portal/bookings#0: status 400, UI got 303
- GET /portal/bookings/{}#0: condition resp:POST /portal/bookings#0:status == "303" could not be evaluated
- GET /portal/bookings/{}#0: API path skips this step but the UI run did
- GET /bff/v2/bookings/{}#0: API path skips this step but the UI run did

## quote and book shipment {row} / r06: FAIL

- GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged)
- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.revenueTons (flagged)
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId), form.paymentToken (flagged), form.cardLast4 (flagged)
- POST /portal/bookings#0: status 400, UI got 402
- GET /portal/bookings/{}#0: condition resp:POST /portal/bookings#0:status == "303" could not be evaluated

## quote and book shipment {row} / r07: FAIL

- POST /session/account#0: copied recorded UI values for unsettled fields: form.accountId (flagged)
- POST /session/account#0: status 403, UI got 303
- GET /portal/quotes/new#1: status 302, UI got 200
- GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged)
- GET /bff/v2/locations#0: status 401, UI got 200
- GET /bff/v2/locations#1: status 401, UI got 200
- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: header.x-csrf-token (source not available: resp:GET /portal/quotes/new#1:html.input._csrf), body$.originLocationId (source not available: resp:GET /bff/v2/locations#0:body$.items[0].id), body$.destinationLocationId (source not available: resp:GET /bff/v2/locations#1:body$.items[0].id)
- POST /bff/v2/quote-requests#0: status 401, UI got 202
- GET /bff/v2/quote-requests/{}#0: poll did not reach resp:GET /bff/v2/quote-requests/{}#0:body$.status == "PRICED" after 10 attempts
- GET /bff/v2/quote-requests/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/quote-requests#0:body$.quoteRequestId)
- GET /bff/v2/quote-requests/{}#0: status 401, UI got 200
- POST /bff/v2/offers/{}/hold#0: copied recorded UI values for unsettled fields: path[3] (pickJson has no value for "{\"error\":{\"code\":\"unauthenticated\",\"mess"), body$.quoteRequestId (source not available: resp:GET /bff/v2/quote-requests/{}#0:body$.quoteRequestId)
- POST /bff/v2/offers/{}/hold#0: status 401, UI got 201
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 302, UI got 200
- POST /portal/bookings#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form._csrf (source not available: resp:GET /portal/bookings/new#0:html.input._csrf), form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- POST /portal/bookings#0: status 302, UI got 303
- GET /portal/bookings/{}#0: condition resp:POST /portal/bookings#0:status == "303" could not be evaluated
- GET /portal/bookings/{}#0: API path skips this step but the UI run did
- GET /bff/v2/bookings/{}#0: API path skips this step but the UI run did

## quote and book shipment {row} / r08: FAIL

- POST /session/account#0: copied recorded UI values for unsettled fields: form.accountId (flagged)
- POST /session/account#0: status 403, UI got 303
- GET /portal/quotes/new#1: status 302, UI got 200
- GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged)
- GET /bff/v2/locations#0: status 401, UI got 200
- GET /bff/v2/locations#1: status 401, UI got 200
- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: header.x-csrf-token (source not available: resp:GET /portal/quotes/new#1:html.input._csrf), body$.originLocationId (source not available: resp:GET /bff/v2/locations#0:body$.items[0].id), body$.destinationLocationId (source not available: resp:GET /bff/v2/locations#1:body$.items[0].id), body$.cargo.revenueTons (flagged)
- POST /bff/v2/quote-requests#0: status 401, UI got 202
- GET /bff/v2/quote-requests/{}#0: poll did not reach resp:GET /bff/v2/quote-requests/{}#0:body$.status == "PRICED" after 10 attempts
- GET /bff/v2/quote-requests/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/quote-requests#0:body$.quoteRequestId)
- GET /bff/v2/quote-requests/{}#0: status 401, UI got 200
- POST /bff/v2/offers/{}/hold#0: copied recorded UI values for unsettled fields: path[3] (pickJson has no value for "{\"error\":{\"code\":\"unauthenticated\",\"mess"), body$.quoteRequestId (source not available: resp:GET /bff/v2/quote-requests/{}#0:body$.quoteRequestId)
- POST /bff/v2/offers/{}/hold#0: status 401, UI got 201
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 302, UI got 200
- GET /bff/v2/insurance/quote#0: copied recorded UI values for unsettled fields: query.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- GET /bff/v2/insurance/quote#0: status 401, UI got 200
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form._csrf (source not available: resp:GET /portal/bookings/new#0:html.input._csrf), form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- POST /portal/bookings#0: status 302, UI got 303
- GET /portal/bookings/{}#0: condition resp:POST /portal/bookings#0:status == "303" could not be evaluated
- GET /portal/bookings/{}#0: API path skips this step but the UI run did
- GET /bff/v2/bookings/{}#0: API path skips this step but the UI run did

## quote and book shipment {row} / r09: FAIL

- POST /session/account#0: copied recorded UI values for unsettled fields: form.accountId (flagged)
- POST /session/account#0: status 403, UI got 303
- GET /portal/quotes/new#1: status 302, UI got 200
- GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged)
- GET /bff/v2/locations#0: status 401, UI got 200
- GET /bff/v2/locations#1: status 401, UI got 200
- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: header.x-csrf-token (source not available: resp:GET /portal/quotes/new#1:html.input._csrf), body$.originLocationId (source not available: resp:GET /bff/v2/locations#0:body$.items[0].id), body$.destinationLocationId (source not available: resp:GET /bff/v2/locations#1:body$.items[0].id), body$.cargo.chargeableWeightKg (flagged)
- POST /bff/v2/quote-requests#0: status 401, UI got 202
- GET /bff/v2/quote-requests/{}#0: poll did not reach resp:GET /bff/v2/quote-requests/{}#0:body$.status == "PRICED" after 10 attempts
- GET /bff/v2/quote-requests/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/quote-requests#0:body$.quoteRequestId)
- GET /bff/v2/quote-requests/{}#0: status 401, UI got 200
- POST /bff/v2/offers/{}/hold#0: copied recorded UI values for unsettled fields: path[3] (pickJson has no value for "{\"error\":{\"code\":\"unauthenticated\",\"mess"), body$.quoteRequestId (source not available: resp:GET /bff/v2/quote-requests/{}#0:body$.quoteRequestId)
- POST /bff/v2/offers/{}/hold#0: status 401, UI got 201
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 302, UI got 200
- GET /bff/v2/insurance/quote#0: copied recorded UI values for unsettled fields: query.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- GET /bff/v2/insurance/quote#0: status 401, UI got 200
- POST /portal/bookings#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form._csrf (source not available: resp:GET /portal/bookings/new#0:html.input._csrf), form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId), form.paymentToken (flagged), form.cardLast4 (flagged)
- POST /portal/bookings#0: status 302, UI got 303
- GET /portal/bookings/{}#0: condition resp:POST /portal/bookings#0:status == "303" could not be evaluated
- GET /portal/bookings/{}#0: API path skips this step but the UI run did
- GET /bff/v2/bookings/{}#0: API path skips this step but the UI run did

## quote and book shipment {row} / r10: FAIL

- POST /session/account#0: copied recorded UI values for unsettled fields: form.accountId (flagged)
- POST /session/account#0: status 403, UI got 303
- GET /portal/quotes/new#1: status 302, UI got 200
- GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged)
- GET /bff/v2/locations#0: status 401, UI got 200
- GET /bff/v2/locations#1: status 401, UI got 200
- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: header.x-csrf-token (source not available: resp:GET /portal/quotes/new#1:html.input._csrf), body$.originLocationId (source not available: resp:GET /bff/v2/locations#0:body$.items[0].id), body$.destinationLocationId (source not available: resp:GET /bff/v2/locations#1:body$.items[0].id), body$.dangerousGoods.unNumber (flagged)
- POST /bff/v2/quote-requests#0: status 401, UI got 202
- GET /bff/v2/quote-requests/{}#0: poll did not reach resp:GET /bff/v2/quote-requests/{}#0:body$.status == "PRICED" after 10 attempts
- GET /bff/v2/quote-requests/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/quote-requests#0:body$.quoteRequestId)
- GET /bff/v2/quote-requests/{}#0: status 401, UI got 200
- POST /bff/v2/offers/{}/hold#0: copied recorded UI values for unsettled fields: path[3] (pickJson has no value for "{\"error\":{\"code\":\"unauthenticated\",\"mess"), body$.quoteRequestId (source not available: resp:GET /bff/v2/quote-requests/{}#0:body$.quoteRequestId)
- POST /bff/v2/offers/{}/hold#0: status 401, UI got 201
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 302, UI got 200
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form._csrf (source not available: resp:GET /portal/bookings/new#0:html.input._csrf), form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId), form.paymentToken (flagged), form.cardLast4 (flagged)
- POST /portal/bookings#0: status 302, UI got 303
- GET /portal/bookings/{}#0: condition resp:POST /portal/bookings#0:status == "303" could not be evaluated
- GET /portal/bookings/{}#0: API path skips this step but the UI run did
- GET /bff/v2/bookings/{}#0: API path skips this step but the UI run did

## quote and book shipment {row} / r11: FAIL

- GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged)
- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200
- GET /bff/v2/insurance/quote#0: copied recorded UI values for unsettled fields: query.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- GET /bff/v2/insurance/quote#0: status 404, UI got 200
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- POST /portal/bookings#0: status 400, UI got 303
- GET /portal/bookings/{}#0: condition resp:POST /portal/bookings#0:status == "303" could not be evaluated
- GET /portal/bookings/{}#0: API path skips this step but the UI run did
- GET /bff/v2/bookings/{}#0: API path skips this step but the UI run did

## quote and book shipment {row} / r12: FAIL

- GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged)
- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.revenueTons (flagged)
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200
- outcome paymentError: API gives "Your new number is incorrect.", UI showed "Your card number is incorrect."

## quote and book shipment {row} / r13: FAIL

- GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged)
- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.revenueTons (flagged)
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200
- outcome paymentError: API gives "Your new number is incorrect.", UI showed "Your card number is incorrect."

## quote and book shipment {row} / r14: FAIL

- GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged)
- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.chargeableWeightKg (flagged)
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200
- GET /bff/v2/insurance/quote#0: copied recorded UI values for unsettled fields: query.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- GET /bff/v2/insurance/quote#0: status 404, UI got 200
- POST /portal/bookings#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId), form.paymentToken (flagged), form.cardLast4 (flagged)
- POST /portal/bookings#0: status 400, UI got 402
- GET /portal/bookings/{}#0: condition resp:POST /portal/bookings#0:status == "303" could not be evaluated

## quote and book shipment {row} / r15: FAIL

- GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged)
- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200
- POST /portal/bookings#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- POST /portal/bookings#0: status 400, UI got 303
- GET /portal/bookings/{}#0: condition resp:POST /portal/bookings#0:status == "303" could not be evaluated
- GET /portal/bookings/{}#0: API path skips this step but the UI run did
- GET /bff/v2/bookings/{}#0: API path skips this step but the UI run did

## quote and book shipment {row} / r16: FAIL

- GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged)
- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.dangerousGoods.unNumber (flagged)
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200
- POST /portal/bookings#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- POST /portal/bookings#0: status 400, UI got 303
- GET /portal/bookings/{}#0: condition resp:POST /portal/bookings#0:status == "303" could not be evaluated
- GET /portal/bookings/{}#0: API path skips this step but the UI run did
- GET /bff/v2/bookings/{}#0: API path skips this step but the UI run did

## quote and book shipment {row} / r17: FAIL

- GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged)
- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.revenueTons (flagged), body$.dangerousGoods.unNumber (flagged)
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200
- GET /bff/v2/insurance/quote#0: copied recorded UI values for unsettled fields: query.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- GET /bff/v2/insurance/quote#0: status 404, UI got 200
- POST /portal/bookings#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId), form.paymentToken (flagged), form.cardLast4 (flagged)
- POST /portal/bookings#0: status 400, UI got 402
- GET /portal/bookings/{}#0: condition resp:POST /portal/bookings#0:status == "303" could not be evaluated

## quote and book shipment {row} / r18: FAIL

- POST /session/account#0: copied recorded UI values for unsettled fields: form.accountId (flagged)
- POST /session/account#0: status 403, UI got 303
- GET /portal/quotes/new#1: status 302, UI got 200
- GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged)
- GET /bff/v2/locations#0: status 401, UI got 200
- GET /bff/v2/locations#1: status 401, UI got 200
- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: header.x-csrf-token (source not available: resp:GET /portal/quotes/new#1:html.input._csrf), body$.originLocationId (source not available: resp:GET /bff/v2/locations#0:body$.items[0].id), body$.destinationLocationId (source not available: resp:GET /bff/v2/locations#1:body$.items[0].id), body$.cargo.chargeableWeightKg (flagged), body$.dangerousGoods.unNumber (flagged)
- POST /bff/v2/quote-requests#0: status 401, UI got 202
- GET /bff/v2/quote-requests/{}#0: poll did not reach resp:GET /bff/v2/quote-requests/{}#0:body$.status == "PRICED" after 10 attempts
- GET /bff/v2/quote-requests/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/quote-requests#0:body$.quoteRequestId)
- GET /bff/v2/quote-requests/{}#0: status 401, UI got 200
- POST /bff/v2/offers/{}/hold#0: copied recorded UI values for unsettled fields: path[3] (pickJson has no value for "{\"error\":{\"code\":\"unauthenticated\",\"mess"), body$.quoteRequestId (source not available: resp:GET /bff/v2/quote-requests/{}#0:body$.quoteRequestId)
- POST /bff/v2/offers/{}/hold#0: status 401, UI got 201
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 302, UI got 200
- POST /portal/bookings#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form._csrf (source not available: resp:GET /portal/bookings/new#0:html.input._csrf), form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- POST /portal/bookings#0: status 302, UI got 303
- GET /portal/bookings/{}#0: condition resp:POST /portal/bookings#0:status == "303" could not be evaluated
- GET /portal/bookings/{}#0: API path skips this step but the UI run did
- GET /bff/v2/bookings/{}#0: API path skips this step but the UI run did

## quote and book shipment {row} / r19: FAIL

- GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged)
- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.revenueTons (flagged)
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId), form.paymentToken (flagged), form.cardLast4 (flagged)
- POST /portal/bookings#0: status 400, UI got 402
- GET /portal/bookings/{}#0: condition resp:POST /portal/bookings#0:status == "303" could not be evaluated

## track shipment and upload document {row} / r01: FAIL

- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202
- GET /bff/v2/documents/{}#0: condition resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:status == "202" could not be evaluated
- GET /bff/v2/documents/{}#0: API path skips this step but the UI run did

## track shipment and upload document {row} / r02: FAIL

- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202
- GET /bff/v2/documents/{}#0: condition resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:status == "202" could not be evaluated
- GET /bff/v2/documents/{}#0: API path skips this step but the UI run did

## track shipment and upload document {row} / r03: FAIL

- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202
- GET /bff/v2/documents/{}#0: condition resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:status == "202" could not be evaluated
- GET /bff/v2/documents/{}#0: API path skips this step but the UI run did

## track shipment and upload document {row} / r04: FAIL

- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202
- GET /bff/v2/documents/{}#0: condition resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:status == "202" could not be evaluated
- GET /bff/v2/documents/{}#0: API path skips this step but the UI run did

## track shipment and upload document {row} / r05: FAIL

- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202
- GET /bff/v2/documents/{}#0: condition resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:status == "202" could not be evaluated
- GET /bff/v2/documents/{}#0: API path skips this step but the UI run did
- outcome documentMessage: API gives "", UI showed "Not applicable: shipment has no dangerous goods"

## track shipment and upload document {row} / r07: FAIL

- POST /session/account#0: copied recorded UI values for unsettled fields: form.accountId (flagged)
- POST /session/account#0: status 403, UI got 303
- GET /portal/shipments#1: status 302, UI got 200
- GET /portal/shipments#2: status 302, UI got 200
- GET /portal/shipments/{}#0: copied recorded UI values for unsettled fields: path[2] (source not available: resp:GET /portal/shipments#2:html.link.path[2]#1)
- GET /portal/shipments/{}#0: status 302, UI got 200
- GET /bff/v2/shipments/{}/milestones#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /portal/shipments/{}#0:html.data.shipment-id)
- GET /bff/v2/shipments/{}/milestones#0: status 401, UI got 200
- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /bff/v2/shipments/{}/milestones#0:body$.shipmentId), header.x-csrf-token (source not available: resp:GET /portal/shipments/{}#0:html.input._csrf), body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents#0: status 401, UI got 201
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: condition resp:POST /bff/v2/shipments/{}/documents#0:status == "201" could not be evaluated
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: API path skips this step but the UI run did
- GET /bff/v2/documents/{}#0: API path skips this step but the UI run did

## track shipment and upload document {row} / r08: FAIL

- POST /session/account#0: copied recorded UI values for unsettled fields: form.accountId (flagged)
- POST /session/account#0: status 403, UI got 303
- GET /portal/shipments#1: status 302, UI got 200
- GET /portal/shipments#2: status 302, UI got 200
- GET /portal/shipments/{}#0: copied recorded UI values for unsettled fields: path[2] (source not available: resp:GET /portal/shipments#2:html.link.path[2]#1)
- GET /portal/shipments/{}#0: status 302, UI got 200
- GET /bff/v2/shipments/{}/milestones#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /portal/shipments/{}#0:html.data.shipment-id)
- GET /bff/v2/shipments/{}/milestones#0: status 401, UI got 200
- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /bff/v2/shipments/{}/milestones#0:body$.shipmentId), header.x-csrf-token (source not available: resp:GET /portal/shipments/{}#0:html.input._csrf), body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents#0: status 401, UI got 201
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: condition resp:POST /bff/v2/shipments/{}/documents#0:status == "201" could not be evaluated
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: API path skips this step but the UI run did
- GET /bff/v2/documents/{}#0: API path skips this step but the UI run did

## track shipment and upload document {row} / r09: FAIL

- POST /session/account#0: copied recorded UI values for unsettled fields: form.accountId (flagged)
- POST /session/account#0: status 403, UI got 303
- GET /portal/shipments#1: status 302, UI got 200
- GET /portal/shipments#2: status 302, UI got 200
- GET /portal/shipments/{}#0: copied recorded UI values for unsettled fields: path[2] (source not available: resp:GET /portal/shipments#2:html.link.path[2]#1)
- GET /portal/shipments/{}#0: status 302, UI got 200
- GET /bff/v2/shipments/{}/milestones#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /portal/shipments/{}#0:html.data.shipment-id)
- GET /bff/v2/shipments/{}/milestones#0: status 401, UI got 200
- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /bff/v2/shipments/{}/milestones#0:body$.shipmentId), header.x-csrf-token (source not available: resp:GET /portal/shipments/{}#0:html.input._csrf), body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents#0: status 401, UI got 201
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: condition resp:POST /bff/v2/shipments/{}/documents#0:status == "201" could not be evaluated
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: API path skips this step but the UI run did
- GET /bff/v2/documents/{}#0: API path skips this step but the UI run did

## track shipment and upload document {row} / r10: FAIL

- POST /session/account#0: copied recorded UI values for unsettled fields: form.accountId (flagged)
- POST /session/account#0: status 403, UI got 303
- GET /portal/shipments#1: status 302, UI got 200
- GET /portal/shipments#2: status 302, UI got 200
- GET /portal/shipments/{}#0: copied recorded UI values for unsettled fields: path[2] (source not available: resp:GET /portal/shipments#2:html.link.path[2]#1)
- GET /portal/shipments/{}#0: status 302, UI got 200
- GET /bff/v2/shipments/{}/milestones#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /portal/shipments/{}#0:html.data.shipment-id)
- GET /bff/v2/shipments/{}/milestones#0: status 401, UI got 200
- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /bff/v2/shipments/{}/milestones#0:body$.shipmentId), header.x-csrf-token (source not available: resp:GET /portal/shipments/{}#0:html.input._csrf), body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents#0: status 401, UI got 201
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: condition resp:POST /bff/v2/shipments/{}/documents#0:status == "201" could not be evaluated
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: API path skips this step but the UI run did
- GET /bff/v2/documents/{}#0: API path skips this step but the UI run did
- outcome documentMessage: API gives "", UI showed "Proof of delivery can only be filed after delivery"

## track shipment and upload document {row} / r11: FAIL

- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202
- GET /bff/v2/documents/{}#0: condition resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:status == "202" could not be evaluated
- GET /bff/v2/documents/{}#0: API path skips this step but the UI run did

## track shipment and upload document {row} / r12: FAIL

- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202
- GET /bff/v2/documents/{}#0: condition resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:status == "202" could not be evaluated
- GET /bff/v2/documents/{}#0: API path skips this step but the UI run did

## track shipment and upload document {row} / r14: FAIL

- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202
- GET /bff/v2/documents/{}#0: condition resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:status == "202" could not be evaluated
- GET /bff/v2/documents/{}#0: API path skips this step but the UI run did

## track shipment and upload document {row} / r15: FAIL

- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202
- GET /bff/v2/documents/{}#0: condition resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:status == "202" could not be evaluated
- GET /bff/v2/documents/{}#0: API path skips this step but the UI run did

## track shipment and upload document {row} / r16: FAIL

- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202
- GET /bff/v2/documents/{}#0: condition resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:status == "202" could not be evaluated
- GET /bff/v2/documents/{}#0: API path skips this step but the UI run did

## track shipment and upload document {row} / r17: FAIL

- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202
- GET /bff/v2/documents/{}#0: condition resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:status == "202" could not be evaluated
- GET /bff/v2/documents/{}#0: API path skips this step but the UI run did

## track shipment and upload document {row} / r18: FAIL

- POST /session/account#0: copied recorded UI values for unsettled fields: form.accountId (flagged)
- POST /session/account#0: status 403, UI got 303
- GET /portal/shipments#1: status 302, UI got 200
- GET /portal/shipments#2: status 302, UI got 200
- GET /portal/shipments/{}#0: copied recorded UI values for unsettled fields: path[2] (source not available: resp:GET /portal/shipments#2:html.link.path[2]#1)
- GET /portal/shipments/{}#0: status 302, UI got 200
- GET /bff/v2/shipments/{}/milestones#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /portal/shipments/{}#0:html.data.shipment-id)
- GET /bff/v2/shipments/{}/milestones#0: status 401, UI got 200
- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /bff/v2/shipments/{}/milestones#0:body$.shipmentId), header.x-csrf-token (source not available: resp:GET /portal/shipments/{}#0:html.input._csrf), body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents#0: status 401, UI got 201
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: condition resp:POST /bff/v2/shipments/{}/documents#0:status == "201" could not be evaluated
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: API path skips this step but the UI run did
- GET /bff/v2/documents/{}#0: API path skips this step but the UI run did

## track shipment and upload document {row} / r19: FAIL

- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202
- GET /bff/v2/documents/{}#0: condition resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:status == "202" could not be evaluated
- GET /bff/v2/documents/{}#0: API path skips this step but the UI run did

