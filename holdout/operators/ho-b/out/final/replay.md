# API replay vs UI runs

| Flow | Row | Verdict | Steps sent | Outcomes ok | Notes |
|---|---|---|---|---|---|
| `quote and book shipment {row}` | r01 | **FAIL** | 13/16 | 2/11 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged) … |
| `quote and book shipment {row}` | r02 | **FAIL** | 14/16 | 1/11 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged) … |
| `quote and book shipment {row}` | r03 | **FAIL** | 13/16 | 1/11 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged) … |
| `quote and book shipment {row}` | r04 | **FAIL** | 14/16 | 2/11 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged) … |
| `quote and book shipment {row}` | r05 | **FAIL** | 13/16 | 1/11 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged) … |
| `quote and book shipment {row}` | r06 | **FAIL** | 11/16 | 1/11 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged) … |
| `quote and book shipment {row}` | r07 | **FAIL** | 15/16 | 2/11 | GET /select-account#0: unsettled branch — followed the UI run of this row; GET /select-account#0: copied recorded UI values for unsettled fields: path[0] (flagged), query.next (flagged); POST /session/account#0: unsettled branch — followed the UI run of this row … |
| `quote and book shipment {row}` | r08 | **FAIL** | 16/16 | 1/11 | GET /select-account#0: unsettled branch — followed the UI run of this row; GET /select-account#0: copied recorded UI values for unsettled fields: path[0] (flagged), query.next (flagged); POST /session/account#0: unsettled branch — followed the UI run of this row … |
| `quote and book shipment {row}` | r09 | **FAIL** | 16/16 | 1/11 | GET /select-account#0: unsettled branch — followed the UI run of this row; GET /select-account#0: copied recorded UI values for unsettled fields: path[0] (flagged), query.next (flagged); POST /session/account#0: unsettled branch — followed the UI run of this row … |
| `quote and book shipment {row}` | r10 | **FAIL** | 15/16 | 2/11 | GET /select-account#0: unsettled branch — followed the UI run of this row; GET /select-account#0: copied recorded UI values for unsettled fields: path[0] (flagged), query.next (flagged); POST /session/account#0: unsettled branch — followed the UI run of this row … |
| `quote and book shipment {row}` | r11 | **FAIL** | 14/16 | 2/11 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged) … |
| `quote and book shipment {row}` | r12 | **FAIL** | 10/16 | 0/11 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged) … |
| `quote and book shipment {row}` | r13 | **FAIL** | 10/16 | 0/11 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged) … |
| `quote and book shipment {row}` | r14 | **FAIL** | 12/16 | 1/11 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged) … |
| `quote and book shipment {row}` | r15 | **FAIL** | 13/16 | 2/11 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged) … |
| `track shipment and upload document {row}` | r01 | **FAIL** | 10/12 | 1/5 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged) … |
| `track shipment and upload document {row}` | r02 | **FAIL** | 10/12 | 1/5 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged) … |
| `track shipment and upload document {row}` | r03 | **FAIL** | 10/12 | 1/5 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged) … |
| `track shipment and upload document {row}` | r04 | **FAIL** | 10/12 | 1/5 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged) … |
| `track shipment and upload document {row}` | r05 | **FAIL** | 10/12 | 1/5 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged) … |
| `track shipment and upload document {row}` | r06 | **INCOMPLETE** | 7/12 | 1/5 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row |
| `track shipment and upload document {row}` | r07 | **FAIL** | 12/12 | 1/5 | GET /select-account#0: unsettled branch — followed the UI run of this row; GET /select-account#0: copied recorded UI values for unsettled fields: path[0] (flagged), query.next (flagged); POST /session/account#0: unsettled branch — followed the UI run of this row … |
| `track shipment and upload document {row}` | r08 | **FAIL** | 12/12 | 1/5 | GET /select-account#0: unsettled branch — followed the UI run of this row; GET /select-account#0: copied recorded UI values for unsettled fields: path[0] (flagged), query.next (flagged); POST /session/account#0: unsettled branch — followed the UI run of this row … |
| `track shipment and upload document {row}` | r09 | **FAIL** | 12/12 | 1/5 | GET /select-account#0: unsettled branch — followed the UI run of this row; GET /select-account#0: copied recorded UI values for unsettled fields: path[0] (flagged), query.next (flagged); POST /session/account#0: unsettled branch — followed the UI run of this row … |
| `track shipment and upload document {row}` | r10 | **FAIL** | 12/12 | 1/5 | GET /select-account#0: unsettled branch — followed the UI run of this row; GET /select-account#0: copied recorded UI values for unsettled fields: path[0] (flagged), query.next (flagged); POST /session/account#0: unsettled branch — followed the UI run of this row … |
| `track shipment and upload document {row}` | r11 | **FAIL** | 10/12 | 1/5 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged) … |
| `track shipment and upload document {row}` | r12 | **FAIL** | 10/12 | 1/5 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged) … |
| `track shipment and upload document {row}` | r13 | **INCOMPLETE** | 7/12 | 1/5 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row |
| `track shipment and upload document {row}` | r14 | **FAIL** | 10/12 | 1/5 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged) … |
| `track shipment and upload document {row}` | r15 | **FAIL** | 10/12 | 1/5 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged) … |

