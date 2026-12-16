# API replay vs UI runs

| Flow | Row | Verdict | Steps sent | Outcomes ok | Notes |
|---|---|---|---|---|---|
| `quote and book shipment {row}` | r01 | **FAIL** | 13/16 | 1/11 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged) … |
| `quote and book shipment {row}` | r02 | **FAIL** | 14/16 | 1/11 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged) … |
| `quote and book shipment {row}` | r03 | **FAIL** | 13/16 | 1/11 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged) … |
| `quote and book shipment {row}` | r04 | **FAIL** | 14/16 | 1/11 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged) … |
| `quote and book shipment {row}` | r05 | **FAIL** | 13/16 | 1/11 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged) … |
| `quote and book shipment {row}` | r06 | **FAIL** | 11/16 | 1/11 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged) … |
| `quote and book shipment {row}` | r07 | **FAIL** | 15/16 | 0/11 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: copied recorded UI values for unsettled fields: form.accountId (flagged) … |
| `quote and book shipment {row}` | r08 | **FAIL** | 16/16 | 0/11 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: copied recorded UI values for unsettled fields: form.accountId (flagged) … |
| `quote and book shipment {row}` | r09 | **FAIL** | 16/16 | 0/11 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: copied recorded UI values for unsettled fields: form.accountId (flagged) … |
| `quote and book shipment {row}` | r10 | **FAIL** | 15/16 | 0/11 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: copied recorded UI values for unsettled fields: form.accountId (flagged) … |
| `quote and book shipment {row}` | r11 | **FAIL** | 14/16 | 1/11 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged) … |
| `quote and book shipment {row}` | r12 | **FAIL** | 10/16 | 1/11 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged) … |
| `quote and book shipment {row}` | r13 | **FAIL** | 10/16 | 1/11 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged) … |
| `quote and book shipment {row}` | r14 | **FAIL** | 12/16 | 1/11 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged) … |
| `quote and book shipment {row}` | r15 | **FAIL** | 13/16 | 1/11 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged) … |
| `quote and book shipment {row}` | r16 | **FAIL** | 13/16 | 1/11 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged) … |
| `quote and book shipment {row}` | r17 | **FAIL** | 12/16 | 1/11 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged) … |
| `quote and book shipment {row}` | r18 | **FAIL** | 15/16 | 0/11 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: copied recorded UI values for unsettled fields: form.accountId (flagged) … |
| `quote and book shipment {row}` | r19 | **FAIL** | 11/16 | 1/11 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged) … |
| `track shipment and upload document {row}` | r01 | **FAIL** | 10/12 | 2/5 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged) … |
| `track shipment and upload document {row}` | r02 | **FAIL** | 10/12 | 2/5 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged) … |
| `track shipment and upload document {row}` | r03 | **FAIL** | 10/12 | 2/5 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged) … |
| `track shipment and upload document {row}` | r04 | **FAIL** | 10/12 | 2/5 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged) … |
| `track shipment and upload document {row}` | r05 | **FAIL** | 10/12 | 1/5 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged) … |
| `track shipment and upload document {row}` | r06 | **INCOMPLETE** | 7/12 | 1/5 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; POST /bff/v2/shipments/{}/documents/{}/finalize#0: unsettled branch — followed the UI run of this row … |
| `track shipment and upload document {row}` | r07 | **FAIL** | 12/12 | 1/5 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: copied recorded UI values for unsettled fields: form.accountId (flagged) … |
| `track shipment and upload document {row}` | r08 | **FAIL** | 12/12 | 1/5 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: copied recorded UI values for unsettled fields: form.accountId (flagged) … |
| `track shipment and upload document {row}` | r09 | **FAIL** | 12/12 | 1/5 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: copied recorded UI values for unsettled fields: form.accountId (flagged) … |
| `track shipment and upload document {row}` | r10 | **FAIL** | 12/12 | 0/5 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: copied recorded UI values for unsettled fields: form.accountId (flagged) … |
| `track shipment and upload document {row}` | r11 | **FAIL** | 10/12 | 2/5 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged) … |
| `track shipment and upload document {row}` | r12 | **FAIL** | 10/12 | 2/5 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged) … |
| `track shipment and upload document {row}` | r13 | **INCOMPLETE** | 7/12 | 1/5 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; POST /bff/v2/shipments/{}/documents/{}/finalize#0: unsettled branch — followed the UI run of this row … |
| `track shipment and upload document {row}` | r14 | **FAIL** | 10/12 | 2/5 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged) … |
| `track shipment and upload document {row}` | r15 | **FAIL** | 10/12 | 2/5 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged) … |
| `track shipment and upload document {row}` | r16 | **FAIL** | 10/12 | 2/5 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged) … |
| `track shipment and upload document {row}` | r17 | **FAIL** | 10/12 | 2/5 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged) … |
| `track shipment and upload document {row}` | r18 | **FAIL** | 12/12 | 1/5 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: copied recorded UI values for unsettled fields: form.accountId (flagged) … |
| `track shipment and upload document {row}` | r19 | **FAIL** | 10/12 | 2/5 | GET /select-account#0: unsettled branch — followed the UI run of this row; POST /session/account#0: unsettled branch — followed the UI run of this row; POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged) … |

