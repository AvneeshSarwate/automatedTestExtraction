# API replay vs UI runs

| Flow | Row | Verdict | Steps sent | Outcomes ok | Notes |
|---|---|---|---|---|---|
| `existing patient: book then reschedule or cancel > {changeAction} — {row}` | r01-bcx-primary-followup | **INCOMPLETE** | 17/24 | 0/5 | GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged); POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.reminderChannel (flagged); GET /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row … |
| `existing patient: book then reschedule or cancel > {changeAction} — {row}` | r02-aetna-specialist-newpt | **INCOMPLETE** | 15/24 | 1/5 | GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged); POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.reminderChannel (flagged); GET /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row … |
| `existing patient: book then reschedule or cancel > {changeAction} — {row}` | r03-selfpay-annual | **INCOMPLETE** | 17/24 | 0/5 | GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged); POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.reminderChannel (flagged); GET /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row … |
| `existing patient: book then reschedule or cancel > {changeAction} — {row}` | r04-uhc-invalid-member-pt | **INCOMPLETE** | 15/24 | 1/5 | GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged); POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.reminderChannel (flagged); GET /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row … |
| `existing patient: book then reschedule or cancel > {changeAction} — {row}` | r05-medicare-procedure | **INCOMPLETE** | 17/24 | 0/5 | GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged); POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.reminderChannel (flagged); GET /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row … |
| `existing patient: book then reschedule or cancel > {changeAction} — {row}` | r06-bcx-preventive-lowercase-member | **FAIL** | 19/24 | 0/5 | GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged); POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.reminderChannel (flagged); GET /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row … |
| `existing patient: book then reschedule or cancel > {changeAction} — {row}` | r07-selfpay-pt-no-email | **INCOMPLETE** | 15/24 | 1/5 | GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged); POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.reminderChannel (flagged); GET /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row … |
| `existing patient: book then reschedule or cancel > {changeAction} — {row}` | r08-aetna-invalid-member-newpt | **INCOMPLETE** | 17/24 | 0/5 | GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged); POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.reminderChannel (flagged); GET /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row … |
| `existing patient: book then reschedule or cancel > {changeAction} — {row}` | r09-uhc-primary-followup | **INCOMPLETE** | 17/24 | 0/5 | GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged); POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.reminderChannel (flagged); GET /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row … |
| `existing patient: book then reschedule or cancel > {changeAction} — {row}` | r10-bcx-specialist-followup | **INCOMPLETE** | 15/24 | 1/5 | GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged); POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.reminderChannel (flagged); GET /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row … |
| `existing patient: book then reschedule or cancel > {changeAction} — {row}` | r11-medicare-newpt-internal | **INCOMPLETE** | 17/24 | 0/5 | GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged); POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.reminderChannel (flagged); GET /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row … |
| `existing patient: book then reschedule or cancel > {changeAction} — {row}` | r12-selfpay-specialist-followup | **INCOMPLETE** | 15/24 | 1/5 | GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged); POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.reminderChannel (flagged); GET /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row … |
| `existing patient: book then reschedule or cancel > {changeAction} — {row}` | r13-aetna-lowercase-member-illness-cancel | **FAIL** | 17/24 | 1/5 | GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged); POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.reminderChannel (flagged); GET /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row … |
| `existing patient: book then reschedule or cancel > {changeAction} — {row}` | r14-bcx-mixedcase-email-reschedule | **INCOMPLETE** | 17/24 | 1/5 | GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged); POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.reminderChannel (flagged); GET /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row … |
| `new patient registration and booking > register and book — {row}` | r01-bcx-primary-followup | **FAIL** | 15/21 | 2/4 | POST /api/v1/patients#0: copied recorded UI values for unsettled fields: body$.sex (flagged), body$.coverage.type (flagged); POST /api/v1/patients#0: status 422, UI got 201; GET /api/v1/patients/{}#0: unsettled branch — followed the UI run of this row … |
| `new patient registration and booking > register and book — {row}` | r02-aetna-specialist-newpt | **FAIL** | 15/21 | 2/4 | POST /api/v1/patients#0: copied recorded UI values for unsettled fields: body$.sex (flagged), body$.coverage.type (flagged); POST /api/v1/patients#0: status 422, UI got 201; GET /api/v1/patients/{}#0: unsettled branch — followed the UI run of this row … |
| `new patient registration and booking > register and book — {row}` | r03-selfpay-annual | **INCOMPLETE** | 15/21 | 4/4 | POST /api/v1/patients#0: copied recorded UI values for unsettled fields: body$.sex (flagged), body$.coverage.type (flagged); GET /api/v1/patients/{}#0: unsettled branch — followed the UI run of this row; GET /api/v1/patients/pat_WPQCYRcvnG#0: unsettled branch — followed the UI run of this row … |
| `new patient registration and booking > register and book — {row}` | r04-uhc-invalid-member-pt | **FAIL** | 15/21 | 2/4 | POST /api/v1/patients#0: copied recorded UI values for unsettled fields: body$.sex (flagged), body$.coverage.type (flagged); POST /api/v1/patients#0: status 422, UI got 201; GET /api/v1/patients/{}#0: unsettled branch — followed the UI run of this row … |
| `new patient registration and booking > register and book — {row}` | r05-medicare-procedure | **FAIL** | 15/21 | 2/4 | POST /api/v1/patients#0: copied recorded UI values for unsettled fields: body$.sex (flagged), body$.coverage.type (flagged); POST /api/v1/patients#0: status 422, UI got 201; GET /api/v1/patients/{}#0: unsettled branch — followed the UI run of this row … |
| `new patient registration and booking > register and book — {row}` | r06-bcx-preventive-lowercase-member | **FAIL** | 15/21 | 2/4 | POST /api/v1/patients#0: copied recorded UI values for unsettled fields: body$.sex (flagged), body$.coverage.type (flagged); POST /api/v1/patients#0: status 422, UI got 201; GET /api/v1/patients/{}#0: unsettled branch — followed the UI run of this row … |
| `new patient registration and booking > register and book — {row}` | r07-selfpay-pt-no-email | **FAIL** | 15/21 | 2/4 | POST /api/v1/patients#0: copied recorded UI values for unsettled fields: body$.sex (flagged), body$.coverage.type (flagged); POST /api/v1/patients#0: status 422, UI got 201; GET /api/v1/patients/{}#0: unsettled branch — followed the UI run of this row … |
| `new patient registration and booking > register and book — {row}` | r08-aetna-invalid-member-newpt | **FAIL** | 15/21 | 2/4 | POST /api/v1/patients#0: copied recorded UI values for unsettled fields: body$.sex (flagged), body$.coverage.type (flagged); POST /api/v1/patients#0: status 422, UI got 201; GET /api/v1/patients/{}#0: unsettled branch — followed the UI run of this row … |
| `new patient registration and booking > register and book — {row}` | r09-uhc-primary-followup | **FAIL** | 15/21 | 2/4 | POST /api/v1/patients#0: copied recorded UI values for unsettled fields: body$.sex (flagged), body$.coverage.type (flagged); POST /api/v1/patients#0: status 422, UI got 201; GET /api/v1/patients/{}#0: unsettled branch — followed the UI run of this row … |
| `new patient registration and booking > register and book — {row}` | r10-bcx-specialist-followup | **FAIL** | 18/21 | 2/4 | POST /api/v1/patients#0: copied recorded UI values for unsettled fields: body$.sex (flagged), body$.coverage.type (flagged); POST /api/v1/patients#0: status 422, UI got 201; GET /api/v1/patients/{}#0: unsettled branch — followed the UI run of this row … |
| `new patient registration and booking > register and book — {row}` | r11-medicare-newpt-internal | **FAIL** | 18/21 | 2/4 | POST /api/v1/patients#0: copied recorded UI values for unsettled fields: body$.sex (flagged), body$.coverage.type (flagged); POST /api/v1/patients#0: status 422, UI got 201; GET /api/v1/patients/{}#0: unsettled branch — followed the UI run of this row … |
| `new patient registration and booking > register and book — {row}` | r12-selfpay-specialist-followup | **INCOMPLETE** | 15/21 | 4/4 | POST /api/v1/patients#0: copied recorded UI values for unsettled fields: body$.sex (flagged), body$.coverage.type (flagged); GET /api/v1/patients/{}#0: unsettled branch — followed the UI run of this row; GET /api/v1/patients/pat_WPQCYRcvnG#0: unsettled branch — followed the UI run of this row … |
| `new patient registration and booking > register and book — {row}` | r13-aetna-lowercase-member-illness-cancel | **FAIL** | 15/21 | 2/4 | POST /api/v1/patients#0: copied recorded UI values for unsettled fields: body$.sex (flagged), body$.coverage.type (flagged); POST /api/v1/patients#0: status 422, UI got 201; GET /api/v1/patients/{}#0: unsettled branch — followed the UI run of this row … |
| `new patient registration and booking > register and book — {row}` | r14-bcx-mixedcase-email-reschedule | **FAIL** | 15/21 | 2/4 | POST /api/v1/patients#0: copied recorded UI values for unsettled fields: body$.sex (flagged), body$.coverage.type (flagged); POST /api/v1/patients#0: status 422, UI got 201; GET /api/v1/patients/{}#0: unsettled branch — followed the UI run of this row … |

