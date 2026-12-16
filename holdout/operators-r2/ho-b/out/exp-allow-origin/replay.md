# API replay vs UI runs

| Flow | Row | Verdict | Steps sent | Outcomes ok | Notes |
|---|---|---|---|---|---|
| `quote and book shipment {row}` | r01 | **FAIL** | 11/19 | 1/11 | POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row; GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged); GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal … |
| `quote and book shipment {row}` | r02 | **FAIL** | 12/19 | 1/11 | POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.revenueTons (flagged); GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged); GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal … |
| `quote and book shipment {row}` | r03 | **FAIL** | 11/19 | 1/11 | POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row; POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.chargeableWeightKg (flagged); GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged) … |
| `quote and book shipment {row}` | r04 | **FAIL** | 12/19 | 1/11 | POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row; GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged); GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal … |
| `quote and book shipment {row}` | r05 | **FAIL** | 11/19 | 1/11 | POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.chargeableWeightKg (flagged); GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged); GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal … |
| `quote and book shipment {row}` | r06 | **FAIL** | 11/19 | 1/11 | POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row; POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.revenueTons (flagged); GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged) … |
| `quote and book shipment {row}` | r07 | **FAIL** | 13/19 | 1/11 | POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row; GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged); GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal … |
| `quote and book shipment {row}` | r08 | **FAIL** | 14/19 | 1/11 | POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row; POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.revenueTons (flagged); GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged) … |
| `quote and book shipment {row}` | r09 | **FAIL** | 14/19 | 1/11 | POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row; POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.chargeableWeightKg (flagged); GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged) … |
| `quote and book shipment {row}` | r10 | **FAIL** | 13/19 | 1/11 | POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row; GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged); GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal … |
| `quote and book shipment {row}` | r11 | **FAIL** | 12/19 | 1/11 | POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row; GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged); GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal … |
| `quote and book shipment {row}` | r12 | **FAIL** | 10/19 | 1/11 | POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row; POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.revenueTons (flagged); GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged) … |
| `quote and book shipment {row}` | r13 | **FAIL** | 10/19 | 1/11 | POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row; POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.revenueTons (flagged); GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged) … |
| `quote and book shipment {row}` | r14 | **FAIL** | 12/19 | 1/11 | POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row; POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.chargeableWeightKg (flagged); GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged) … |
| `quote and book shipment {row}` | r15 | **FAIL** | 11/19 | 1/11 | POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row; GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged); GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal … |
| `quote and book shipment {row}` | r16 | **FAIL** | 11/19 | 1/11 | POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row; GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged); GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal … |
| `quote and book shipment {row}` | r17 | **FAIL** | 12/19 | 1/11 | POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.revenueTons (flagged); GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged); GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal … |
| `quote and book shipment {row}` | r18 | **FAIL** | 13/19 | 1/11 | POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.chargeableWeightKg (flagged); GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged); GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal … |
| `quote and book shipment {row}` | r19 | **FAIL** | 11/19 | 1/11 | POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row; POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.revenueTons (flagged); GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged) … |
| `track shipment and upload document {row}` | r01 | **FAIL** | 9/16 | 2/5 | POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged); PUT http://127.0.0.1:4712/store/fp-docs/acm/{}/{}/{}#0: unsettled branch — followed the UI run of this row; PUT http://127.0.0.1:4712/store/fp-docs/nwt/{}/{}/{}#0: unsettled branch — followed the UI run of this row … |
| `track shipment and upload document {row}` | r02 | **FAIL** | 9/16 | 2/5 | POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged); PUT http://127.0.0.1:4712/store/fp-docs/acm/{}/{}/{}#0: unsettled branch — followed the UI run of this row; PUT http://127.0.0.1:4712/store/fp-docs/nwt/{}/{}/{}#0: unsettled branch — followed the UI run of this row … |
| `track shipment and upload document {row}` | r03 | **FAIL** | 9/16 | 2/5 | POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged); PUT http://127.0.0.1:4712/store/fp-docs/acm/{}/{}/{}#0: unsettled branch — followed the UI run of this row; PUT http://127.0.0.1:4712/store/fp-docs/nwt/{}/{}/{}#0: unsettled branch — followed the UI run of this row … |
| `track shipment and upload document {row}` | r04 | **FAIL** | 9/16 | 2/5 | POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged); PUT http://127.0.0.1:4712/store/fp-docs/acm/{}/{}/{}#0: unsettled branch — followed the UI run of this row; PUT http://127.0.0.1:4712/store/fp-docs/nwt/{}/{}/{}#0: unsettled branch — followed the UI run of this row … |
| `track shipment and upload document {row}` | r05 | **FAIL** | 9/16 | 1/5 | POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged); PUT http://127.0.0.1:4712/store/fp-docs/acm/{}/{}/{}#0: unsettled branch — followed the UI run of this row; PUT http://127.0.0.1:4712/store/fp-docs/nwt/{}/{}/{}#0: unsettled branch — followed the UI run of this row … |
| `track shipment and upload document {row}` | r06 | **INCOMPLETE** | 7/16 | 1/5 | PUT http://127.0.0.1:4712/store/fp-docs/acm/{}/{}/{}#0: unsettled branch — followed the UI run of this row; PUT http://127.0.0.1:4712/store/fp-docs/nwt/{}/{}/{}#0: unsettled branch — followed the UI run of this row; PUT http://127.0.0.1:4712/store/fp-docs/glx/{}/{}/{}#0: unsettled branch — followed the UI run of this row … |
| `track shipment and upload document {row}` | r07 | **FAIL** | 11/16 | 2/5 | POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged); PUT http://127.0.0.1:4712/store/fp-docs/acm/{}/{}/{}#0: unsettled branch — followed the UI run of this row; PUT http://127.0.0.1:4712/store/fp-docs/nwt/{}/{}/{}#0: unsettled branch — followed the UI run of this row … |
| `track shipment and upload document {row}` | r08 | **FAIL** | 11/16 | 2/5 | POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged); PUT http://127.0.0.1:4712/store/fp-docs/acm/{}/{}/{}#0: unsettled branch — followed the UI run of this row; PUT http://127.0.0.1:4712/store/fp-docs/nwt/{}/{}/{}#0: unsettled branch — followed the UI run of this row … |
| `track shipment and upload document {row}` | r09 | **FAIL** | 11/16 | 2/5 | POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged); PUT http://127.0.0.1:4712/store/fp-docs/acm/{}/{}/{}#0: unsettled branch — followed the UI run of this row; PUT http://127.0.0.1:4712/store/fp-docs/nwt/{}/{}/{}#0: unsettled branch — followed the UI run of this row … |
| `track shipment and upload document {row}` | r10 | **FAIL** | 11/16 | 1/5 | POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged); PUT http://127.0.0.1:4712/store/fp-docs/acm/{}/{}/{}#0: unsettled branch — followed the UI run of this row; PUT http://127.0.0.1:4712/store/fp-docs/nwt/{}/{}/{}#0: unsettled branch — followed the UI run of this row … |
| `track shipment and upload document {row}` | r11 | **FAIL** | 9/16 | 2/5 | POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged); PUT http://127.0.0.1:4712/store/fp-docs/acm/{}/{}/{}#0: unsettled branch — followed the UI run of this row; PUT http://127.0.0.1:4712/store/fp-docs/nwt/{}/{}/{}#0: unsettled branch — followed the UI run of this row … |
| `track shipment and upload document {row}` | r12 | **FAIL** | 9/16 | 2/5 | POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged); PUT http://127.0.0.1:4712/store/fp-docs/acm/{}/{}/{}#0: unsettled branch — followed the UI run of this row; PUT http://127.0.0.1:4712/store/fp-docs/nwt/{}/{}/{}#0: unsettled branch — followed the UI run of this row … |
| `track shipment and upload document {row}` | r13 | **INCOMPLETE** | 7/16 | 1/5 | PUT http://127.0.0.1:4712/store/fp-docs/acm/{}/{}/{}#0: unsettled branch — followed the UI run of this row; PUT http://127.0.0.1:4712/store/fp-docs/nwt/{}/{}/{}#0: unsettled branch — followed the UI run of this row; PUT http://127.0.0.1:4712/store/fp-docs/glx/{}/{}/{}#0: unsettled branch — followed the UI run of this row … |
| `track shipment and upload document {row}` | r14 | **FAIL** | 9/16 | 2/5 | POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged); PUT http://127.0.0.1:4712/store/fp-docs/acm/{}/{}/{}#0: unsettled branch — followed the UI run of this row; PUT http://127.0.0.1:4712/store/fp-docs/nwt/{}/{}/{}#0: unsettled branch — followed the UI run of this row … |
| `track shipment and upload document {row}` | r15 | **FAIL** | 9/16 | 2/5 | POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged); PUT http://127.0.0.1:4712/store/fp-docs/acm/{}/{}/{}#0: unsettled branch — followed the UI run of this row; PUT http://127.0.0.1:4712/store/fp-docs/nwt/{}/{}/{}#0: unsettled branch — followed the UI run of this row … |
| `track shipment and upload document {row}` | r16 | **FAIL** | 9/16 | 2/5 | POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged); PUT http://127.0.0.1:4712/store/fp-docs/acm/{}/{}/{}#0: unsettled branch — followed the UI run of this row; PUT http://127.0.0.1:4712/store/fp-docs/nwt/{}/{}/{}#0: unsettled branch — followed the UI run of this row … |
| `track shipment and upload document {row}` | r17 | **FAIL** | 9/16 | 2/5 | POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged); PUT http://127.0.0.1:4712/store/fp-docs/acm/{}/{}/{}#0: unsettled branch — followed the UI run of this row; PUT http://127.0.0.1:4712/store/fp-docs/nwt/{}/{}/{}#0: unsettled branch — followed the UI run of this row … |
| `track shipment and upload document {row}` | r18 | **FAIL** | 11/16 | 2/5 | POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged); PUT http://127.0.0.1:4712/store/fp-docs/acm/{}/{}/{}#0: unsettled branch — followed the UI run of this row; PUT http://127.0.0.1:4712/store/fp-docs/nwt/{}/{}/{}#0: unsettled branch — followed the UI run of this row … |
| `track shipment and upload document {row}` | r19 | **FAIL** | 9/16 | 2/5 | POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged); PUT http://127.0.0.1:4712/store/fp-docs/acm/{}/{}/{}#0: unsettled branch — followed the UI run of this row; PUT http://127.0.0.1:4712/store/fp-docs/nwt/{}/{}/{}#0: unsettled branch — followed the UI run of this row … |