## quote and book shipment {row} / r01: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged)
- GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged)
- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal
- GET /bff/v2/insurance/quote#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- POST /portal/bookings#0: status 400, UI got 303 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Bad request · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/port
- GET /portal/bookings/{}#0: unsettled branch — followed the UI run of this row
- GET /portal/bookings/{}#0: copied recorded UI values for unsettled fields: path[2] (source not available: resp:POST /portal/bookings#0:location.path[2])
- GET /portal/bookings/{}#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal
- GET /bff/v2/bookings/{}#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/bookings/{}#0: poll did not reach resp:GET /bff/v2/bookings/{}#0:body$.terminal == "true" after 12 attempts
- GET /bff/v2/bookings/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /portal/bookings/{}#0:html.data.booking-ref)
- GET /bff/v2/bookings/{}#0: status 404, UI got 200 — response: {"error":{"code":"not_found","message":"Booking not found"}}

## quote and book shipment {row} / r02: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged)
- GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged)
- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.revenueTons (flagged), body$.dangerousGoods.unNumber (flagged)
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal
- GET /bff/v2/insurance/quote#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/insurance/quote#0: copied recorded UI values for unsettled fields: query.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- GET /bff/v2/insurance/quote#0: status 404, UI got 200 — response: {"error":{"code":"not_found","message":"Hold not found"}}
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- POST /portal/bookings#0: status 400, UI got 303 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Bad request · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/port
- GET /portal/bookings/{}#0: unsettled branch — followed the UI run of this row
- GET /portal/bookings/{}#0: copied recorded UI values for unsettled fields: path[2] (source not available: resp:POST /portal/bookings#0:location.path[2])
- GET /portal/bookings/{}#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal
- GET /bff/v2/bookings/{}#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/bookings/{}#0: poll did not reach resp:GET /bff/v2/bookings/{}#0:body$.terminal == "true" after 12 attempts
- GET /bff/v2/bookings/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /portal/bookings/{}#0:html.data.booking-ref)
- GET /bff/v2/bookings/{}#0: status 404, UI got 200 — response: {"error":{"code":"not_found","message":"Booking not found"}}

## quote and book shipment {row} / r03: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged)
- GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged)
- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.chargeableWeightKg (flagged)
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal
- GET /bff/v2/insurance/quote#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- POST /portal/bookings#0: status 400, UI got 303 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Bad request · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/port
- GET /portal/bookings/{}#0: unsettled branch — followed the UI run of this row
- GET /portal/bookings/{}#0: copied recorded UI values for unsettled fields: path[2] (source not available: resp:POST /portal/bookings#0:location.path[2])
- GET /portal/bookings/{}#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal
- GET /bff/v2/bookings/{}#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/bookings/{}#0: poll did not reach resp:GET /bff/v2/bookings/{}#0:body$.terminal == "true" after 12 attempts
- GET /bff/v2/bookings/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /portal/bookings/{}#0:html.data.booking-ref)
- GET /bff/v2/bookings/{}#0: status 404, UI got 200 — response: {"error":{"code":"not_found","message":"Booking not found"}}

## quote and book shipment {row} / r04: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged)
- GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged)
- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal
- GET /bff/v2/insurance/quote#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/insurance/quote#0: copied recorded UI values for unsettled fields: query.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- GET /bff/v2/insurance/quote#0: status 404, UI got 200 — response: {"error":{"code":"not_found","message":"Hold not found"}}
- POST /portal/bookings#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId), form.paymentToken (flagged), form.cardLast4 (flagged)
- POST /portal/bookings#0: status 400, UI got 303 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Bad request · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/port
- GET /portal/bookings/{}#0: unsettled branch — followed the UI run of this row
- GET /portal/bookings/{}#0: copied recorded UI values for unsettled fields: path[2] (source not available: resp:POST /portal/bookings#0:location.path[2])
- GET /portal/bookings/{}#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal
- GET /bff/v2/bookings/{}#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/bookings/{}#0: poll did not reach resp:GET /bff/v2/bookings/{}#0:body$.terminal == "true" after 12 attempts
- GET /bff/v2/bookings/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /portal/bookings/{}#0:html.data.booking-ref)
- GET /bff/v2/bookings/{}#0: status 404, UI got 200 — response: {"error":{"code":"not_found","message":"Booking not found"}}

## quote and book shipment {row} / r05: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged)
- GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged)
- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.chargeableWeightKg (flagged), body$.dangerousGoods.unNumber (flagged)
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal
- GET /bff/v2/insurance/quote#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId), form.paymentToken (flagged), form.cardLast4 (flagged)
- POST /portal/bookings#0: status 400, UI got 303 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Bad request · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/port
- GET /portal/bookings/{}#0: unsettled branch — followed the UI run of this row
- GET /portal/bookings/{}#0: copied recorded UI values for unsettled fields: path[2] (source not available: resp:POST /portal/bookings#0:location.path[2])
- GET /portal/bookings/{}#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal
- GET /bff/v2/bookings/{}#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/bookings/{}#0: poll did not reach resp:GET /bff/v2/bookings/{}#0:body$.terminal == "true" after 12 attempts
- GET /bff/v2/bookings/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /portal/bookings/{}#0:html.data.booking-ref)
- GET /bff/v2/bookings/{}#0: status 404, UI got 200 — response: {"error":{"code":"not_found","message":"Booking not found"}}