## existing patient: book then reschedule or cancel > {changeAction} — {row} / r01-bcx-primary-followup: INCOMPLETE

- GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged)
- POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.reminderChannel (flagged)
- GET /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/apt_VSmGPHJRxqiN#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/{}#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/apt_yPPPOgCcTMrG#0: unsettled branch — followed the UI run of this row
- GET /api/v1/slots#1: copied recorded UI values for unsettled fields: query.date (flagged)
- POST /api/v1/appointments/apt_yPPPOgCcTMrG/{}#0: unsettled branch — followed the UI run of this row
- POST /api/v1/appointments/{}/{}#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/apt_VSmGPHJRxqiN#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/{}#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/{}#0: copied recorded UI values for unsettled fields: body$.changeReason (flagged)

## existing patient: book then reschedule or cancel > {changeAction} — {row} / r02-aetna-specialist-newpt: INCOMPLETE

- GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged)
- POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.reminderChannel (flagged)
- GET /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/apt_VSmGPHJRxqiN#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/{}#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/apt_yPPPOgCcTMrG#0: unsettled branch — followed the UI run of this row
- POST /api/v1/appointments/apt_yPPPOgCcTMrG/{}#0: unsettled branch — followed the UI run of this row
- POST /api/v1/appointments/{}/{}#0: unsettled branch — followed the UI run of this row
- POST /api/v1/appointments/{}/{}#0: copied recorded UI values for unsettled fields: body$.reasonCode (flagged)
- PATCH /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/apt_VSmGPHJRxqiN#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/{}#0: unsettled branch — followed the UI run of this row

## existing patient: book then reschedule or cancel > {changeAction} — {row} / r03-selfpay-annual: INCOMPLETE

- GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged)
- POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.reminderChannel (flagged)
- GET /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/apt_VSmGPHJRxqiN#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/{}#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/apt_yPPPOgCcTMrG#0: unsettled branch — followed the UI run of this row
- GET /api/v1/slots#1: copied recorded UI values for unsettled fields: query.date (flagged)
- POST /api/v1/appointments/apt_yPPPOgCcTMrG/{}#0: unsettled branch — followed the UI run of this row
- POST /api/v1/appointments/{}/{}#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/apt_VSmGPHJRxqiN#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/{}#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/{}#0: copied recorded UI values for unsettled fields: body$.changeReason (flagged)

## existing patient: book then reschedule or cancel > {changeAction} — {row} / r04-uhc-invalid-member-pt: INCOMPLETE

- GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged)
- POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.reminderChannel (flagged)
- GET /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/apt_VSmGPHJRxqiN#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/{}#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/apt_yPPPOgCcTMrG#0: unsettled branch — followed the UI run of this row
- POST /api/v1/appointments/apt_yPPPOgCcTMrG/{}#0: unsettled branch — followed the UI run of this row
- POST /api/v1/appointments/{}/{}#0: unsettled branch — followed the UI run of this row
- POST /api/v1/appointments/{}/{}#0: copied recorded UI values for unsettled fields: body$.reasonCode (flagged)
- PATCH /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/apt_VSmGPHJRxqiN#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/{}#0: unsettled branch — followed the UI run of this row

## existing patient: book then reschedule or cancel > {changeAction} — {row} / r05-medicare-procedure: INCOMPLETE

- GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged)
- POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.reminderChannel (flagged)
- GET /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/apt_VSmGPHJRxqiN#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/{}#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/apt_yPPPOgCcTMrG#0: unsettled branch — followed the UI run of this row
- GET /api/v1/slots#1: copied recorded UI values for unsettled fields: query.date (flagged)
- POST /api/v1/appointments/apt_yPPPOgCcTMrG/{}#0: unsettled branch — followed the UI run of this row
- POST /api/v1/appointments/{}/{}#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/apt_VSmGPHJRxqiN#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/{}#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/{}#0: copied recorded UI values for unsettled fields: body$.changeReason (flagged)

## existing patient: book then reschedule or cancel > {changeAction} — {row} / r06-bcx-preventive-lowercase-member: FAIL

- GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged)
- POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.reminderChannel (flagged)
- GET /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/apt_NPxrvsMEnEXL#0: poll did not reach resp:GET /api/v1/appointments/apt_NPxrvsMEnEXL#0:header.etag == "W/\"apt_NPxrvsMEnEXL.2\"" after 10 attempts
- GET /api/v1/appointments/apt_NPxrvsMEnEXL#0: copied recorded UI values for unsettled fields: path[0] (flagged), path[1] (flagged), path[2] (flagged), path[3] (flagged), header.x-client-version (flagged), header.x-request-id (flagged), cookie.hc_sid (flagged)
- GET /api/v1/appointments/apt_NPxrvsMEnEXL#0: status 401, UI got 200
- GET /api/v1/appointments/apt_VSmGPHJRxqiN#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/apt_VSmGPHJRxqiN#0: poll did not reach resp:GET /api/v1/appointments/apt_VSmGPHJRxqiN#0:header.etag == "W/\"apt_VSmGPHJRxqiN.2\"" after 12 attempts
- GET /api/v1/appointments/apt_VSmGPHJRxqiN#0: copied recorded UI values for unsettled fields: path[0] (flagged), path[1] (flagged), path[2] (flagged), path[3] (flagged), header.x-client-version (flagged), header.x-request-id (flagged), cookie.hc_sid (flagged)
- GET /api/v1/appointments/apt_VSmGPHJRxqiN#0: status 401, UI got 200
- GET /api/v1/appointments/{}#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/apt_yPPPOgCcTMrG#0: unsettled branch — followed the UI run of this row
- GET /api/v1/slots#1: copied recorded UI values for unsettled fields: query.date (flagged)
- POST /api/v1/appointments/apt_yPPPOgCcTMrG/{}#0: unsettled branch — followed the UI run of this row
- POST /api/v1/appointments/{}/{}#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/apt_NPxrvsMEnEXL#0: copied recorded UI values for unsettled fields: path[0] (flagged), path[1] (flagged), path[2] (flagged), path[3] (flagged), header.content-type (flagged), header.if-match (flagged), header.origin (flagged), header.x-client-version (flagged), header.x-csrf-token (flagged), header.x-request-id (flagged), cookie.hc_sid (flagged), body$.slotId (flagged), body$.changeReason (flagged)
- PATCH /api/v1/appointments/apt_NPxrvsMEnEXL#0: status 401, UI got 200
- PATCH /api/v1/appointments/apt_VSmGPHJRxqiN#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/apt_VSmGPHJRxqiN#0: copied recorded UI values for unsettled fields: path[0] (flagged), path[1] (flagged), path[2] (flagged), path[3] (flagged), header.content-type (flagged), header.if-match (flagged), header.origin (flagged), header.x-client-version (flagged), header.x-csrf-token (flagged), header.x-request-id (flagged), cookie.hc_sid (flagged), body$.slotId (flagged), body$.changeReason (flagged)
- PATCH /api/v1/appointments/apt_VSmGPHJRxqiN#0: status 401, UI got 200
- PATCH /api/v1/appointments/{}#0: unsettled branch — followed the UI run of this row