## quote and book shipment {row} / r01: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged)
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200
- GET /bff/v2/insurance/quote#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId), form.insuranceQuoteId (flagged)
- POST /portal/bookings#0: status 400, UI got 303
- GET /portal/bookings/{}#0: copied recorded UI values for unsettled fields: path[2] (source not available: resp:POST /portal/bookings#0:location.path[2])
- GET /portal/bookings/{}#0: status 404, UI got 200
- GET /bff/v2/bookings/{}#0: poll did not reach resp:GET /bff/v2/bookings/{}#0:body$.terminal == "true" after 12 attempts
- GET /bff/v2/bookings/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /portal/bookings/{}#0:html.data.booking-ref)
- GET /bff/v2/bookings/{}#0: status 404, UI got 200

## quote and book shipment {row} / r02: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged)
- POST /bff/v2/quote-requests#0: status 422, UI got 202
- GET /bff/v2/quote-requests/{}#0: poll did not reach resp:GET /bff/v2/quote-requests/{}#0:body$.status == "PRICED" after 10 attempts
- GET /bff/v2/quote-requests/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/quote-requests#0:body$.quoteRequestId)
- GET /bff/v2/quote-requests/{}#0: status 404, UI got 200
- POST /bff/v2/offers/{}/hold#0: copied recorded UI values for unsettled fields: path[3] (pickJson not applicable), body$.quoteRequestId (source not available: resp:GET /bff/v2/quote-requests/{}#0:body$.quoteRequestId)
- POST /bff/v2/offers/{}/hold#0: status 404, UI got 201
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200
- GET /bff/v2/insurance/quote#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/insurance/quote#0: copied recorded UI values for unsettled fields: query.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- GET /bff/v2/insurance/quote#0: status 404, UI got 200
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId), form.insuranceQuoteId (flagged)
- POST /portal/bookings#0: status 400, UI got 303
- GET /portal/bookings/{}#0: copied recorded UI values for unsettled fields: path[2] (source not available: resp:POST /portal/bookings#0:location.path[2])
- GET /portal/bookings/{}#0: status 404, UI got 200
- GET /bff/v2/bookings/{}#0: poll did not reach resp:GET /bff/v2/bookings/{}#0:body$.terminal == "true" after 12 attempts
- GET /bff/v2/bookings/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /portal/bookings/{}#0:html.data.booking-ref)
- GET /bff/v2/bookings/{}#0: status 404, UI got 200

## quote and book shipment {row} / r03: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged)
- POST /bff/v2/quote-requests#0: status 422, UI got 202
- GET /bff/v2/quote-requests/{}#0: poll did not reach resp:GET /bff/v2/quote-requests/{}#0:body$.status == "PRICED" after 10 attempts
- GET /bff/v2/quote-requests/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/quote-requests#0:body$.quoteRequestId)
- GET /bff/v2/quote-requests/{}#0: status 404, UI got 200
- POST /bff/v2/offers/{}/hold#0: copied recorded UI values for unsettled fields: path[3] (pickJson not applicable), body$.quoteRequestId (source not available: resp:GET /bff/v2/quote-requests/{}#0:body$.quoteRequestId)
- POST /bff/v2/offers/{}/hold#0: status 404, UI got 201
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200
- GET /bff/v2/insurance/quote#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId), form.insuranceQuoteId (flagged)
- POST /portal/bookings#0: status 400, UI got 303
- GET /portal/bookings/{}#0: copied recorded UI values for unsettled fields: path[2] (source not available: resp:POST /portal/bookings#0:location.path[2])
- GET /portal/bookings/{}#0: status 404, UI got 200
- GET /bff/v2/bookings/{}#0: poll did not reach resp:GET /bff/v2/bookings/{}#0:body$.terminal == "true" after 12 attempts
- GET /bff/v2/bookings/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /portal/bookings/{}#0:html.data.booking-ref)
- GET /bff/v2/bookings/{}#0: status 404, UI got 200