## quote and book shipment {row} / r06: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged)
- GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged)
- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.revenueTons (flagged)
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal
- GET /bff/v2/insurance/quote#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId), form.paymentToken (flagged), form.cardLast4 (flagged)
- POST /portal/bookings#0: status 400, UI got 402 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Bad request · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/port
- GET /portal/bookings/{}#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/bookings/{}#0: unsettled branch — followed the UI run of this row

## quote and book shipment {row} / r07: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: copied recorded UI values for unsettled fields: form.accountId (flagged)
- POST /session/account#0: status 403, UI got 303 — response: Account not available
- GET /portal/quotes/new#1: status 302, UI got 200
- GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged)
- GET /bff/v2/locations#0: status 401, UI got 200 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged)
- GET /bff/v2/locations#1: status 401, UI got 200 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: header.x-csrf-token (source not available: resp:GET /portal/quotes/new#1:html.input._csrf), body$.originLocationId (source not available: resp:GET /bff/v2/locations#0:body$.items[0].id), body$.destinationLocationId (source not available: resp:GET /bff/v2/locations#1:body$.items[0].id)
- POST /bff/v2/quote-requests#0: status 401, UI got 202 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- GET /bff/v2/quote-requests/{}#0: poll did not reach resp:GET /bff/v2/quote-requests/{}#0:body$.status == "PRICED" after 10 attempts
- GET /bff/v2/quote-requests/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/quote-requests#0:body$.quoteRequestId)
- GET /bff/v2/quote-requests/{}#0: status 401, UI got 200 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- POST /bff/v2/offers/{}/hold#0: copied recorded UI values for unsettled fields: path[3] (pickJson has no value for "{\"error\":{\"code\":\"unauthenticated\",\"mess"), body$.quoteRequestId (source not available: resp:GET /bff/v2/quote-requests/{}#0:body$.quoteRequestId)
- POST /bff/v2/offers/{}/hold#0: status 401, UI got 201 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 302, UI got 200
- GET /bff/v2/insurance/quote#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form._csrf (source not available: resp:GET /portal/bookings/new#0:html.input._csrf), form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- POST /portal/bookings#0: status 302, UI got 303
- GET /portal/bookings/{}#0: unsettled branch — followed the UI run of this row
- GET /portal/bookings/{}#0: copied recorded UI values for unsettled fields: path[2] (source not available: resp:POST /portal/bookings#0:location.path[2])
- GET /portal/bookings/{}#0: status 302, UI got 200
- GET /bff/v2/bookings/{}#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/bookings/{}#0: poll did not reach resp:GET /bff/v2/bookings/{}#0:body$.terminal == "true" after 12 attempts
- GET /bff/v2/bookings/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /portal/bookings/{}#0:html.data.booking-ref)
- GET /bff/v2/bookings/{}#0: status 401, UI got 200 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}

## quote and book shipment {row} / r08: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: copied recorded UI values for unsettled fields: form.accountId (flagged)
- POST /session/account#0: status 403, UI got 303 — response: Account not available
- GET /portal/quotes/new#1: status 302, UI got 200
- GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged)
- GET /bff/v2/locations#0: status 401, UI got 200 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged)
- GET /bff/v2/locations#1: status 401, UI got 200 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: header.x-csrf-token (source not available: resp:GET /portal/quotes/new#1:html.input._csrf), body$.originLocationId (source not available: resp:GET /bff/v2/locations#0:body$.items[0].id), body$.destinationLocationId (source not available: resp:GET /bff/v2/locations#1:body$.items[0].id), body$.cargo.revenueTons (flagged)
- POST /bff/v2/quote-requests#0: status 401, UI got 202 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- GET /bff/v2/quote-requests/{}#0: poll did not reach resp:GET /bff/v2/quote-requests/{}#0:body$.status == "PRICED" after 10 attempts
- GET /bff/v2/quote-requests/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/quote-requests#0:body$.quoteRequestId)
- GET /bff/v2/quote-requests/{}#0: status 401, UI got 200 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- POST /bff/v2/offers/{}/hold#0: copied recorded UI values for unsettled fields: path[3] (pickJson has no value for "{\"error\":{\"code\":\"unauthenticated\",\"mess"), body$.quoteRequestId (source not available: resp:GET /bff/v2/quote-requests/{}#0:body$.quoteRequestId)
- POST /bff/v2/offers/{}/hold#0: status 401, UI got 201 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 302, UI got 200
- GET /bff/v2/insurance/quote#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/insurance/quote#0: copied recorded UI values for unsettled fields: query.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- GET /bff/v2/insurance/quote#0: status 401, UI got 200 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form._csrf (source not available: resp:GET /portal/bookings/new#0:html.input._csrf), form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- POST /portal/bookings#0: status 302, UI got 303
- GET /portal/bookings/{}#0: unsettled branch — followed the UI run of this row
- GET /portal/bookings/{}#0: copied recorded UI values for unsettled fields: path[2] (source not available: resp:POST /portal/bookings#0:location.path[2])
- GET /portal/bookings/{}#0: status 302, UI got 200
- GET /bff/v2/bookings/{}#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/bookings/{}#0: poll did not reach resp:GET /bff/v2/bookings/{}#0:body$.terminal == "true" after 12 attempts
- GET /bff/v2/bookings/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /portal/bookings/{}#0:html.data.booking-ref)
- GET /bff/v2/bookings/{}#0: status 401, UI got 200 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}