## quote and book shipment {row} / r01: FAIL

- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal
- GET http://127.0.0.1:4712/elements/v1/card#0: unsettled branch — followed the UI run of this row
- POST http://127.0.0.1:4712/v1/tokens#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- POST /portal/bookings#0: status 400, UI got 303 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Bad request · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/port
- GET /portal/bookings/{}#0: condition resp:POST /portal/bookings#0:status == "303" could not be evaluated
- GET /portal/bookings/{}#0: API path skips this step but the UI run did
- GET http://127.0.0.1:4712/elements/v1/card#1: unsettled branch — followed the UI run of this row
- GET /bff/v2/bookings/{}#0: API path skips this step but the UI run did

## quote and book shipment {row} / r02: FAIL

- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.revenueTons (flagged)
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal
- GET http://127.0.0.1:4712/elements/v1/card#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/insurance/quote#0: copied recorded UI values for unsettled fields: query.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- GET /bff/v2/insurance/quote#0: status 404, UI got 200 — response: {"error":{"code":"not_found","message":"Hold not found"}}
- POST http://127.0.0.1:4712/v1/tokens#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- POST /portal/bookings#0: status 400, UI got 303 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Bad request · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/port
- GET /portal/bookings/{}#0: condition resp:POST /portal/bookings#0:status == "303" could not be evaluated
- GET /portal/bookings/{}#0: API path skips this step but the UI run did
- GET http://127.0.0.1:4712/elements/v1/card#1: unsettled branch — followed the UI run of this row
- GET /bff/v2/bookings/{}#0: API path skips this step but the UI run did

