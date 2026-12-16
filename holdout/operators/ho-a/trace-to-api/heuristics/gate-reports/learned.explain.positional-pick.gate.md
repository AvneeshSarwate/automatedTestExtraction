# Gate report: `learned.explain.positional-pick` (explainer)

> A field equals an attribute of the array element at the position given by a numeric grid input (N-th tile / result, 0- or 1-based) in an earlier JSON response; looked up by that position at replay.

**Verdict: FAIL**

- ❌ leave-one-row-out mispredictions increase on: pub-toolshop (0→2)

Fixtures: 24/24 pass ✓


## Summary per corpus case

| Case | GAIN | RESOLVED | EXCLUDED | CONFLICT | SHADOW |
|---|---|---|---|---|---|
| dev-a | 0 | 0 | 0 | 0 | 0 |
| dev-b | 0 | 0 | 0 | 0 | 0 |
| ho-a-20261124 | 3 | 0 | 0 | 0 | 0 |
| pub-toolshop | 0 | 0 | 0 | 0 | 2 |

## GAIN — newly settled (3)

- [ho-a-20261124] `existing patient: book then reschedule or cancel > {changeAction} — {row}|GET /api/v1/slots#0|query.date`: flagged → **settled: pickAt(resp:GET /api/v1/availability#0:json, input.dayIndex; {"arr":"$.days","field":"$.date","base":1})**
- [ho-a-20261124] `existing patient: book then reschedule or cancel > {changeAction} — {row}|GET /api/v1/slots#1|query.date`: flagged → **settled: pickAt(resp:GET /api/v1/availability#1:json, input.newDayIndex; {"arr":"$.days","field":"$.date","base":1})**
- [ho-a-20261124] `new patient registration and booking > register and book — {row}|GET /api/v1/slots#0|query.date`: flagged → **settled: pickAt(resp:GET /api/v1/availability#0:json, input.dayIndex; {"arr":"$.days","field":"$.date","base":1})**

## RESOLVED — residue removed because the step is no longer replayed (0)


## EXCLUDED — steps that will no longer be replayed (0 steps, 0 items)


## CONFLICT — previously settled items that change (0)

_none_

## SHADOW — overlaps that precedence currently resolves (2)

_If this heuristic were placed first, these would change. Not a failure; shows where heuristics compete._

- [pub-toolshop] `checkout: {row}|GET https://api.practicesoftwaretesting.com/products/{}/related#0|path[1]`: keeps settled: resp:GET https://api.practicesoftwaretesting.com/products/{}#0:body$.id; candidate alone says settled: pickAt(resp:GET https://api.practicesoftwaretesting.com/products/{}#0:json, input.quantity; {"arr":"$.specs","field":"$.product_id","base":1})
- [pub-toolshop] `checkout: {row}|POST https://api.practicesoftwaretesting.com/carts/{}#0|body$.product_id`: keeps settled: req:GET https://api.practicesoftwaretesting.com/products/{}/related#0:path[1]; candidate alone says settled: pickAt(resp:GET https://api.practicesoftwaretesting.com/products/{}#0:json, input.quantity; {"arr":"$.specs","field":"$.product_id","base":1})

## Leave-one-row-out mispredictions per case

| Case | Before | After |
|---|---|---|
| dev-a | 1 | 1 |
| dev-b | 0 | 0 |
| ho-a-20261124 | 2 | 2 |
| pub-toolshop | 0 | 2 |