## quote and book shipment {row} / r04: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged)
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200
- GET /bff/v2/insurance/quote#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/insurance/quote#0: copied recorded UI values for unsettled fields: query.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- GET /bff/v2/insurance/quote#0: status 404, UI got 200
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId), form.insuranceQuoteId (flagged)
- POST /portal/bookings#0: status 400, UI got 303
- GET /portal/bookings/{}#0: copied recorded UI values for unsettled fields: path[2] (source not available: resp:POST /portal/bookings#0:location.path[2])
- GET /portal/bookings/{}#0: status 404, UI got 200
- GET /bff/v2/bookings/{}#0: poll did not reach resp:GET /bff/v2/bookings/{}#0:body$.terminal == "true" after 12 attempts
- GET /bff/v2/bookings/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /portal/bookings/{}#0:html.data.booking-ref)
- GET /bff/v2/bookings/{}#0: status 404, UI got 200

## quote and book shipment {row} / r05: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged)
- POST /bff/v2/quote-requests#0: status 422, UI got 202
- GET /bff/v2/quote-requests/{}#0: poll did not reach resp:GET /bff/v2/quote-requests/{}#0:body$.status == "PRICED" after 10 attempts
- GET /bff/v2/quote-requests/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/quote-requests#0:body$.quoteRequestId)
- GET /bff/v2/quote-requests/{}#0: status 404, UI got 200
- POST /bff/v2/offers/{}/hold#0: copied recorded UI values for unsettled fields: path[3] (pickJson not applicable), body$.quoteRequestId (source not available: resp:GET /bff/v2/quote-requests/{}#0:body$.quoteRequestId)
- POST /bff/v2/offers/{}/hold#0: status 404, UI got 201
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200
- GET /bff/v2/insurance/quote#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId), form.insuranceQuoteId (flagged)
- POST /portal/bookings#0: status 400, UI got 303
- GET /portal/bookings/{}#0: copied recorded UI values for unsettled fields: path[2] (source not available: resp:POST /portal/bookings#0:location.path[2])
- GET /portal/bookings/{}#0: status 404, UI got 200
- GET /bff/v2/bookings/{}#0: poll did not reach resp:GET /bff/v2/bookings/{}#0:body$.terminal == "true" after 12 attempts
- GET /bff/v2/bookings/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /portal/bookings/{}#0:html.data.booking-ref)
- GET /bff/v2/bookings/{}#0: status 404, UI got 200

## quote and book shipment {row} / r06: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged)
- POST /bff/v2/quote-requests#0: status 422, UI got 202
- GET /bff/v2/quote-requests/{}#0: poll did not reach resp:GET /bff/v2/quote-requests/{}#0:body$.status == "PRICED" after 10 attempts
- GET /bff/v2/quote-requests/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/quote-requests#0:body$.quoteRequestId)
- GET /bff/v2/quote-requests/{}#0: status 404, UI got 200
- POST /bff/v2/offers/{}/hold#0: copied recorded UI values for unsettled fields: path[3] (pickJson not applicable), body$.quoteRequestId (source not available: resp:GET /bff/v2/quote-requests/{}#0:body$.quoteRequestId)
- POST /bff/v2/offers/{}/hold#0: status 404, UI got 201
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200
- GET /bff/v2/insurance/quote#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId), form.insuranceQuoteId (flagged)
- POST /portal/bookings#0: status 400, UI got 402

## quote and book shipment {row} / r07: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- GET /select-account#0: copied recorded UI values for unsettled fields: path[0] (flagged), query.next (flagged)
- POST /session/account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: copied recorded UI values for unsettled fields: path[0] (flagged), path[1] (flagged), header.content-type (flagged), form.next (flagged)
- GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged)
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200
- GET /bff/v2/insurance/quote#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId), form.insuranceQuoteId (flagged)
- POST /portal/bookings#0: status 400, UI got 303
- GET /portal/bookings/{}#0: copied recorded UI values for unsettled fields: path[2] (source not available: resp:POST /portal/bookings#0:location.path[2])
- GET /portal/bookings/{}#0: status 404, UI got 200
- GET /bff/v2/bookings/{}#0: poll did not reach resp:GET /bff/v2/bookings/{}#0:body$.terminal == "true" after 12 attempts
- GET /bff/v2/bookings/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /portal/bookings/{}#0:html.data.booking-ref)
- GET /bff/v2/bookings/{}#0: status 404, UI got 200

