# Gate report: `learned.poll.leaves-pending` (poll)

> Poll stops when a response field no longer has the one value it had on every non-final attempt of every run (the pending value), and the final values differ across runs (otherwise core.poll.until applies).

**Verdict: PASS**

Fixtures: 36/36 pass ✓


## Summary per corpus case

| Case | GAIN | RESOLVED | EXCLUDED | CONFLICT | SHADOW |
|---|---|---|---|---|---|
| dev-a | 0 | 0 | 0 | 0 | 0 |
| dev-b | 2 | 0 | 0 | 0 | 0 |
| ho-b-20261124 | 1 | 0 | 0 | 0 | 0 |
| pub-toolshop | 0 | 0 | 0 | 0 | 0 |

## GAIN — newly settled (3)

- [dev-b] `dual authorisation > {row} {scenario}|GET /api/payments/{}/status#0|<poll>`: flagged → **settled: !(resp:GET /api/payments/{}/status#0:body$.status == "PROCESSING")**
- [dev-b] `make a payment > {row} {scenario}|GET /api/payments/{}/status#0|<poll>`: flagged → **settled: !(resp:GET /api/payments/{}/status#0:body$.status == "PROCESSING")**
- [ho-b-20261124] `track shipment and upload document {row}|GET /bff/v2/documents/{}#0|<poll>`: flagged → **settled: !(resp:GET /bff/v2/documents/{}#0:body$.status == "SCANNING")**

## RESOLVED — residue removed because the step is no longer replayed (0)


## EXCLUDED — steps that will no longer be replayed (0 steps, 0 items)


## CONFLICT — previously settled items that change (0)

_none_

## SHADOW — overlaps that precedence currently resolves (0)

_If this heuristic were placed first, these would change. Not a failure; shows where heuristics compete._


## Leave-one-row-out mispredictions per case

| Case | Before | After |
|---|---|---|
| dev-a | 0 | 0 |
| dev-b | 0 | 0 |
| ho-b-20261124 | 0 | 0 |
| pub-toolshop | 0 | 0 |