## quote and book shipment {row} / r03: FAIL

- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.chargeableWeightKg (flagged)
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal
- GET http://127.0.0.1:4712/elements/v1/card#0: unsettled branch — followed the UI run of this row
- POST http://127.0.0.1:4712/v1/tokens#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- POST /portal/bookings#0: status 400, UI got 303 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Bad request · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/port
- GET /portal/bookings/{}#0: condition resp:POST /portal/bookings#0:status == "303" could not be evaluated
- GET /portal/bookings/{}#0: API path skips this step but the UI run did
- GET http://127.0.0.1:4712/elements/v1/card#1: unsettled branch — followed the UI run of this row
- GET /bff/v2/bookings/{}#0: API path skips this step but the UI run did

## quote and book shipment {row} / r04: FAIL

- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal
- GET http://127.0.0.1:4712/elements/v1/card#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/insurance/quote#0: copied recorded UI values for unsettled fields: query.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- GET /bff/v2/insurance/quote#0: status 404, UI got 200 — response: {"error":{"code":"not_found","message":"Hold not found"}}
- POST http://127.0.0.1:4712/v1/tokens#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId), form.paymentToken (source not available: resp:POST http://127.0.0.1:4712/v1/tokens#0:body$.id), form.cardLast4 (source not available: resp:POST http://127.0.0.1:4712/v1/tokens#0:body$.card.last4)
- POST /portal/bookings#0: status 400, UI got 303 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Bad request · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/port
- GET /portal/bookings/{}#0: condition resp:POST /portal/bookings#0:status == "303" could not be evaluated
- GET /portal/bookings/{}#0: API path skips this step but the UI run did
- GET http://127.0.0.1:4712/elements/v1/card#1: unsettled branch — followed the UI run of this row
- GET /bff/v2/bookings/{}#0: API path skips this step but the UI run did