## quote and book shipment {row} / r09: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: copied recorded UI values for unsettled fields: form.accountId (flagged)
- POST /session/account#0: status 403, UI got 303 — response: Account not available
- GET /portal/quotes/new#1: status 302, UI got 200
- GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged)
- GET /bff/v2/locations#0: status 401, UI got 200 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged)
- GET /bff/v2/locations#1: status 401, UI got 200 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: header.x-csrf-token (source not available: resp:GET /portal/quotes/new#1:html.input._csrf), body$.originLocationId (source not available: resp:GET /bff/v2/locations#0:body$.items[0].id), body$.destinationLocationId (source not available: resp:GET /bff/v2/locations#1:body$.items[0].id), body$.cargo.chargeableWeightKg (flagged)
- POST /bff/v2/quote-requests#0: status 401, UI got 202 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- GET /bff/v2/quote-requests/{}#0: poll did not reach resp:GET /bff/v2/quote-requests/{}#0:body$.status == "PRICED" after 10 attempts
- GET /bff/v2/quote-requests/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/quote-requests#0:body$.quoteRequestId)
- GET /bff/v2/quote-requests/{}#0: status 401, UI got 200 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- POST /bff/v2/offers/{}/hold#0: copied recorded UI values for unsettled fields: path[3] (pickJson has no value for "{\"error\":{\"code\":\"unauthenticated\",\"mess"), body$.quoteRequestId (source not available: resp:GET /bff/v2/quote-requests/{}#0:body$.quoteRequestId)
- POST /bff/v2/offers/{}/hold#0: status 401, UI got 201 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 302, UI got 200
- GET /bff/v2/insurance/quote#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/insurance/quote#0: copied recorded UI values for unsettled fields: query.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- GET /bff/v2/insurance/quote#0: status 401, UI got 200 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- POST /portal/bookings#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form._csrf (source not available: resp:GET /portal/bookings/new#0:html.input._csrf), form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId), form.paymentToken (flagged), form.cardLast4 (flagged)
- POST /portal/bookings#0: status 302, UI got 303
- GET /portal/bookings/{}#0: unsettled branch — followed the UI run of this row
- GET /portal/bookings/{}#0: copied recorded UI values for unsettled fields: path[2] (source not available: resp:POST /portal/bookings#0:location.path[2])
- GET /portal/bookings/{}#0: status 302, UI got 200
- GET /bff/v2/bookings/{}#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/bookings/{}#0: poll did not reach resp:GET /bff/v2/bookings/{}#0:body$.terminal == "true" after 12 attempts
- GET /bff/v2/bookings/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /portal/bookings/{}#0:html.data.booking-ref)
- GET /bff/v2/bookings/{}#0: status 401, UI got 200 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}

## quote and book shipment {row} / r10: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: copied recorded UI values for unsettled fields: form.accountId (flagged)
- POST /session/account#0: status 403, UI got 303 — response: Account not available
- GET /portal/quotes/new#1: status 302, UI got 200
- GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged)
- GET /bff/v2/locations#0: status 401, UI got 200 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged)
- GET /bff/v2/locations#1: status 401, UI got 200 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: header.x-csrf-token (source not available: resp:GET /portal/quotes/new#1:html.input._csrf), body$.originLocationId (source not available: resp:GET /bff/v2/locations#0:body$.items[0].id), body$.destinationLocationId (source not available: resp:GET /bff/v2/locations#1:body$.items[0].id), body$.dangerousGoods.unNumber (flagged)
- POST /bff/v2/quote-requests#0: status 401, UI got 202 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- GET /bff/v2/quote-requests/{}#0: poll did not reach resp:GET /bff/v2/quote-requests/{}#0:body$.status == "PRICED" after 10 attempts
- GET /bff/v2/quote-requests/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/quote-requests#0:body$.quoteRequestId)
- GET /bff/v2/quote-requests/{}#0: status 401, UI got 200 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- POST /bff/v2/offers/{}/hold#0: copied recorded UI values for unsettled fields: path[3] (pickJson has no value for "{\"error\":{\"code\":\"unauthenticated\",\"mess"), body$.quoteRequestId (source not available: resp:GET /bff/v2/quote-requests/{}#0:body$.quoteRequestId)
- POST /bff/v2/offers/{}/hold#0: status 401, UI got 201 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 302, UI got 200
- GET /bff/v2/insurance/quote#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form._csrf (source not available: resp:GET /portal/bookings/new#0:html.input._csrf), form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId), form.paymentToken (flagged), form.cardLast4 (flagged)
- POST /portal/bookings#0: status 302, UI got 303
- GET /portal/bookings/{}#0: unsettled branch — followed the UI run of this row
- GET /portal/bookings/{}#0: copied recorded UI values for unsettled fields: path[2] (source not available: resp:POST /portal/bookings#0:location.path[2])
- GET /portal/bookings/{}#0: status 302, UI got 200
- GET /bff/v2/bookings/{}#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/bookings/{}#0: poll did not reach resp:GET /bff/v2/bookings/{}#0:body$.terminal == "true" after 12 attempts
- GET /bff/v2/bookings/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /portal/bookings/{}#0:html.data.booking-ref)
- GET /bff/v2/bookings/{}#0: status 401, UI got 200 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}

