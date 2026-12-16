# Gate report: `learned.explain.label-code-map` (explainer)

> A field is a client-side enum translation of a categorical grid input or earlier response value (display label ↔ API code, e.g. "Self-pay" → "self_pay", "insurance_review" → "Insurance review"); the table is learned from the runs, entries must be lexically related, unseen keys stay unknown.

**Verdict: FAIL**

- ❌ 1 CONFLICT(s): previously settled items would change or unsettle — review, then fix the heuristic or re-run with --approve <ids|all>
- ❌ leave-one-row-out mispredictions increase on: dev-a (1→3), dev-b (0→8), ho-a-20261124 (2→7)

Fixtures: 26/26 pass ✓


## Summary per corpus case

| Case | GAIN | RESOLVED | EXCLUDED | CONFLICT | SHADOW |
|---|---|---|---|---|---|
| dev-a | 2 | 0 | 0 | 0 | 2 |
| dev-b | 4 | 0 | 0 | 0 | 0 |
| ho-a-20261124 | 6 | 0 | 0 | 1 | 0 |
| pub-toolshop | 0 | 0 | 0 | 0 | 0 |

## GAIN — newly settled (12)

- [dev-a] `certificate of insurance > issue COI {row}|<outcome>|certificateStatus`: flagged → **settled: mapValue(resp:GET /api/policies/{}/certificates#1:body$.items[0].status; {"map":"{\"ISSUED\":\"Issued\",\"PENDING_REVIEW\":\"Pending underwriter review\"}"})**
- [dev-a] `quote and bind > new business {row}|<outcome>|quoteStatus`: flagged → **settled: mapValue(resp:GET /api/quotes/{}#0:body$.status; {"map":"{\"QUOTED\":\"Quoted\",\"REFERRED\":\"Referred to underwriting\",\"DECLINED\":\"Declined\"}"})**
- [dev-b] `dual authorisation > {row} {scenario}|GET /api/sortcodes/{}#0|path[2]`: flagged → **settled: mapValue(input.sortCode; {"map":"{\"200000\":\"200000\",\"309089\":\"309089\",\"401162\":\"401162\",\"60-83-71\":\"608371\",\"30-90-89\":\"309089\"}"})**
- [dev-b] `dual authorisation > {row} {scenario}|POST /payees/new#0|form.sortCode`: flagged → **settled: mapValue(input.sortCode; {"map":"{\"200000\":\"20-00-00\",\"309089\":\"30-90-89\",\"401162\":\"40-11-62\",\"60-83-71\":\"60-83-71\",\"30-90-89\":\"30-90-89\"}"})**
- [dev-b] `make a payment > {row} {scenario}|GET /api/sortcodes/{}#0|path[2]`: flagged → **settled: mapValue(input.sortCode; {"map":"{\"200000\":\"200000\",\"309089\":\"309089\",\"401162\":\"401162\",\"30-90-89\":\"309089\",\"60-83-71\":\"608371\"}"})**
- [dev-b] `make a payment > {row} {scenario}|POST /payees/new#0|form.sortCode`: flagged → **settled: mapValue(input.sortCode; {"map":"{\"200000\":\"20-00-00\",\"309089\":\"30-90-89\",\"401162\":\"40-11-62\",\"30-90-89\":\"30-90-89\",\"60-83-71\":\"60-83-71\"}"})**
- [ho-a-20261124] `existing patient: book then reschedule or cancel > {changeAction} — {row}|PATCH /api/v1/appointments/{}#0|body$.changeReason`: flagged → **settled: mapValue(input.changeReason; {"map":"{\"Practitioner unavailable\":\"practitioner_unavailable\",\"Scheduling error\":\"scheduling_error\",\"Patient request\":\"patient_request\"}"})**
- [ho-a-20261124] `existing patient: book then reschedule or cancel > {changeAction} — {row}|POST /api/v1/appointments#0|body$.reminderChannel`: flagged → **settled: mapValue(input.reminderChannel; {"map":"{\"Email\":\"email\",\"Text message (SMS)\":\"sms\"}"})**
- [ho-a-20261124] `existing patient: book then reschedule or cancel > {changeAction} — {row}|POST /api/v1/appointments/{}/{}#0|body$.reasonCode`: flagged → **settled: mapValue(input.changeReason; {"map":"{\"Clinic initiated\":\"clinic_initiated\",\"No longer needed\":\"no_longer_needed\",\"Patient request\":\"patient_request\",\"Patient illness\":\"illness\"}"})**
- [ho-a-20261124] `new patient registration and booking > register and book — {row}|POST /api/v1/appointments#0|body$.reminderChannel`: flagged → **settled: mapValue(input.reminderChannel; {"map":"{\"Text message (SMS)\":\"sms\",\"Email\":\"email\"}"})**
- [ho-a-20261124] `new patient registration and booking > register and book — {row}|POST /api/v1/patients#0|body$.coverage.type`: flagged → **settled: mapValue(input.coverage; {"map":"{\"Self-pay\":\"self_pay\",\"Insurance\":\"insurance\"}"})**
- [ho-a-20261124] `new patient registration and booking > register and book — {row}|POST /api/v1/patients#0|body$.sex`: flagged → **settled: mapValue(input.sex; {"map":"{\"Male\":\"male\",\"Female\":\"female\",\"Prefer not to say\":\"unknown\",\"Other\":\"other\"}"})**

## RESOLVED — residue removed because the step is no longer replayed (0)


## EXCLUDED — steps that will no longer be replayed (0 steps, 0 items)


## CONFLICT — previously settled items that change (1)

- [ho-a-20261124] `new patient registration and booking > register and book — {row}|<outcome>|appointmentStatus`: settled: input.expectedStatus → **settled: mapValue(resp:GET /api/v1/appointments/{}#0:body$.status; {"map":"{\"confirmed\":\"Confirmed\",\"insurance_review\":\"Insurance review\"}"})**

## SHADOW — overlaps that precedence currently resolves (2)

_If this heuristic were placed first, these would change. Not a failure; shows where heuristics compete._

- [dev-a] `certificate of insurance > issue COI {row}|GET /api/policies#0|query.q`: keeps settled: input.policyNumber; candidate alone says settled: mapValue(input.state; {"map":"{\"GA\":\"GL-TX-100101\",\"NY\":\"GL-NY-100301\",\"FL\":\"BOP-FL-100102\",\"TX\":\"GL-TX-100101\",\"NJ\":\"BOP-IL-100302\",\"PA\":\"GL-NY-100301\",\"AZ\":\"BOP-AZ-100202\",\"IL\":\"BOP-IL-100302\",\"CA\":\"GL-CA-100201\",\"NV\":\"GL-CA-100201\"}"})
- [dev-a] `quote and bind > new business {row}|POST /api/submissions#0|body$.priorClaims`: keeps settled: input.priorClaims; candidate alone says settled: mapValue(input.holderZip; {"map":"{\"10001\":\"1\",\"10007\":\"0\",\"33131\":\"1\",\"60601\":\"3\",\"60654\":\"0\",\"60657\":\"2\",\"77002\":\"0\",\"78701\":\"0\",\"85004\":\"0\",\"94102\":\"1\",\"94105\":\"0\"}"})

## Leave-one-row-out mispredictions per case

| Case | Before | After |
|---|---|---|
| dev-a | 1 | 3 |
| dev-b | 0 | 8 |
| ho-a-20261124 | 2 | 7 |
| pub-toolshop | 0 | 0 |