## existing patient: book then reschedule or cancel > {changeAction} — {row} / r07-selfpay-pt-no-email: INCOMPLETE

- GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged)
- POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.reminderChannel (flagged)
- GET /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/apt_VSmGPHJRxqiN#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/{}#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/apt_yPPPOgCcTMrG#0: unsettled branch — followed the UI run of this row
- POST /api/v1/appointments/apt_yPPPOgCcTMrG/{}#0: unsettled branch — followed the UI run of this row
- POST /api/v1/appointments/{}/{}#0: unsettled branch — followed the UI run of this row
- POST /api/v1/appointments/{}/{}#0: copied recorded UI values for unsettled fields: body$.reasonCode (flagged)
- PATCH /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/apt_VSmGPHJRxqiN#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/{}#0: unsettled branch — followed the UI run of this row

## existing patient: book then reschedule or cancel > {changeAction} — {row} / r08-aetna-invalid-member-newpt: INCOMPLETE

- GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged)
- POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.reminderChannel (flagged)
- GET /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/apt_VSmGPHJRxqiN#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/{}#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/apt_yPPPOgCcTMrG#0: unsettled branch — followed the UI run of this row
- GET /api/v1/slots#1: copied recorded UI values for unsettled fields: query.date (flagged)
- POST /api/v1/appointments/apt_yPPPOgCcTMrG/{}#0: unsettled branch — followed the UI run of this row
- POST /api/v1/appointments/{}/{}#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/apt_VSmGPHJRxqiN#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/{}#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/{}#0: copied recorded UI values for unsettled fields: body$.changeReason (flagged)

## existing patient: book then reschedule or cancel > {changeAction} — {row} / r09-uhc-primary-followup: INCOMPLETE

- GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged)
- POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.reminderChannel (flagged)
- GET /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/apt_VSmGPHJRxqiN#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/{}#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/apt_yPPPOgCcTMrG#0: unsettled branch — followed the UI run of this row
- GET /api/v1/slots#1: copied recorded UI values for unsettled fields: query.date (flagged)
- POST /api/v1/appointments/apt_yPPPOgCcTMrG/{}#0: unsettled branch — followed the UI run of this row
- POST /api/v1/appointments/{}/{}#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/apt_VSmGPHJRxqiN#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/{}#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/{}#0: copied recorded UI values for unsettled fields: body$.changeReason (flagged)

## existing patient: book then reschedule or cancel > {changeAction} — {row} / r10-bcx-specialist-followup: INCOMPLETE

- GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged)
- POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.reminderChannel (flagged)
- GET /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/apt_VSmGPHJRxqiN#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/{}#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/apt_yPPPOgCcTMrG#0: unsettled branch — followed the UI run of this row
- POST /api/v1/appointments/apt_yPPPOgCcTMrG/{}#0: unsettled branch — followed the UI run of this row
- POST /api/v1/appointments/{}/{}#0: unsettled branch — followed the UI run of this row
- POST /api/v1/appointments/{}/{}#0: copied recorded UI values for unsettled fields: body$.reasonCode (flagged)
- PATCH /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/apt_VSmGPHJRxqiN#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/{}#0: unsettled branch — followed the UI run of this row

## existing patient: book then reschedule or cancel > {changeAction} — {row} / r11-medicare-newpt-internal: INCOMPLETE

- GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged)
- POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.reminderChannel (flagged)
- GET /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/apt_VSmGPHJRxqiN#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/{}#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/apt_yPPPOgCcTMrG#0: unsettled branch — followed the UI run of this row
- GET /api/v1/slots#1: copied recorded UI values for unsettled fields: query.date (flagged)
- POST /api/v1/appointments/apt_yPPPOgCcTMrG/{}#0: unsettled branch — followed the UI run of this row
- POST /api/v1/appointments/{}/{}#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/apt_VSmGPHJRxqiN#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/{}#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/{}#0: copied recorded UI values for unsettled fields: body$.changeReason (flagged)

## existing patient: book then reschedule or cancel > {changeAction} — {row} / r12-selfpay-specialist-followup: INCOMPLETE

- GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged)
- POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.reminderChannel (flagged)
- GET /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/apt_VSmGPHJRxqiN#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/{}#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/apt_yPPPOgCcTMrG#0: unsettled branch — followed the UI run of this row
- POST /api/v1/appointments/apt_yPPPOgCcTMrG/{}#0: unsettled branch — followed the UI run of this row
- POST /api/v1/appointments/{}/{}#0: unsettled branch — followed the UI run of this row
- POST /api/v1/appointments/{}/{}#0: copied recorded UI values for unsettled fields: body$.reasonCode (flagged)
- PATCH /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/apt_VSmGPHJRxqiN#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/{}#0: unsettled branch — followed the UI run of this row

## existing patient: book then reschedule or cancel > {changeAction} — {row} / r13-aetna-lowercase-member-illness-cancel: FAIL

- GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged)
- POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.reminderChannel (flagged)
- GET /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/apt_VSmGPHJRxqiN#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/{}#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/apt_yPPPOgCcTMrG#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/apt_yPPPOgCcTMrG#0: poll did not reach resp:GET /api/v1/appointments/apt_yPPPOgCcTMrG#0:header.etag == "W/\"apt_yPPPOgCcTMrG.2\"" after 10 attempts
- GET /api/v1/appointments/apt_yPPPOgCcTMrG#0: copied recorded UI values for unsettled fields: path[0] (flagged), path[1] (flagged), path[2] (flagged), path[3] (flagged), header.x-client-version (flagged), header.x-request-id (flagged), cookie.hc_sid (flagged)
- GET /api/v1/appointments/apt_yPPPOgCcTMrG#0: status 401, UI got 200
- POST /api/v1/appointments/apt_yPPPOgCcTMrG/{}#0: unsettled branch — followed the UI run of this row
- POST /api/v1/appointments/apt_yPPPOgCcTMrG/{}#0: copied recorded UI values for unsettled fields: path[0] (flagged), path[1] (flagged), path[2] (flagged), path[3] (flagged), path[4] (flagged), header.content-type (flagged), header.if-match (flagged), header.origin (flagged), header.x-client-version (flagged), header.x-csrf-token (flagged), header.x-request-id (flagged), cookie.hc_sid (flagged), body$.reasonCode (flagged)
- POST /api/v1/appointments/apt_yPPPOgCcTMrG/{}#0: status 401, UI got 200
- POST /api/v1/appointments/{}/{}#0: unsettled branch — followed the UI run of this row
- POST /api/v1/appointments/{}/{}#0: copied recorded UI values for unsettled fields: body$.reasonCode (flagged)
- PATCH /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/apt_VSmGPHJRxqiN#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/{}#0: unsettled branch — followed the UI run of this row

## existing patient: book then reschedule or cancel > {changeAction} — {row} / r14-bcx-mixedcase-email-reschedule: INCOMPLETE

- GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged)
- POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.reminderChannel (flagged)
- GET /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/apt_VSmGPHJRxqiN#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/{}#0: unsettled branch — followed the UI run of this row
- GET /api/v1/appointments/apt_yPPPOgCcTMrG#0: unsettled branch — followed the UI run of this row
- GET /api/v1/slots#1: copied recorded UI values for unsettled fields: query.date (flagged)
- POST /api/v1/appointments/apt_yPPPOgCcTMrG/{}#0: unsettled branch — followed the UI run of this row
- POST /api/v1/appointments/{}/{}#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/apt_NPxrvsMEnEXL#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/apt_VSmGPHJRxqiN#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/{}#0: unsettled branch — followed the UI run of this row
- PATCH /api/v1/appointments/{}#0: copied recorded UI values for unsettled fields: body$.changeReason (flagged)

## new patient registration and booking > register and book — {row} / r01-bcx-primary-followup: FAIL

- POST /api/v1/patients#0: copied recorded UI values for unsettled fields: body$.sex (flagged), body$.coverage.type (flagged)
- POST /api/v1/patients#0: status 422, UI got 201
- GET /api/v1/patients/{}#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /api/v1/patients#0:body$.id)
- GET /api/v1/patients/{}#0: status 404, UI got 200
- GET /api/v1/patients/pat_WPQCYRcvnG#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WPQCYRcvnG/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}/appointments#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /api/v1/patients/{}#0:body$.id)
- GET /api/v1/patients/{}/appointments#0: status 404, UI got 200
- GET /api/v1/patients/pat_WPQCYRcvnG#1: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn#1: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}#1: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}#1: status 404, UI got 200
- GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged)
- POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.patientId (source not available: resp:POST /api/v1/patients#0:body$.id), body$.reminderChannel (flagged)
- POST /api/v1/appointments#0: status 422, UI got 201
- GET /api/v1/appointments/{}#0: poll did not reach !(resp:GET /api/v1/appointments/{}#0:body$.status in ["pending_eligibility"]) after 12 attempts
- GET /api/v1/appointments/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /api/v1/appointments#0:body$.id)
- GET /api/v1/appointments/{}#0: status 404, UI got 200

## new patient registration and booking > register and book — {row} / r02-aetna-specialist-newpt: FAIL

- POST /api/v1/patients#0: copied recorded UI values for unsettled fields: body$.sex (flagged), body$.coverage.type (flagged)
- POST /api/v1/patients#0: status 422, UI got 201
- GET /api/v1/patients/{}#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /api/v1/patients#0:body$.id)
- GET /api/v1/patients/{}#0: status 404, UI got 200
- GET /api/v1/patients/pat_WPQCYRcvnG#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WPQCYRcvnG/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}/appointments#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /api/v1/patients/{}#0:body$.id)
- GET /api/v1/patients/{}/appointments#0: status 404, UI got 200
- GET /api/v1/patients/pat_WPQCYRcvnG#1: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn#1: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}#1: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}#1: status 404, UI got 200
- GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged)
- POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.patientId (source not available: resp:POST /api/v1/patients#0:body$.id), body$.reminderChannel (flagged)
- POST /api/v1/appointments#0: status 422, UI got 201
- GET /api/v1/appointments/{}#0: poll did not reach !(resp:GET /api/v1/appointments/{}#0:body$.status in ["pending_eligibility"]) after 12 attempts
- GET /api/v1/appointments/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /api/v1/appointments#0:body$.id)
- GET /api/v1/appointments/{}#0: status 404, UI got 200

## new patient registration and booking > register and book — {row} / r03-selfpay-annual: INCOMPLETE

- POST /api/v1/patients#0: copied recorded UI values for unsettled fields: body$.sex (flagged), body$.coverage.type (flagged)
- GET /api/v1/patients/{}#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WPQCYRcvnG#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WPQCYRcvnG/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WPQCYRcvnG#1: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn#1: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}#1: unsettled branch — followed the UI run of this row
- GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged)
- POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.reminderChannel (flagged)

## new patient registration and booking > register and book — {row} / r04-uhc-invalid-member-pt: FAIL