## quote and book shipment {row} / r11: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged)
- GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged)
- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal
- GET /bff/v2/insurance/quote#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/insurance/quote#0: copied recorded UI values for unsettled fields: query.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- GET /bff/v2/insurance/quote#0: status 404, UI got 200 — response: {"error":{"code":"not_found","message":"Hold not found"}}
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- POST /portal/bookings#0: status 400, UI got 303 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Bad request · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/port
- GET /portal/bookings/{}#0: unsettled branch — followed the UI run of this row
- GET /portal/bookings/{}#0: copied recorded UI values for unsettled fields: path[2] (source not available: resp:POST /portal/bookings#0:location.path[2])
- GET /portal/bookings/{}#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal
- GET /bff/v2/bookings/{}#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/bookings/{}#0: poll did not reach resp:GET /bff/v2/bookings/{}#0:body$.terminal == "true" after 12 attempts
- GET /bff/v2/bookings/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /portal/bookings/{}#0:html.data.booking-ref)
- GET /bff/v2/bookings/{}#0: status 404, UI got 200 — response: {"error":{"code":"not_found","message":"Booking not found"}}

## quote and book shipment {row} / r12: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged)
- GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged)
- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.revenueTons (flagged)
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal
- GET /bff/v2/insurance/quote#0: unsettled branch — followed the UI run of this row
- GET /portal/bookings/{}#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/bookings/{}#0: unsettled branch — followed the UI run of this row
- outcome paymentError: API gives "Your new number is incorrect.", UI showed "Your card number is incorrect."

## quote and book shipment {row} / r13: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged)
- GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged)
- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.revenueTons (flagged)
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal
- GET /bff/v2/insurance/quote#0: unsettled branch — followed the UI run of this row
- GET /portal/bookings/{}#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/bookings/{}#0: unsettled branch — followed the UI run of this row
- outcome paymentError: API gives "Your new number is incorrect.", UI showed "Your card number is incorrect."

## quote and book shipment {row} / r14: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged)
- GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged)
- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.chargeableWeightKg (flagged)
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal
- GET /bff/v2/insurance/quote#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/insurance/quote#0: copied recorded UI values for unsettled fields: query.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- GET /bff/v2/insurance/quote#0: status 404, UI got 200 — response: {"error":{"code":"not_found","message":"Hold not found"}}
- POST /portal/bookings#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId), form.paymentToken (flagged), form.cardLast4 (flagged)
- POST /portal/bookings#0: status 400, UI got 402 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Bad request · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/port
- GET /portal/bookings/{}#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/bookings/{}#0: unsettled branch — followed the UI run of this row

## quote and book shipment {row} / r15: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged)
- GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged)
- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal
- GET /bff/v2/insurance/quote#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- POST /portal/bookings#0: status 400, UI got 303 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Bad request · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/port
- GET /portal/bookings/{}#0: unsettled branch — followed the UI run of this row
- GET /portal/bookings/{}#0: copied recorded UI values for unsettled fields: path[2] (source not available: resp:POST /portal/bookings#0:location.path[2])
- GET /portal/bookings/{}#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal
- GET /bff/v2/bookings/{}#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/bookings/{}#0: poll did not reach resp:GET /bff/v2/bookings/{}#0:body$.terminal == "true" after 12 attempts
- GET /bff/v2/bookings/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /portal/bookings/{}#0:html.data.booking-ref)
- GET /bff/v2/bookings/{}#0: status 404, UI got 200 — response: {"error":{"code":"not_found","message":"Booking not found"}}

## quote and book shipment {row} / r16: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged)
- GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged)
- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.dangerousGoods.unNumber (flagged)
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal
- GET /bff/v2/insurance/quote#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- POST /portal/bookings#0: status 400, UI got 303 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Bad request · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/port
- GET /portal/bookings/{}#0: unsettled branch — followed the UI run of this row
- GET /portal/bookings/{}#0: copied recorded UI values for unsettled fields: path[2] (source not available: resp:POST /portal/bookings#0:location.path[2])
- GET /portal/bookings/{}#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal
- GET /bff/v2/bookings/{}#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/bookings/{}#0: poll did not reach resp:GET /bff/v2/bookings/{}#0:body$.terminal == "true" after 12 attempts
- GET /bff/v2/bookings/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /portal/bookings/{}#0:html.data.booking-ref)
- GET /bff/v2/bookings/{}#0: status 404, UI got 200 — response: {"error":{"code":"not_found","message":"Booking not found"}}