## quote and book shipment {row} / r05: FAIL

- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.chargeableWeightKg (flagged)
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal
- GET http://127.0.0.1:4712/elements/v1/card#0: unsettled branch — followed the UI run of this row
- POST http://127.0.0.1:4712/v1/tokens#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId), form.paymentToken (source not available: resp:POST http://127.0.0.1:4712/v1/tokens#0:body$.id), form.cardLast4 (source not available: resp:POST http://127.0.0.1:4712/v1/tokens#0:body$.card.last4)
- POST /portal/bookings#0: status 400, UI got 303 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Bad request · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/port
- GET /portal/bookings/{}#0: condition resp:POST /portal/bookings#0:status == "303" could not be evaluated
- GET /portal/bookings/{}#0: API path skips this step but the UI run did
- GET http://127.0.0.1:4712/elements/v1/card#1: unsettled branch — followed the UI run of this row
- GET /bff/v2/bookings/{}#0: API path skips this step but the UI run did

## quote and book shipment {row} / r06: FAIL

- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.revenueTons (flagged)
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal
- GET http://127.0.0.1:4712/elements/v1/card#0: unsettled branch — followed the UI run of this row
- POST http://127.0.0.1:4712/v1/tokens#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId), form.paymentToken (source not available: resp:POST http://127.0.0.1:4712/v1/tokens#0:body$.id), form.cardLast4 (source not available: resp:POST http://127.0.0.1:4712/v1/tokens#0:body$.card.last4)
- POST /portal/bookings#0: status 400, UI got 402 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Bad request · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/port
- GET /portal/bookings/{}#0: condition resp:POST /portal/bookings#0:status == "303" could not be evaluated
- GET http://127.0.0.1:4712/elements/v1/card#1: unsettled branch — followed the UI run of this row

## quote and book shipment {row} / r07: FAIL

- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal
- GET http://127.0.0.1:4712/elements/v1/card#0: unsettled branch — followed the UI run of this row
- POST http://127.0.0.1:4712/v1/tokens#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- POST /portal/bookings#0: status 400, UI got 303 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Bad request · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/port
- GET /portal/bookings/{}#0: condition resp:POST /portal/bookings#0:status == "303" could not be evaluated
- GET /portal/bookings/{}#0: API path skips this step but the UI run did
- GET http://127.0.0.1:4712/elements/v1/card#1: unsettled branch — followed the UI run of this row
- GET /bff/v2/bookings/{}#0: API path skips this step but the UI run did

## quote and book shipment {row} / r08: FAIL

- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.revenueTons (flagged)
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal
- GET http://127.0.0.1:4712/elements/v1/card#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/insurance/quote#0: copied recorded UI values for unsettled fields: query.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- GET /bff/v2/insurance/quote#0: status 404, UI got 200 — response: {"error":{"code":"not_found","message":"Hold not found"}}
- POST http://127.0.0.1:4712/v1/tokens#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- POST /portal/bookings#0: status 400, UI got 303 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Bad request · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/port
- GET /portal/bookings/{}#0: condition resp:POST /portal/bookings#0:status == "303" could not be evaluated
- GET /portal/bookings/{}#0: API path skips this step but the UI run did
- GET http://127.0.0.1:4712/elements/v1/card#1: unsettled branch — followed the UI run of this row
- GET /bff/v2/bookings/{}#0: API path skips this step but the UI run did

## quote and book shipment {row} / r09: FAIL

- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.chargeableWeightKg (flagged)
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal
- GET http://127.0.0.1:4712/elements/v1/card#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/insurance/quote#0: copied recorded UI values for unsettled fields: query.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- GET /bff/v2/insurance/quote#0: status 404, UI got 200 — response: {"error":{"code":"not_found","message":"Hold not found"}}
- POST http://127.0.0.1:4712/v1/tokens#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId), form.paymentToken (source not available: resp:POST http://127.0.0.1:4712/v1/tokens#0:body$.id), form.cardLast4 (source not available: resp:POST http://127.0.0.1:4712/v1/tokens#0:body$.card.last4)
- POST /portal/bookings#0: status 400, UI got 303 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Bad request · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/port
- GET /portal/bookings/{}#0: condition resp:POST /portal/bookings#0:status == "303" could not be evaluated
- GET /portal/bookings/{}#0: API path skips this step but the UI run did
- GET http://127.0.0.1:4712/elements/v1/card#1: unsettled branch — followed the UI run of this row
- GET /bff/v2/bookings/{}#0: API path skips this step but the UI run did

## quote and book shipment {row} / r10: FAIL

- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal
- GET http://127.0.0.1:4712/elements/v1/card#0: unsettled branch — followed the UI run of this row
- POST http://127.0.0.1:4712/v1/tokens#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId), form.paymentToken (source not available: resp:POST http://127.0.0.1:4712/v1/tokens#0:body$.id), form.cardLast4 (source not available: resp:POST http://127.0.0.1:4712/v1/tokens#0:body$.card.last4)
- POST /portal/bookings#0: status 400, UI got 303 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Bad request · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/port
- GET /portal/bookings/{}#0: condition resp:POST /portal/bookings#0:status == "303" could not be evaluated
- GET /portal/bookings/{}#0: API path skips this step but the UI run did
- GET http://127.0.0.1:4712/elements/v1/card#1: unsettled branch — followed the UI run of this row
- GET /bff/v2/bookings/{}#0: API path skips this step but the UI run did

## quote and book shipment {row} / r11: FAIL

- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal
- GET http://127.0.0.1:4712/elements/v1/card#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/insurance/quote#0: copied recorded UI values for unsettled fields: query.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- GET /bff/v2/insurance/quote#0: status 404, UI got 200 — response: {"error":{"code":"not_found","message":"Hold not found"}}
- POST http://127.0.0.1:4712/v1/tokens#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- POST /portal/bookings#0: status 400, UI got 303 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Bad request · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/port
- GET /portal/bookings/{}#0: condition resp:POST /portal/bookings#0:status == "303" could not be evaluated
- GET /portal/bookings/{}#0: API path skips this step but the UI run did
- GET http://127.0.0.1:4712/elements/v1/card#1: unsettled branch — followed the UI run of this row
- GET /bff/v2/bookings/{}#0: API path skips this step but the UI run did

## quote and book shipment {row} / r12: FAIL

- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.revenueTons (flagged)
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal
- GET http://127.0.0.1:4712/elements/v1/card#0: unsettled branch — followed the UI run of this row
- POST http://127.0.0.1:4712/v1/tokens#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: unsettled branch — followed the UI run of this row
- GET http://127.0.0.1:4712/elements/v1/card#1: unsettled branch — followed the UI run of this row

## quote and book shipment {row} / r13: FAIL

- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.revenueTons (flagged)
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal
- GET http://127.0.0.1:4712/elements/v1/card#0: unsettled branch — followed the UI run of this row
- POST http://127.0.0.1:4712/v1/tokens#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: unsettled branch — followed the UI run of this row
- GET http://127.0.0.1:4712/elements/v1/card#1: unsettled branch — followed the UI run of this row

## quote and book shipment {row} / r14: FAIL

- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.chargeableWeightKg (flagged)
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal
- GET http://127.0.0.1:4712/elements/v1/card#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/insurance/quote#0: copied recorded UI values for unsettled fields: query.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- GET /bff/v2/insurance/quote#0: status 404, UI got 200 — response: {"error":{"code":"not_found","message":"Hold not found"}}
- POST http://127.0.0.1:4712/v1/tokens#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId), form.paymentToken (source not available: resp:POST http://127.0.0.1:4712/v1/tokens#0:body$.id), form.cardLast4 (source not available: resp:POST http://127.0.0.1:4712/v1/tokens#0:body$.card.last4)
- POST /portal/bookings#0: status 400, UI got 402 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Bad request · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/port
- GET /portal/bookings/{}#0: condition resp:POST /portal/bookings#0:status == "303" could not be evaluated
- GET http://127.0.0.1:4712/elements/v1/card#1: unsettled branch — followed the UI run of this row