- POST /api/v1/patients#0: copied recorded UI values for unsettled fields: body$.sex (flagged), body$.coverage.type (flagged)
- POST /api/v1/patients#0: status 422, UI got 201
- GET /api/v1/patients/{}#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /api/v1/patients#0:body$.id)
- GET /api/v1/patients/{}#0: status 404, UI got 200
- GET /api/v1/patients/pat_WPQCYRcvnG#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WPQCYRcvnG/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}/appointments#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /api/v1/patients/{}#0:body$.id)
- GET /api/v1/patients/{}/appointments#0: status 404, UI got 200
- GET /api/v1/patients/pat_WPQCYRcvnG#1: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn#1: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}#1: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}#1: status 404, UI got 200
- GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged)
- POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.patientId (source not available: resp:POST /api/v1/patients#0:body$.id), body$.reminderChannel (flagged)
- POST /api/v1/appointments#0: status 422, UI got 201
- GET /api/v1/appointments/{}#0: poll did not reach !(resp:GET /api/v1/appointments/{}#0:body$.status in ["pending_eligibility"]) after 12 attempts
- GET /api/v1/appointments/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /api/v1/appointments#0:body$.id)
- GET /api/v1/appointments/{}#0: status 404, UI got 200

## new patient registration and booking > register and book — {row} / r05-medicare-procedure: FAIL

- POST /api/v1/patients#0: copied recorded UI values for unsettled fields: body$.sex (flagged), body$.coverage.type (flagged)
- POST /api/v1/patients#0: status 422, UI got 201
- GET /api/v1/patients/{}#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /api/v1/patients#0:body$.id)
- GET /api/v1/patients/{}#0: status 404, UI got 200
- GET /api/v1/patients/pat_WPQCYRcvnG#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WPQCYRcvnG/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}/appointments#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /api/v1/patients/{}#0:body$.id)
- GET /api/v1/patients/{}/appointments#0: status 404, UI got 200
- GET /api/v1/patients/pat_WPQCYRcvnG#1: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn#1: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}#1: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}#1: status 404, UI got 200
- GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged)
- POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.patientId (source not available: resp:POST /api/v1/patients#0:body$.id), body$.reminderChannel (flagged)
- POST /api/v1/appointments#0: status 422, UI got 201
- GET /api/v1/appointments/{}#0: poll did not reach !(resp:GET /api/v1/appointments/{}#0:body$.status in ["pending_eligibility"]) after 12 attempts
- GET /api/v1/appointments/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /api/v1/appointments#0:body$.id)
- GET /api/v1/appointments/{}#0: status 404, UI got 200

## new patient registration and booking > register and book — {row} / r06-bcx-preventive-lowercase-member: FAIL

- POST /api/v1/patients#0: copied recorded UI values for unsettled fields: body$.sex (flagged), body$.coverage.type (flagged)
- POST /api/v1/patients#0: status 422, UI got 201
- GET /api/v1/patients/{}#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /api/v1/patients#0:body$.id)
- GET /api/v1/patients/{}#0: status 404, UI got 200
- GET /api/v1/patients/pat_WPQCYRcvnG#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WPQCYRcvnG/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}/appointments#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /api/v1/patients/{}#0:body$.id)
- GET /api/v1/patients/{}/appointments#0: status 404, UI got 200
- GET /api/v1/patients/pat_WPQCYRcvnG#1: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn#1: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}#1: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}#1: status 404, UI got 200
- GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged)
- POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.patientId (source not available: resp:POST /api/v1/patients#0:body$.id), body$.reminderChannel (flagged)
- POST /api/v1/appointments#0: status 422, UI got 201
- GET /api/v1/appointments/{}#0: poll did not reach !(resp:GET /api/v1/appointments/{}#0:body$.status in ["pending_eligibility"]) after 12 attempts
- GET /api/v1/appointments/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /api/v1/appointments#0:body$.id)
- GET /api/v1/appointments/{}#0: status 404, UI got 200

## new patient registration and booking > register and book — {row} / r07-selfpay-pt-no-email: FAIL

- POST /api/v1/patients#0: copied recorded UI values for unsettled fields: body$.sex (flagged), body$.coverage.type (flagged)
- POST /api/v1/patients#0: status 422, UI got 201
- GET /api/v1/patients/{}#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /api/v1/patients#0:body$.id)
- GET /api/v1/patients/{}#0: status 404, UI got 200
- GET /api/v1/patients/pat_WPQCYRcvnG#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WPQCYRcvnG/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}/appointments#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /api/v1/patients/{}#0:body$.id)
- GET /api/v1/patients/{}/appointments#0: status 404, UI got 200
- GET /api/v1/patients/pat_WPQCYRcvnG#1: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn#1: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}#1: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}#1: status 404, UI got 200
- GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged)
- POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.patientId (source not available: resp:POST /api/v1/patients#0:body$.id), body$.reminderChannel (flagged)
- POST /api/v1/appointments#0: status 422, UI got 201
- GET /api/v1/appointments/{}#0: poll did not reach !(resp:GET /api/v1/appointments/{}#0:body$.status in ["pending_eligibility"]) after 12 attempts
- GET /api/v1/appointments/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /api/v1/appointments#0:body$.id)
- GET /api/v1/appointments/{}#0: status 404, UI got 200

## new patient registration and booking > register and book — {row} / r08-aetna-invalid-member-newpt: FAIL

- POST /api/v1/patients#0: copied recorded UI values for unsettled fields: body$.sex (flagged), body$.coverage.type (flagged)
- POST /api/v1/patients#0: status 422, UI got 201
- GET /api/v1/patients/{}#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /api/v1/patients#0:body$.id)
- GET /api/v1/patients/{}#0: status 404, UI got 200
- GET /api/v1/patients/pat_WPQCYRcvnG#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WPQCYRcvnG/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}/appointments#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /api/v1/patients/{}#0:body$.id)
- GET /api/v1/patients/{}/appointments#0: status 404, UI got 200
- GET /api/v1/patients/pat_WPQCYRcvnG#1: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn#1: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}#1: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}#1: status 404, UI got 200
- GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged)
- POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.patientId (source not available: resp:POST /api/v1/patients#0:body$.id), body$.reminderChannel (flagged)
- POST /api/v1/appointments#0: status 422, UI got 201
- GET /api/v1/appointments/{}#0: poll did not reach !(resp:GET /api/v1/appointments/{}#0:body$.status in ["pending_eligibility"]) after 12 attempts
- GET /api/v1/appointments/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /api/v1/appointments#0:body$.id)
- GET /api/v1/appointments/{}#0: status 404, UI got 200

## new patient registration and booking > register and book — {row} / r09-uhc-primary-followup: FAIL

- POST /api/v1/patients#0: copied recorded UI values for unsettled fields: body$.sex (flagged), body$.coverage.type (flagged)
- POST /api/v1/patients#0: status 422, UI got 201
- GET /api/v1/patients/{}#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /api/v1/patients#0:body$.id)
- GET /api/v1/patients/{}#0: status 404, UI got 200
- GET /api/v1/patients/pat_WPQCYRcvnG#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WPQCYRcvnG/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}/appointments#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /api/v1/patients/{}#0:body$.id)
- GET /api/v1/patients/{}/appointments#0: status 404, UI got 200
- GET /api/v1/patients/pat_WPQCYRcvnG#1: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn#1: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}#1: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}#1: status 404, UI got 200
- GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged)
- POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.patientId (source not available: resp:POST /api/v1/patients#0:body$.id), body$.reminderChannel (flagged)
- POST /api/v1/appointments#0: status 422, UI got 201
- GET /api/v1/appointments/{}#0: poll did not reach !(resp:GET /api/v1/appointments/{}#0:body$.status in ["pending_eligibility"]) after 12 attempts
- GET /api/v1/appointments/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /api/v1/appointments#0:body$.id)
- GET /api/v1/appointments/{}#0: status 404, UI got 200

## new patient registration and booking > register and book — {row} / r10-bcx-specialist-followup: FAIL

- POST /api/v1/patients#0: copied recorded UI values for unsettled fields: body$.sex (flagged), body$.coverage.type (flagged)
- POST /api/v1/patients#0: status 422, UI got 201
- GET /api/v1/patients/{}#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /api/v1/patients#0:body$.id)
- GET /api/v1/patients/{}#0: status 404, UI got 200
- GET /api/v1/patients/pat_WPQCYRcvnG#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WPQCYRcvnG#0: copied recorded UI values for unsettled fields: path[0] (flagged), path[1] (flagged), path[2] (flagged), path[3] (flagged), header.x-client-version (flagged), header.x-request-id (flagged), cookie.hc_sid (flagged)
- GET /api/v1/patients/pat_WPQCYRcvnG#0: status 401, UI got 200
- GET /api/v1/patients/pat_WWPzmoXbNn#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WPQCYRcvnG/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WPQCYRcvnG/appointments#0: copied recorded UI values for unsettled fields: path[0] (flagged), path[1] (flagged), path[2] (flagged), path[3] (flagged), path[4] (flagged), query.scope (flagged), header.x-client-version (flagged), header.x-request-id (flagged), cookie.hc_sid (flagged)
- GET /api/v1/patients/pat_WPQCYRcvnG/appointments#0: status 401, UI got 200
- GET /api/v1/patients/pat_WWPzmoXbNn/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}/appointments#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /api/v1/patients/{}#0:body$.id)
- GET /api/v1/patients/{}/appointments#0: status 404, UI got 200
- GET /api/v1/patients/pat_WPQCYRcvnG#1: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WPQCYRcvnG#1: copied recorded UI values for unsettled fields: path[0] (flagged), path[1] (flagged), path[2] (flagged), path[3] (flagged), header.x-client-version (flagged), header.x-request-id (flagged), cookie.hc_sid (flagged)
- GET /api/v1/patients/pat_WPQCYRcvnG#1: status 401, UI got 200
- GET /api/v1/patients/pat_WWPzmoXbNn#1: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}#1: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}#1: status 404, UI got 200
- GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged)
- POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.patientId (source not available: resp:POST /api/v1/patients#0:body$.id), body$.reminderChannel (flagged)
- POST /api/v1/appointments#0: status 422, UI got 201
- GET /api/v1/appointments/{}#0: poll did not reach !(resp:GET /api/v1/appointments/{}#0:body$.status in ["pending_eligibility"]) after 12 attempts
- GET /api/v1/appointments/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /api/v1/appointments#0:body$.id)
- GET /api/v1/appointments/{}#0: status 404, UI got 200

## new patient registration and booking > register and book — {row} / r11-medicare-newpt-internal: FAIL

- POST /api/v1/patients#0: copied recorded UI values for unsettled fields: body$.sex (flagged), body$.coverage.type (flagged)
- POST /api/v1/patients#0: status 422, UI got 201
- GET /api/v1/patients/{}#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /api/v1/patients#0:body$.id)
- GET /api/v1/patients/{}#0: status 404, UI got 200
- GET /api/v1/patients/pat_WPQCYRcvnG#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn#0: copied recorded UI values for unsettled fields: path[0] (flagged), path[1] (flagged), path[2] (flagged), path[3] (flagged), header.x-client-version (flagged), header.x-request-id (flagged), cookie.hc_sid (flagged)
- GET /api/v1/patients/pat_WWPzmoXbNn#0: status 401, UI got 200
- GET /api/v1/patients/pat_WPQCYRcvnG/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn/appointments#0: copied recorded UI values for unsettled fields: path[0] (flagged), path[1] (flagged), path[2] (flagged), path[3] (flagged), path[4] (flagged), query.scope (flagged), header.x-client-version (flagged), header.x-request-id (flagged), cookie.hc_sid (flagged)
- GET /api/v1/patients/pat_WWPzmoXbNn/appointments#0: status 401, UI got 200
- GET /api/v1/patients/{}/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}/appointments#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /api/v1/patients/{}#0:body$.id)
- GET /api/v1/patients/{}/appointments#0: status 404, UI got 200
- GET /api/v1/patients/pat_WPQCYRcvnG#1: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn#1: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn#1: copied recorded UI values for unsettled fields: path[0] (flagged), path[1] (flagged), path[2] (flagged), path[3] (flagged), header.x-client-version (flagged), header.x-request-id (flagged), cookie.hc_sid (flagged)
- GET /api/v1/patients/pat_WWPzmoXbNn#1: status 401, UI got 200
- GET /api/v1/patients/{}#1: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}#1: status 404, UI got 200
- GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged)
- POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.patientId (source not available: resp:POST /api/v1/patients#0:body$.id), body$.reminderChannel (flagged)
- POST /api/v1/appointments#0: status 422, UI got 201
- GET /api/v1/appointments/{}#0: poll did not reach !(resp:GET /api/v1/appointments/{}#0:body$.status in ["pending_eligibility"]) after 12 attempts
- GET /api/v1/appointments/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /api/v1/appointments#0:body$.id)
- GET /api/v1/appointments/{}#0: status 404, UI got 200

## new patient registration and booking > register and book — {row} / r12-selfpay-specialist-followup: INCOMPLETE

- POST /api/v1/patients#0: copied recorded UI values for unsettled fields: body$.sex (flagged), body$.coverage.type (flagged)
- GET /api/v1/patients/{}#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WPQCYRcvnG#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WPQCYRcvnG/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WPQCYRcvnG#1: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn#1: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}#1: unsettled branch — followed the UI run of this row
- GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged)
- POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.reminderChannel (flagged)

