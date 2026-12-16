# Gate report: `learned.explain.first-available` (explainer)

> A field equals an attribute of the FIRST record (in response order) whose category attribute equals a grid input and whose boolean availability flag is true — "first enabled option in the chosen section"; recomputed from the live response at replay.

**Verdict: PASS**

Fixtures: 26/26 pass ✓


## Summary per corpus case

| Case | GAIN | RESOLVED | EXCLUDED | CONFLICT | SHADOW |
|---|---|---|---|---|---|
| dev-a | 0 | 0 | 0 | 0 | 0 |
| dev-b | 0 | 0 | 0 | 0 | 0 |
| ho-a-20261124 | 3 | 0 | 0 | 0 | 0 |
| pub-toolshop | 0 | 0 | 0 | 0 | 0 |

## GAIN — newly settled (3)

- [ho-a-20261124] `existing patient: book then reschedule or cancel > {changeAction} — {row}|PATCH /api/v1/appointments/{}#0|body$.slotId`: flagged → **settled: pickFirstAvailable(resp:GET /api/v1/slots#1:json, input.newTimeOfDay; {"arr":"$.slots","key":"$.period","flag":"$.available","field":"$.slotId"})**
- [ho-a-20261124] `existing patient: book then reschedule or cancel > {changeAction} — {row}|POST /api/v1/slot-holds#0|body$.slotId`: flagged → **settled: pickFirstAvailable(resp:GET /api/v1/slots#0:json, input.timeOfDay; {"arr":"$.slots","key":"$.period","flag":"$.available","field":"$.slotId"})**
- [ho-a-20261124] `new patient registration and booking > register and book — {row}|POST /api/v1/slot-holds#0|body$.slotId`: flagged → **settled: pickFirstAvailable(resp:GET /api/v1/slots#0:json, input.timeOfDay; {"arr":"$.slots","key":"$.period","flag":"$.available","field":"$.slotId"})**

## RESOLVED — residue removed because the step is no longer replayed (0)


## EXCLUDED — steps that will no longer be replayed (0 steps, 0 items)


## CONFLICT — previously settled items that change (0)

_none_

## SHADOW — overlaps that precedence currently resolves (0)

_If this heuristic were placed first, these would change. Not a failure; shows where heuristics compete._


## Leave-one-row-out mispredictions per case

| Case | Before | After |
|---|---|---|
| dev-a | 1 | 1 |
| dev-b | 0 | 0 |
| ho-a-20261124 | 2 | 2 |
| pub-toolshop | 0 | 0 |