## quote and book shipment {row} / r15: FAIL

- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal
- GET http://127.0.0.1:4712/elements/v1/card#0: unsettled branch — followed the UI run of this row
- POST http://127.0.0.1:4712/v1/tokens#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- POST /portal/bookings#0: status 400, UI got 303 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Bad request · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/port
- GET /portal/bookings/{}#0: condition resp:POST /portal/bookings#0:status == "303" could not be evaluated
- GET /portal/bookings/{}#0: API path skips this step but the UI run did
- GET http://127.0.0.1:4712/elements/v1/card#1: unsettled branch — followed the UI run of this row
- GET /bff/v2/bookings/{}#0: API path skips this step but the UI run did

## quote and book shipment {row} / r16: FAIL

- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal
- GET http://127.0.0.1:4712/elements/v1/card#0: unsettled branch — followed the UI run of this row
- POST http://127.0.0.1:4712/v1/tokens#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- POST /portal/bookings#0: status 400, UI got 303 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Bad request · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/port
- GET /portal/bookings/{}#0: condition resp:POST /portal/bookings#0:status == "303" could not be evaluated
- GET /portal/bookings/{}#0: API path skips this step but the UI run did
- GET http://127.0.0.1:4712/elements/v1/card#1: unsettled branch — followed the UI run of this row
- GET /bff/v2/bookings/{}#0: API path skips this step but the UI run did

## quote and book shipment {row} / r17: FAIL

- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.revenueTons (flagged)
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal
- GET http://127.0.0.1:4712/elements/v1/card#0: unsettled branch — followed the UI run of this row
- GET /bff/v2/insurance/quote#0: copied recorded UI values for unsettled fields: query.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- GET /bff/v2/insurance/quote#0: status 404, UI got 200 — response: {"error":{"code":"not_found","message":"Hold not found"}}
- POST http://127.0.0.1:4712/v1/tokens#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId), form.paymentToken (source not available: resp:POST http://127.0.0.1:4712/v1/tokens#0:body$.id), form.cardLast4 (source not available: resp:POST http://127.0.0.1:4712/v1/tokens#0:body$.card.last4)
- POST /portal/bookings#0: status 400, UI got 402 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Bad request · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/port
- GET /portal/bookings/{}#0: condition resp:POST /portal/bookings#0:status == "303" could not be evaluated
- GET http://127.0.0.1:4712/elements/v1/card#1: unsettled branch — followed the UI run of this row

## quote and book shipment {row} / r18: FAIL

- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.chargeableWeightKg (flagged)
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal
- GET http://127.0.0.1:4712/elements/v1/card#0: unsettled branch — followed the UI run of this row
- POST http://127.0.0.1:4712/v1/tokens#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId)
- POST /portal/bookings#0: status 400, UI got 303 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Bad request · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/port
- GET /portal/bookings/{}#0: condition resp:POST /portal/bookings#0:status == "303" could not be evaluated
- GET /portal/bookings/{}#0: API path skips this step but the UI run did
- GET http://127.0.0.1:4712/elements/v1/card#1: unsettled branch — followed the UI run of this row
- GET /bff/v2/bookings/{}#0: API path skips this step but the UI run did

## quote and book shipment {row} / r19: FAIL

- POST /bff/v2/quote-requests#0: body shape not decidable from the model — used the shape of the UI run of this row
- POST /bff/v2/quote-requests#0: copied recorded UI values for unsettled fields: body$.cargo.revenueTons (flagged)
- GET /portal/bookings/new#0: copied recorded UI values for unsettled fields: query.hold (flagged)
- GET /portal/bookings/new#0: status 404, UI got 200 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Not found · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/portal
- GET http://127.0.0.1:4712/elements/v1/card#0: unsettled branch — followed the UI run of this row
- POST http://127.0.0.1:4712/v1/tokens#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: unsettled branch — followed the UI run of this row
- POST /portal/bookings#0: copied recorded UI values for unsettled fields: form.submissionId (source not available: resp:GET /portal/bookings/new#0:html.input.submissionId), form.holdId (source not available: resp:GET /portal/bookings/new#0:html.input.holdId), form.paymentToken (source not available: resp:POST http://127.0.0.1:4712/v1/tokens#0:body$.id), form.cardLast4 (source not available: resp:POST http://127.0.0.1:4712/v1/tokens#0:body$.card.last4)
- POST /portal/bookings#0: status 400, UI got 402 — response: <!doctype html> <html lang="en"><head> <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"> <title>Bad request · FreightPoint</title> <link rel="stylesheet" href="/assets/portal.css?v=2026.11.3"> </head><body> <header class="topbar"> <a class="brand" href="/port
- GET /portal/bookings/{}#0: condition resp:POST /portal/bookings#0:status == "303" could not be evaluated
- GET http://127.0.0.1:4712/elements/v1/card#1: unsettled branch — followed the UI run of this row