## new patient registration and booking > register and book — {row} / r13-aetna-lowercase-member-illness-cancel: FAIL

- POST /api/v1/patients#0: copied recorded UI values for unsettled fields: body$.sex (flagged), body$.coverage.type (flagged)
- POST /api/v1/patients#0: status 422, UI got 201
- GET /api/v1/patients/{}#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /api/v1/patients#0:body$.id)
- GET /api/v1/patients/{}#0: status 404, UI got 200
- GET /api/v1/patients/pat_WPQCYRcvnG#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WPQCYRcvnG/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}/appointments#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /api/v1/patients/{}#0:body$.id)
- GET /api/v1/patients/{}/appointments#0: status 404, UI got 200
- GET /api/v1/patients/pat_WPQCYRcvnG#1: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn#1: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}#1: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}#1: status 404, UI got 200
- GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged)
- POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.patientId (source not available: resp:POST /api/v1/patients#0:body$.id), body$.reminderChannel (flagged)
- POST /api/v1/appointments#0: status 422, UI got 201
- GET /api/v1/appointments/{}#0: poll did not reach !(resp:GET /api/v1/appointments/{}#0:body$.status in ["pending_eligibility"]) after 12 attempts
- GET /api/v1/appointments/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /api/v1/appointments#0:body$.id)
- GET /api/v1/appointments/{}#0: status 404, UI got 200

## new patient registration and booking > register and book — {row} / r14-bcx-mixedcase-email-reschedule: FAIL

- POST /api/v1/patients#0: copied recorded UI values for unsettled fields: body$.sex (flagged), body$.coverage.type (flagged)
- POST /api/v1/patients#0: status 422, UI got 201
- GET /api/v1/patients/{}#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /api/v1/patients#0:body$.id)
- GET /api/v1/patients/{}#0: status 404, UI got 200
- GET /api/v1/patients/pat_WPQCYRcvnG#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WPQCYRcvnG/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}/appointments#0: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}/appointments#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:GET /api/v1/patients/{}#0:body$.id)
- GET /api/v1/patients/{}/appointments#0: status 404, UI got 200
- GET /api/v1/patients/pat_WPQCYRcvnG#1: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/pat_WWPzmoXbNn#1: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}#1: unsettled branch — followed the UI run of this row
- GET /api/v1/patients/{}#1: status 404, UI got 200
- GET /api/v1/slots#0: copied recorded UI values for unsettled fields: query.date (flagged)
- POST /api/v1/appointments#0: copied recorded UI values for unsettled fields: body$.patientId (source not available: resp:POST /api/v1/patients#0:body$.id), body$.reminderChannel (flagged)
- POST /api/v1/appointments#0: status 422, UI got 201
- GET /api/v1/appointments/{}#0: poll did not reach !(resp:GET /api/v1/appointments/{}#0:body$.status in ["pending_eligibility"]) after 12 attempts
- GET /api/v1/appointments/{}#0: copied recorded UI values for unsettled fields: path[3] (source not available: resp:POST /api/v1/appointments#0:body$.id)
- GET /api/v1/appointments/{}#0: status 404, UI got 200

