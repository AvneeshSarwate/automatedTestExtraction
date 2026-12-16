# Gate report: `learned.explain.keyed-lookup-transformed` (explainer)

> A field equals an attribute of the JSON array record whose key equals a grid input after one registered transform (e.g. a typed MM/DD/YYYY date matched against a stored YYYY-MM-DD) — the record is looked up by the transformed key at replay.

**Verdict: PASS**

Fixtures: 28/28 pass ✓


## Summary per corpus case

| Case | GAIN | RESOLVED | EXCLUDED | CONFLICT | SHADOW |
|---|---|---|---|---|---|
| dev-a | 0 | 0 | 0 | 0 | 0 |
| dev-b | 0 | 0 | 0 | 0 | 0 |
| ho-a-20261124 | 1 | 0 | 0 | 0 | 3 |
| pub-toolshop | 0 | 0 | 0 | 0 | 0 |

## GAIN — newly settled (1)

- [ho-a-20261124] `existing patient: book then reschedule or cancel > {changeAction} — {row}|GET /api/v1/patients/{}#0|path[3]`: flagged → **settled: pickJson(resp:GET /api/v1/patients#0:json, mdyToIso(input.searchDob); {"arr":"$.items","key":"$.dateOfBirth","field":"$.id"})**

## RESOLVED — residue removed because the step is no longer replayed (0)


## EXCLUDED — steps that will no longer be replayed (0 steps, 0 items)


## CONFLICT — previously settled items that change (0)

_none_

## SHADOW — overlaps that precedence currently resolves (3)

_If this heuristic were placed first, these would change. Not a failure; shows where heuristics compete._

- [ho-a-20261124] `existing patient: book then reschedule or cancel > {changeAction} — {row}|GET /api/v1/patients/{}#1|path[3]`: keeps settled: req:GET /api/v1/patients/{}/appointments#0:path[3]; candidate alone says settled: pickJson(resp:GET /api/v1/patients#0:json, mdyToIso(input.searchDob); {"arr":"$.items","key":"$.dateOfBirth","field":"$.id"})
- [ho-a-20261124] `existing patient: book then reschedule or cancel > {changeAction} — {row}|GET /api/v1/patients/{}/appointments#0|path[3]`: keeps settled: resp:GET /api/v1/patients/{}#0:body$.id; candidate alone says settled: pickJson(resp:GET /api/v1/patients#0:json, mdyToIso(input.searchDob); {"arr":"$.items","key":"$.dateOfBirth","field":"$.id"})
- [ho-a-20261124] `existing patient: book then reschedule or cancel > {changeAction} — {row}|POST /api/v1/appointments#0|body$.patientId`: keeps settled: resp:GET /api/v1/patients/{}#1:body$.id; candidate alone says settled: pickJson(resp:GET /api/v1/patients#0:json, mdyToIso(input.searchDob); {"arr":"$.items","key":"$.dateOfBirth","field":"$.id"})

## Leave-one-row-out mispredictions per case

| Case | Before | After |
|---|---|---|
| dev-a | 1 | 1 |
| dev-b | 0 | 0 |
| ho-a-20261124 | 2 | 2 |
| pub-toolshop | 0 | 0 |