## quote and book shipment {row} / r17: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged)
- GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged)
- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.revenueTons (flagged), body$.dangerousGoods.unNumber (flagged)
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal
- GET /bff/v2/insurance/quote#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/insurance/quote#0: copied recorded UI values for unsettled fields: query.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- GET /bff/v2/insurance/quote#0: status 404, UI got 200 — response: {"error":{"code":"not_found","message":"Hold not found"}}
- POST /portal/bookings#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId), form.paymentToken (flagged), form.cardLast4 (flagged)
- POST /portal/bookings#0: status 400, UI got 402 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Bad request · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/port
- GET /portal/bookings/{}#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/bookings/{}#0: unsettled branch — followed the UI run of this row

## quote and book shipment {row} / r18: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: copied recorded UI values for unsettled fields: form.accountId (flagged)
- POST /session/account#0: status 403, UI got 303 — response: Account not available
- GET /portal/quotes/new#1: status 302, UI got 200
- GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged)
- GET /bff/v2/locations#0: status 401, UI got 200 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged)
- GET /bff/v2/locations#1: status 401, UI got 200 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: header.x-csrf-token (source not available: resp:GET /portal/quotes/new#1:html.input._csrf), body$.originLocationId (source not available: resp:GET /bff/v2/locations#0:body$.items[0].id), body$.destinationLocationId (source not available: resp:GET /bff/v2/locations#1:body$.items[0].id), body$.cargo.chargeableWeightKg (flagged), body$.dangerousGoods.unNumber (flagged)
- POST /bff/v2/quote-requests#0: status 401, UI got 202 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- GET /bff/v2/quote-requests/{}#0: poll did not reach resp:GET /bff/v2/quote-requests/{}#0:body$.status == "PRICED" after 10 attempts
- GET /bff/v2/quote-requests/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/quote-requests#0:body$.quoteRequestId)
- GET /bff/v2/quote-requests/{}#0: status 401, UI got 200 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- POST /bff/v2/offers/{}/hold#0: copied recorded UI values for unsettled fields: path[3] (pickJson has no value for "{\"error\":{\"code\":\"unauthenticated\",\"mess"), body$.quoteRequestId (source not available: resp:GET /bff/v2/quote-requests/{}#0:body$.quoteRequestId)
- POST /bff/v2/offers/{}/hold#0: status 401, UI got 201 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 302, UI got 200
- GET /bff/v2/insurance/quote#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form._csrf (source not available: resp:GET /portal/bookings/new#0:html.input._csrf), form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- POST /portal/bookings#0: status 302, UI got 303
- GET /portal/bookings/{}#0: unsettled branch — followed the UI run of this row
- GET /portal/bookings/{}#0: copied recorded UI values for unsettled fields: path[2] (source not available: resp:POST /portal/bookings#0:location.path[2])
- GET /portal/bookings/{}#0: status 302, UI got 200
- GET /bff/v2/bookings/{}#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/bookings/{}#0: poll did not reach resp:GET /bff/v2/bookings/{}#0:body$.terminal == "true" after 12 attempts
- GET /bff/v2/bookings/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /portal/bookings/{}#0:html.data.booking-ref)
- GET /bff/v2/bookings/{}#0: status 401, UI got 200 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}

## quote and book shipment {row} / r19: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/locations#0: copied recorded UI values for unsettled fields: query.kind (flagged)
- GET /bff/v2/locations#1: copied recorded UI values for unsettled fields: query.kind (flagged)
- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.revenueTons (flagged)
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal
- GET /bff/v2/insurance/quote#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId), form.paymentToken (flagged), form.cardLast4 (flagged)
- POST /portal/bookings#0: status 400, UI got 402 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Bad request · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/port
- GET /portal/bookings/{}#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/bookings/{}#0: unsettled branch — followed the UI run of this row

## track shipment and upload document {row} / r01: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202 — response: {"error":{"code":"upload_missing","message":"Object not found in storage"}}
- GET /bff/v2/documents/{}#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/documents/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:body$.documentId)
- GET /bff/v2/documents/{}#0: status 404, UI got 200 — response: {"error":{"code":"not_found","message":"Document not found"}}

## track shipment and upload document {row} / r02: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202 — response: {"error":{"code":"upload_missing","message":"Object not found in storage"}}
- GET /bff/v2/documents/{}#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/documents/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:body$.documentId)
- GET /bff/v2/documents/{}#0: status 404, UI got 200 — response: {"error":{"code":"not_found","message":"Document not found"}}