## track shipment and upload document {row} / r01: FAIL

- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- PUT http://127.0.0.1:4712/store/fp-docs/acm/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/nwt/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/glx/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/ini/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202 — response: {"error":{"code":"upload_missing","message":"Object not found in storage"}}
- GET /bff/v2/documents/{}#0: condition resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:status == "202" could not be evaluated
- GET /bff/v2/documents/{}#0: API path skips this step but the UI run did

## track shipment and upload document {row} / r02: FAIL

- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- PUT http://127.0.0.1:4712/store/fp-docs/acm/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/nwt/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/glx/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/ini/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202 — response: {"error":{"code":"upload_missing","message":"Object not found in storage"}}
- GET /bff/v2/documents/{}#0: condition resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:status == "202" could not be evaluated
- GET /bff/v2/documents/{}#0: API path skips this step but the UI run did

## track shipment and upload document {row} / r03: FAIL

- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- PUT http://127.0.0.1:4712/store/fp-docs/acm/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/nwt/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/glx/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/ini/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202 — response: {"error":{"code":"upload_missing","message":"Object not found in storage"}}
- GET /bff/v2/documents/{}#0: condition resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:status == "202" could not be evaluated
- GET /bff/v2/documents/{}#0: API path skips this step but the UI run did

## track shipment and upload document {row} / r04: FAIL

- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- PUT http://127.0.0.1:4712/store/fp-docs/acm/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/nwt/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/glx/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/ini/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202 — response: {"error":{"code":"upload_missing","message":"Object not found in storage"}}
- GET /bff/v2/documents/{}#0: condition resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:status == "202" could not be evaluated
- GET /bff/v2/documents/{}#0: API path skips this step but the UI run did

## track shipment and upload document {row} / r05: FAIL

- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- PUT http://127.0.0.1:4712/store/fp-docs/acm/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/nwt/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/glx/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/ini/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202 — response: {"error":{"code":"upload_missing","message":"Object not found in storage"}}
- GET /bff/v2/documents/{}#0: condition resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:status == "202" could not be evaluated
- GET /bff/v2/documents/{}#0: API path skips this step but the UI run did
- outcome documentMessage: API gives "", UI showed "Not applicable: shipment has no dangerous goods"

## track shipment and upload document {row} / r06: INCOMPLETE

- PUT http://127.0.0.1:4712/store/fp-docs/acm/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/nwt/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/glx/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/ini/{}/{}/{}#0: unsettled branch — followed the UI run of this row

## track shipment and upload document {row} / r07: FAIL

- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- PUT http://127.0.0.1:4712/store/fp-docs/acm/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/nwt/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/glx/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/ini/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202 — response: {"error":{"code":"upload_missing","message":"Object not found in storage"}}
- GET /bff/v2/documents/{}#0: condition resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:status == "202" could not be evaluated
- GET /bff/v2/documents/{}#0: API path skips this step but the UI run did

## track shipment and upload document {row} / r08: FAIL

- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- PUT http://127.0.0.1:4712/store/fp-docs/acm/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/nwt/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/glx/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/ini/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202 — response: {"error":{"code":"upload_missing","message":"Object not found in storage"}}
- GET /bff/v2/documents/{}#0: condition resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:status == "202" could not be evaluated
- GET /bff/v2/documents/{}#0: API path skips this step but the UI run did

## track shipment and upload document {row} / r09: FAIL

- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- PUT http://127.0.0.1:4712/store/fp-docs/acm/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/nwt/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/glx/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/ini/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202 — response: {"error":{"code":"upload_missing","message":"Object not found in storage"}}
- GET /bff/v2/documents/{}#0: condition resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:status == "202" could not be evaluated
- GET /bff/v2/documents/{}#0: API path skips this step but the UI run did

## track shipment and upload document {row} / r10: FAIL

- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- PUT http://127.0.0.1:4712/store/fp-docs/acm/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/nwt/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/glx/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/ini/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202 — response: {"error":{"code":"upload_missing","message":"Object not found in storage"}}
- GET /bff/v2/documents/{}#0: condition resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:status == "202" could not be evaluated
- GET /bff/v2/documents/{}#0: API path skips this step but the UI run did
- outcome documentMessage: API gives "", UI showed "Proof of delivery can only be filed after delivery"

## track shipment and upload document {row} / r11: FAIL

- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- PUT http://127.0.0.1:4712/store/fp-docs/acm/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/nwt/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/glx/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/ini/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202 — response: {"error":{"code":"upload_missing","message":"Object not found in storage"}}
- GET /bff/v2/documents/{}#0: condition resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:status == "202" could not be evaluated
- GET /bff/v2/documents/{}#0: API path skips this step but the UI run did

## track shipment and upload document {row} / r12: FAIL

- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- PUT http://127.0.0.1:4712/store/fp-docs/acm/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/nwt/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/glx/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/ini/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202 — response: {"error":{"code":"upload_missing","message":"Object not found in storage"}}
- GET /bff/v2/documents/{}#0: condition resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:status == "202" could not be evaluated
- GET /bff/v2/documents/{}#0: API path skips this step but the UI run did

## track shipment and upload document {row} / r13: INCOMPLETE

- PUT http://127.0.0.1:4712/store/fp-docs/acm/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/nwt/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/glx/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/ini/{}/{}/{}#0: unsettled branch — followed the UI run of this row

## track shipment and upload document {row} / r14: FAIL

- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- PUT http://127.0.0.1:4712/store/fp-docs/acm/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/nwt/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/glx/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/ini/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202 — response: {"error":{"code":"upload_missing","message":"Object not found in storage"}}
- GET /bff/v2/documents/{}#0: condition resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:status == "202" could not be evaluated
- GET /bff/v2/documents/{}#0: API path skips this step but the UI run did

## track shipment and upload document {row} / r15: FAIL

- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- PUT http://127.0.0.1:4712/store/fp-docs/acm/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/nwt/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/glx/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/ini/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202 — response: {"error":{"code":"upload_missing","message":"Object not found in storage"}}
- GET /bff/v2/documents/{}#0: condition resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:status == "202" could not be evaluated
- GET /bff/v2/documents/{}#0: API path skips this step but the UI run did

## track shipment and upload document {row} / r16: FAIL

- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- PUT http://127.0.0.1:4712/store/fp-docs/acm/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/nwt/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/glx/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/ini/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202 — response: {"error":{"code":"upload_missing","message":"Object not found in storage"}}
- GET /bff/v2/documents/{}#0: condition resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:status == "202" could not be evaluated
- GET /bff/v2/documents/{}#0: API path skips this step but the UI run did

## track shipment and upload document {row} / r17: FAIL

- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- PUT http://127.0.0.1:4712/store/fp-docs/acm/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/nwt/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/glx/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/ini/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202 — response: {"error":{"code":"upload_missing","message":"Object not found in storage"}}
- GET /bff/v2/documents/{}#0: condition resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:status == "202" could not be evaluated
- GET /bff/v2/documents/{}#0: API path skips this step but the UI run did

## track shipment and upload document {row} / r18: FAIL

- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- PUT http://127.0.0.1:4712/store/fp-docs/acm/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/nwt/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/glx/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/ini/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202 — response: {"error":{"code":"upload_missing","message":"Object not found in storage"}}
- GET /bff/v2/documents/{}#0: condition resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:status == "202" could not be evaluated
- GET /bff/v2/documents/{}#0: API path skips this step but the UI run did

## track shipment and upload document {row} / r19: FAIL

- POST /bff/v2/shipments/{}/documents#0: copied recorded UI values for unsettled fields: body$.sizeBytes (flagged), body$.sha256 (flagged)
- PUT http://127.0.0.1:4712/store/fp-docs/acm/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/nwt/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/glx/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- PUT http://127.0.0.1:4712/store/fp-docs/ini/{}/{}/{}#0: unsettled branch — followed the UI run of this row
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: copied recorded UI values for unsettled fields: body$.etag (flagged)
- POST /bff/v2/shipments/{}/documents/{}/finalize#0: status 409, UI got 202 — response: {"error":{"code":"upload_missing","message":"Object not found in storage"}}
- GET /bff/v2/documents/{}#0: condition resp:POST /bff/v2/shipments/{}/documents/{}/finalize#0:status == "202" could not be evaluated
- GET /bff/v2/documents/{}#0: API path skips this step but the UI run did