## quote and book shipment {row} / r08: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- GET /select-account#0: copied recorded UI values for unsettled fields: path[0] (flagged), query.next (flagged)
- POST /session/account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: copied recorded UI values for unsettled fields: path[0] (flagged), path[1] (flagged), header.content-type (flagged), form.next (flagged)
- GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged)
- POST /bff/v2/quote-requests#0: status 422, UI got 202
- GET /bff/v2/quote-requests/{}#0: poll did not reach resp:GET /bff/v2/quote-requests/{}#0:body$.status == "PRICED" after 10 attempts
- GET /bff/v2/quote-requests/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/quote-requests#0:body$.quoteRequestId)
- GET /bff/v2/quote-requests/{}#0: status 404, UI got 200
- POST /bff/v2/offers/{}/hold#0: copied recorded UI values for unsettled fields: path[3] (pickJson not applicable), body$.quoteRequestId (source not available: resp:GET /bff/v2/quote-requests/{}#0:body$.quoteRequestId)
- POST /bff/v2/offers/{}/hold#0: status 404, UI got 201
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200
- GET /bff/v2/insurance/quote#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/insurance/quote#0: copied recorded UI values for unsettled fields: query.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- GET /bff/v2/insurance/quote#0: status 404, UI got 200
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId), form.insuranceQuoteId (flagged)
- POST /portal/bookings#0: status 400, UI got 303
- GET /portal/bookings/{}#0: copied recorded UI values for unsettled fields: path[2] (source not available: resp:POST /portal/bookings#0:location.path[2])
- GET /portal/bookings/{}#0: status 404, UI got 200
- GET /bff/v2/bookings/{}#0: poll did not reach resp:GET /bff/v2/bookings/{}#0:body$.terminal == "true" after 12 attempts
- GET /bff/v2/bookings/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /portal/bookings/{}#0:html.data.booking-ref)
- GET /bff/v2/bookings/{}#0: status 404, UI got 200

## quote and book shipment {row} / r09: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- GET /select-account#0: copied recorded UI values for unsettled fields: path[0] (flagged), query.next (flagged)
- POST /session/account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: copied recorded UI values for unsettled fields: path[0] (flagged), path[1] (flagged), header.content-type (flagged), form.next (flagged)
- GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged)
- POST /bff/v2/quote-requests#0: status 422, UI got 202
- GET /bff/v2/quote-requests/{}#0: poll did not reach resp:GET /bff/v2/quote-requests/{}#0:body$.status == "PRICED" after 10 attempts
- GET /bff/v2/quote-requests/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/quote-requests#0:body$.quoteRequestId)
- GET /bff/v2/quote-requests/{}#0: status 404, UI got 200
- POST /bff/v2/offers/{}/hold#0: copied recorded UI values for unsettled fields: path[3] (pickJson not applicable), body$.quoteRequestId (source not available: resp:GET /bff/v2/quote-requests/{}#0:body$.quoteRequestId)
- POST /bff/v2/offers/{}/hold#0: status 404, UI got 201
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200
- GET /bff/v2/insurance/quote#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/insurance/quote#0: copied recorded UI values for unsettled fields: query.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- GET /bff/v2/insurance/quote#0: status 404, UI got 200
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId), form.insuranceQuoteId (flagged)
- POST /portal/bookings#0: status 400, UI got 303
- GET /portal/bookings/{}#0: copied recorded UI values for unsettled fields: path[2] (source not available: resp:POST /portal/bookings#0:location.path[2])
- GET /portal/bookings/{}#0: status 404, UI got 200
- GET /bff/v2/bookings/{}#0: poll did not reach resp:GET /bff/v2/bookings/{}#0:body$.terminal == "true" after 12 attempts
- GET /bff/v2/bookings/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /portal/bookings/{}#0:html.data.booking-ref)
- GET /bff/v2/bookings/{}#0: status 404, UI got 200