## track shipment and upload document {row} / r03: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202 — response: {"error":{"code":"upload_missing","message":"Object not found in storage"}}
- GET /bff/v2/documents/{}#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/documents/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:body$.documentId)
- GET /bff/v2/documents/{}#0: status 404, UI got 200 — response: {"error":{"code":"not_found","message":"Document not found"}}

## track shipment and upload document {row} / r04: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202 — response: {"error":{"code":"upload_missing","message":"Object not found in storage"}}
- GET /bff/v2/documents/{}#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/documents/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:body$.documentId)
- GET /bff/v2/documents/{}#0: status 404, UI got 200 — response: {"error":{"code":"not_found","message":"Document not found"}}

## track shipment and upload document {row} / r05: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202 — response: {"error":{"code":"upload_missing","message":"Object not found in storage"}}
- GET /bff/v2/documents/{}#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/documents/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:body$.documentId)
- GET /bff/v2/documents/{}#0: status 404, UI got 200 — response: {"error":{"code":"not_found","message":"Document not found"}}
- outcome documentMessage: API gives "", UI showed "Not applicable: shipment has no dangerous goods"

## track shipment and upload document {row} / r06: INCOMPLETE

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/documents/{}#0: unsettled branch — followed the UI run of this row

## track shipment and upload document {row} / r07: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: copied recorded UI values for unsettled fields: form.accountId (flagged)
- POST /session/account#0: status 403, UI got 303 — response: Account not available
- GET /portal/shipments#1: status 302, UI got 200
- GET /portal/shipments#2: status 302, UI got 200
- GET /portal/shipments/{}#0: copied recorded UI values for unsettled fields: path[2] (source not available: resp:GET /portal/shipments#2:html.link.path[2]#1)
- GET /portal/shipments/{}#0: status 302, UI got 200
- GET /bff/v2/shipments/{}/milestones#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /portal/shipments/{}#0:html.data.shipment-id)
- GET /bff/v2/shipments/{}/milestones#0: status 401, UI got 200 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /bff/v2/shipments/{}/milestones#0:body$.shipmentId), header.x-csrf-token (source not available: resp:GET /portal/shipments/{}#0:html.input._csrf), body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents#0: status 401, UI got 201 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: path[5] (source not available: resp:POST /bff/v2/shipments/{}/documents#0:body$.documentId), body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 401, UI got 202 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- GET /bff/v2/documents/{}#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/documents/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:body$.documentId)
- GET /bff/v2/documents/{}#0: status 401, UI got 200 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}

## track shipment and upload document {row} / r08: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: copied recorded UI values for unsettled fields: form.accountId (flagged)
- POST /session/account#0: status 403, UI got 303 — response: Account not available
- GET /portal/shipments#1: status 302, UI got 200
- GET /portal/shipments#2: status 302, UI got 200
- GET /portal/shipments/{}#0: copied recorded UI values for unsettled fields: path[2] (source not available: resp:GET /portal/shipments#2:html.link.path[2]#1)
- GET /portal/shipments/{}#0: status 302, UI got 200
- GET /bff/v2/shipments/{}/milestones#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /portal/shipments/{}#0:html.data.shipment-id)
- GET /bff/v2/shipments/{}/milestones#0: status 401, UI got 200 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /bff/v2/shipments/{}/milestones#0:body$.shipmentId), header.x-csrf-token (source not available: resp:GET /portal/shipments/{}#0:html.input._csrf), body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents#0: status 401, UI got 201 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: path[5] (source not available: resp:POST /bff/v2/shipments/{}/documents#0:body$.documentId), body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 401, UI got 202 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- GET /bff/v2/documents/{}#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/documents/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:body$.documentId)
- GET /bff/v2/documents/{}#0: status 401, UI got 200 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}

## track shipment and upload document {row} / r09: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: copied recorded UI values for unsettled fields: form.accountId (flagged)
- POST /session/account#0: status 403, UI got 303 — response: Account not available
- GET /portal/shipments#1: status 302, UI got 200
- GET /portal/shipments#2: status 302, UI got 200
- GET /portal/shipments/{}#0: copied recorded UI values for unsettled fields: path[2] (source not available: resp:GET /portal/shipments#2:html.link.path[2]#1)
- GET /portal/shipments/{}#0: status 302, UI got 200
- GET /bff/v2/shipments/{}/milestones#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /portal/shipments/{}#0:html.data.shipment-id)
- GET /bff/v2/shipments/{}/milestones#0: status 401, UI got 200 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /bff/v2/shipments/{}/milestones#0:body$.shipmentId), header.x-csrf-token (source not available: resp:GET /portal/shipments/{}#0:html.input._csrf), body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents#0: status 401, UI got 201 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: path[5] (source not available: resp:POST /bff/v2/shipments/{}/documents#0:body$.documentId), body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 401, UI got 202 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- GET /bff/v2/documents/{}#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/documents/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:body$.documentId)
- GET /bff/v2/documents/{}#0: status 401, UI got 200 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}

