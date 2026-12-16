# Gate report: `learned.poll.leaves-transient` (poll)

> Poll stops when a low-cardinality response field (status-like) no longer has one of the transient values seen on non-final attempts; transient and final values must be disjoint, and >= 1 run must actually have waited.

**Verdict: PASS**

Fixtures: 28/28 pass ✓


## Summary per corpus case

| Case | GAIN | RESOLVED | EXCLUDED | CONFLICT | SHADOW |
|---|---|---|---|---|---|
| dev-a | 0 | 0 | 0 | 0 | 2 |
| dev-b | 2 | 0 | 0 | 0 | 0 |
| ho-a-20261124 | 2 | 0 | 0 | 0 | 3 |
| pub-toolshop | 0 | 0 | 0 | 0 | 0 |

## GAIN — newly settled (4)

- [dev-b] `dual authorisation > {row} {scenario}|GET /api/payments/{}/status#0|<poll>`: flagged → **settled: !(resp:GET /api/payments/{}/status#0:body$.status in ["PROCESSING"])**
- [dev-b] `make a payment > {row} {scenario}|GET /api/payments/{}/status#0|<poll>`: flagged → **settled: !(resp:GET /api/payments/{}/status#0:body$.status in ["PROCESSING"])**
- [ho-a-20261124] `existing patient: book then reschedule or cancel > {changeAction} — {row}|GET /api/v1/appointments/{}#0|<poll>`: flagged → **settled: !(resp:GET /api/v1/appointments/{}#0:body$.status in ["pending_eligibility"])**
- [ho-a-20261124] `new patient registration and booking > register and book — {row}|GET /api/v1/appointments/{}#0|<poll>`: flagged → **settled: !(resp:GET /api/v1/appointments/{}#0:body$.status in ["pending_eligibility"])**

## RESOLVED — residue removed because the step is no longer replayed (0)


## EXCLUDED — steps that will no longer be replayed (0 steps, 0 items)


## CONFLICT — previously settled items that change (0)

_none_

## SHADOW — overlaps that precedence currently resolves (5)

_If this heuristic were placed first, these would change. Not a failure; shows where heuristics compete._

- [dev-a] `quote and bind > new business {row}|GET /api/policies/{}/documents#0|<poll>`: keeps settled: resp:GET /api/policies/{}/documents#0:body$.status == "READY"; candidate alone says settled: !(resp:GET /api/policies/{}/documents#0:body$.status in ["GENERATING"])
- [dev-a] `quote and bind > new business {row}|GET /api/rating-jobs/{}#0|<poll>`: keeps settled: resp:GET /api/rating-jobs/{}#0:body$.status == "COMPLETE"; candidate alone says settled: !(resp:GET /api/rating-jobs/{}#0:body$.status in ["RUNNING"])
- [ho-a-20261124] `existing patient: book then reschedule or cancel > {changeAction} — {row}|GET /api/v1/appointments/apt_NPxrvsMEnEXL#0|<poll>`: keeps settled: resp:GET /api/v1/appointments/apt_NPxrvsMEnEXL#0:header.etag == "W/\"apt_NPxrvsMEnEXL.2\""; candidate alone says settled: !(resp:GET /api/v1/appointments/apt_NPxrvsMEnEXL#0:body$.status in ["pending_eligibility"])
- [ho-a-20261124] `existing patient: book then reschedule or cancel > {changeAction} — {row}|GET /api/v1/appointments/apt_VSmGPHJRxqiN#0|<poll>`: keeps settled: resp:GET /api/v1/appointments/apt_VSmGPHJRxqiN#0:header.etag == "W/\"apt_VSmGPHJRxqiN.2\""; candidate alone says settled: !(resp:GET /api/v1/appointments/apt_VSmGPHJRxqiN#0:body$.status in ["pending_eligibility"])
- [ho-a-20261124] `existing patient: book then reschedule or cancel > {changeAction} — {row}|GET /api/v1/appointments/apt_yPPPOgCcTMrG#0|<poll>`: keeps settled: resp:GET /api/v1/appointments/apt_yPPPOgCcTMrG#0:header.etag == "W/\"apt_yPPPOgCcTMrG.2\""; candidate alone says settled: !(resp:GET /api/v1/appointments/apt_yPPPOgCcTMrG#0:body$.status in ["pending_eligibility"])

## Leave-one-row-out mispredictions per case

| Case | Before | After |
|---|---|---|
| dev-a | 1 | 1 |
| dev-b | 0 | 0 |
| ho-a-20261124 | 2 | 2 |
| pub-toolshop | 0 | 0 |