## quote and book shipment {row} / r10: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- GET /select-account#0: copied recorded UI values for unsettled fields: path[0] (flagged), query.next (flagged)
- POST /session/account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: copied recorded UI values for unsettled fields: path[0] (flagged), path[1] (flagged), header.content-type (flagged), form.next (flagged)
- GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged)
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200
- GET /bff/v2/insurance/quote#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId), form.insuranceQuoteId (flagged)
- POST /portal/bookings#0: status 400, UI got 303
- GET /portal/bookings/{}#0: copied recorded UI values for unsettled fields: path[2] (source not available: resp:POST /portal/bookings#0:location.path[2])
- GET /portal/bookings/{}#0: status 404, UI got 200
- GET /bff/v2/bookings/{}#0: poll did not reach resp:GET /bff/v2/bookings/{}#0:body$.terminal == "true" after 12 attempts
- GET /bff/v2/bookings/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /portal/bookings/{}#0:html.data.booking-ref)
- GET /bff/v2/bookings/{}#0: status 404, UI got 200

## quote and book shipment {row} / r11: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged)
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200
- GET /bff/v2/insurance/quote#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/insurance/quote#0: copied recorded UI values for unsettled fields: query.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- GET /bff/v2/insurance/quote#0: status 404, UI got 200
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId), form.insuranceQuoteId (flagged)
- POST /portal/bookings#0: status 400, UI got 303
- GET /portal/bookings/{}#0: copied recorded UI values for unsettled fields: path[2] (source not available: resp:POST /portal/bookings#0:location.path[2])
- GET /portal/bookings/{}#0: status 404, UI got 200
- GET /bff/v2/bookings/{}#0: poll did not reach resp:GET /bff/v2/bookings/{}#0:body$.terminal == "true" after 12 attempts
- GET /bff/v2/bookings/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /portal/bookings/{}#0:html.data.booking-ref)
- GET /bff/v2/bookings/{}#0: status 404, UI got 200

## quote and book shipment {row} / r12: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged)
- POST /bff/v2/quote-requests#0: status 422, UI got 202
- GET /bff/v2/quote-requests/{}#0: poll did not reach resp:GET /bff/v2/quote-requests/{}#0:body$.status == "PRICED" after 10 attempts
- GET /bff/v2/quote-requests/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/quote-requests#0:body$.quoteRequestId)
- GET /bff/v2/quote-requests/{}#0: status 404, UI got 200
- POST /bff/v2/offers/{}/hold#0: copied recorded UI values for unsettled fields: path[3] (pickJson not applicable), body$.quoteRequestId (source not available: resp:GET /bff/v2/quote-requests/{}#0:body$.quoteRequestId)
- POST /bff/v2/offers/{}/hold#0: status 404, UI got 201
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200
- GET /bff/v2/insurance/quote#0: unsettled branch — followed the UI run of this row
- outcome paymentError: API gives "Your new number is incorrect.", UI showed "Your card number is incorrect."

## quote and book shipment {row} / r13: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged)
- POST /bff/v2/quote-requests#0: status 422, UI got 202
- GET /bff/v2/quote-requests/{}#0: poll did not reach resp:GET /bff/v2/quote-requests/{}#0:body$.status == "PRICED" after 10 attempts
- GET /bff/v2/quote-requests/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/quote-requests#0:body$.quoteRequestId)
- GET /bff/v2/quote-requests/{}#0: status 404, UI got 200
- POST /bff/v2/offers/{}/hold#0: copied recorded UI values for unsettled fields: path[3] (pickJson not applicable), body$.quoteRequestId (source not available: resp:GET /bff/v2/quote-requests/{}#0:body$.quoteRequestId)
- POST /bff/v2/offers/{}/hold#0: status 404, UI got 201
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200
- GET /bff/v2/insurance/quote#0: unsettled branch — followed the UI run of this row
- outcome paymentError: API gives "Your new number is incorrect.", UI showed "Your card number is incorrect."

## quote and book shipment {row} / r14: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged)
- POST /bff/v2/quote-requests#0: status 422, UI got 202
- GET /bff/v2/quote-requests/{}#0: poll did not reach resp:GET /bff/v2/quote-requests/{}#0:body$.status == "PRICED" after 10 attempts
- GET /bff/v2/quote-requests/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/quote-requests#0:body$.quoteRequestId)
- GET /bff/v2/quote-requests/{}#0: status 404, UI got 200
- POST /bff/v2/offers/{}/hold#0: copied recorded UI values for unsettled fields: path[3] (pickJson not applicable), body$.quoteRequestId (source not available: resp:GET /bff/v2/quote-requests/{}#0:body$.quoteRequestId)
- POST /bff/v2/offers/{}/hold#0: status 404, UI got 201
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200
- GET /bff/v2/insurance/quote#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/insurance/quote#0: copied recorded UI values for unsettled fields: query.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- GET /bff/v2/insurance/quote#0: status 404, UI got 200
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId), form.insuranceQuoteId (flagged)
- POST /portal/bookings#0: status 400, UI got 402