## track shipment and upload document {row} / r10: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: copied recorded UI values for unsettled fields: form.accountId (flagged)
- POST /session/account#0: status 403, UI got 303 — response: Account not available
- GET /portal/shipments#1: status 302, UI got 200
- GET /portal/shipments#2: status 302, UI got 200
- GET /portal/shipments/{}#0: copied recorded UI values for unsettled fields: path[2] (source not available: resp:GET /portal/shipments#2:html.link.path[2]#1)
- GET /portal/shipments/{}#0: status 302, UI got 200
- GET /bff/v2/shipments/{}/milestones#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /portal/shipments/{}#0:html.data.shipment-id)
- GET /bff/v2/shipments/{}/milestones#0: status 401, UI got 200 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /bff/v2/shipments/{}/milestones#0:body$.shipmentId), header.x-csrf-token (source not available: resp:GET /portal/shipments/{}#0:html.input._csrf), body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents#0: status 401, UI got 201 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: path[5] (source not available: resp:POST /bff/v2/shipments/{}/documents#0:body$.documentId), body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 401, UI got 202 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- GET /bff/v2/documents/{}#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/documents/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:body$.documentId)
- GET /bff/v2/documents/{}#0: status 401, UI got 200 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- outcome documentMessage: API gives "", UI showed "Proof of delivery can only be filed after delivery"

## track shipment and upload document {row} / r11: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202 — response: {"error":{"code":"upload_missing","message":"Object not found in storage"}}
- GET /bff/v2/documents/{}#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/documents/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:body$.documentId)
- GET /bff/v2/documents/{}#0: status 404, UI got 200 — response: {"error":{"code":"not_found","message":"Document not found"}}

## track shipment and upload document {row} / r12: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202 — response: {"error":{"code":"upload_missing","message":"Object not found in storage"}}
- GET /bff/v2/documents/{}#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/documents/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:body$.documentId)
- GET /bff/v2/documents/{}#0: status 404, UI got 200 — response: {"error":{"code":"not_found","message":"Document not found"}}

## track shipment and upload document {row} / r13: INCOMPLETE

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/documents/{}#0: unsettled branch — followed the UI run of this row

## track shipment and upload document {row} / r14: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202 — response: {"error":{"code":"upload_missing","message":"Object not found in storage"}}
- GET /bff/v2/documents/{}#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/documents/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:body$.documentId)
- GET /bff/v2/documents/{}#0: status 404, UI got 200 — response: {"error":{"code":"not_found","message":"Document not found"}}

## track shipment and upload document {row} / r15: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202 — response: {"error":{"code":"upload_missing","message":"Object not found in storage"}}
- GET /bff/v2/documents/{}#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/documents/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:body$.documentId)
- GET /bff/v2/documents/{}#0: status 404, UI got 200 — response: {"error":{"code":"not_found","message":"Document not found"}}

## track shipment and upload document {row} / r16: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202 — response: {"error":{"code":"upload_missing","message":"Object not found in storage"}}
- GET /bff/v2/documents/{}#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/documents/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:body$.documentId)
- GET /bff/v2/documents/{}#0: status 404, UI got 200 — response: {"error":{"code":"not_found","message":"Document not found"}}

## track shipment and upload document {row} / r17: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202 — response: {"error":{"code":"upload_missing","message":"Object not found in storage"}}
- GET /bff/v2/documents/{}#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/documents/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:body$.documentId)
- GET /bff/v2/documents/{}#0: status 404, UI got 200 — response: {"error":{"code":"not_found","message":"Document not found"}}

## track shipment and upload document {row} / r18: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: copied recorded UI values for unsettled fields: form.accountId (flagged)
- POST /session/account#0: status 403, UI got 303 — response: Account not available
- GET /portal/shipments#1: status 302, UI got 200
- GET /portal/shipments#2: status 302, UI got 200
- GET /portal/shipments/{}#0: copied recorded UI values for unsettled fields: path[2] (source not available: resp:GET /portal/shipments#2:html.link.path[2]#1)
- GET /portal/shipments/{}#0: status 302, UI got 200
- GET /bff/v2/shipments/{}/milestones#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /portal/shipments/{}#0:html.data.shipment-id)
- GET /bff/v2/shipments/{}/milestones#0: status 401, UI got 200 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /bff/v2/shipments/{}/milestones#0:body$.shipmentId), header.x-csrf-token (source not available: resp:GET /portal/shipments/{}#0:html.input._csrf), body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents#0: status 401, UI got 201 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: path[5] (source not available: resp:POST /bff/v2/shipments/{}/documents#0:body$.documentId), body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 401, UI got 202 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}
- GET /bff/v2/documents/{}#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/documents/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:body$.documentId)
- GET /bff/v2/documents/{}#0: status 401, UI got 200 — response: {"error":{"code":"unauthenticated","message":"Session expired. Please sign in again."}}

## track shipment and upload document {row} / r19: FAIL

- GET /select-account#0: unsettled branch — followed the UI run of this row
- POST /session/account#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202 — response: {"error":{"code":"upload_missing","message":"Object not found in storage"}}
- GET /bff/v2/documents/{}#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/documents/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:body$.documentId)
- GET /bff/v2/documents/{}#0: status 404, UI got 200 — response: {"error":{"code":"not_found","message":"Document not found"}}