## quote and book shipment {row} / r15: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged)
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200
- GET /bff/v2/insurance/quote#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId), form.insuranceQuoteId (flagged)
- POST /portal/bookings#0: status 400, UI got 303
- GET /portal/bookings/{}#0: copied recorded UI values for unsettled fields: path[2] (source not available: resp:POST /portal/bookings#0:location.path[2])
- GET /portal/bookings/{}#0: status 404, UI got 200
- GET /bff/v2/bookings/{}#0: poll did not reach resp:GET /bff/v2/bookings/{}#0:body$.terminal == "true" after 12 attempts
- GET /bff/v2/bookings/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /portal/bookings/{}#0:html.data.booking-ref)
- GET /bff/v2/bookings/{}#0: status 404, UI got 200

## track shipment and upload document {row} / r01: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202
- GET /bff/v2/documents/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:body$.documentId)
- GET /bff/v2/documents/{}#0: status 404, UI got 200

## track shipment and upload document {row} / r02: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202
- GET /bff/v2/documents/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:body$.documentId)
- GET /bff/v2/documents/{}#0: status 404, UI got 200

## track shipment and upload document {row} / r03: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202
- GET /bff/v2/documents/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:body$.documentId)
- GET /bff/v2/documents/{}#0: status 404, UI got 200

## track shipment and upload document {row} / r04: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202
- GET /bff/v2/documents/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:body$.documentId)
- GET /bff/v2/documents/{}#0: status 404, UI got 200

## track shipment and upload document {row} / r05: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202
- GET /bff/v2/documents/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:body$.documentId)
- GET /bff/v2/documents/{}#0: status 404, UI got 200

## track shipment and upload document {row} / r06: INCOMPLETE

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row

## track shipment and upload document {row} / r07: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- GET /select-account#0: copied recorded UI values for unsettled fields: path[0] (flagged), query.next (flagged)
- POST /session/account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: copied recorded UI values for unsettled fields: path[0] (flagged), path[1] (flagged), header.content-type (flagged), form.next (flagged)
- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202
- GET /bff/v2/documents/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:body$.documentId)
- GET /bff/v2/documents/{}#0: status 404, UI got 200

## track shipment and upload document {row} / r08: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- GET /select-account#0: copied recorded UI values for unsettled fields: path[0] (flagged), query.next (flagged)
- POST /session/account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: copied recorded UI values for unsettled fields: path[0] (flagged), path[1] (flagged), header.content-type (flagged), form.next (flagged)
- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202
- GET /bff/v2/documents/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:body$.documentId)
- GET /bff/v2/documents/{}#0: status 404, UI got 200

## track shipment and upload document {row} / r09: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- GET /select-account#0: copied recorded UI values for unsettled fields: path[0] (flagged), query.next (flagged)
- POST /session/account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: copied recorded UI values for unsettled fields: path[0] (flagged), path[1] (flagged), header.content-type (flagged), form.next (flagged)
- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202
- GET /bff/v2/documents/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:body$.documentId)
- GET /bff/v2/documents/{}#0: status 404, UI got 200

## track shipment and upload document {row} / r10: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- GET /select-account#0: copied recorded UI values for unsettled fields: path[0] (flagged), query.next (flagged)
- POST /session/account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: copied recorded UI values for unsettled fields: path[0] (flagged), path[1] (flagged), header.content-type (flagged), form.next (flagged)
- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202
- GET /bff/v2/documents/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:body$.documentId)
- GET /bff/v2/documents/{}#0: status 404, UI got 200

## track shipment and upload document {row} / r11: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202
- GET /bff/v2/documents/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:body$.documentId)
- GET /bff/v2/documents/{}#0: status 404, UI got 200

## track shipment and upload document {row} / r12: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202
- GET /bff/v2/documents/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:body$.documentId)
- GET /bff/v2/documents/{}#0: status 404, UI got 200

## track shipment and upload document {row} / r13: INCOMPLETE

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row

## track shipment and upload document {row} / r14: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202
- GET /bff/v2/documents/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:body$.documentId)
- GET /bff/v2/documents/{}#0: status 404, UI got 200

## track shipment and upload document {row} / r15: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202
- GET /bff/v2/documents/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:body$.documentId)
- GET /bff/v2/documents/{}#0: status 404, UI got 200

