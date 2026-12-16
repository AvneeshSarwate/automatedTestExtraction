# Gate report: `learned.explain.category-map` (explainer)

> A field is a many-to-one lookup of a categorical grid input (table learned from the runs; every key seen in >= 3 rows; never for values equal to a secret input; >= 2 distinct outputs; not the identity). Unseen keys produce no value. Not used for outcomes, secrets or empty inputs.

**Verdict: PASS**

Fixtures: 27/27 pass ✓


## Summary per corpus case

| Case | GAIN | RESOLVED | EXCLUDED | CONFLICT | SHADOW |
|---|---|---|---|---|---|
| dev-a | 0 | 0 | 0 | 0 | 2 |
| dev-b | 0 | 0 | 0 | 0 | 0 |
| ho-b-20261124 | 1 | 0 | 0 | 0 | 0 |
| pub-toolshop | 0 | 0 | 0 | 0 | 0 |

## GAIN — newly settled (1)

- [ho-b-20261124] `quote and book shipment {row}|GET /bff/v2/locations#0|query.kind`: flagged → **settled: mapInput(input.mode; {"map":"{\"AIR\":\"air\",\"FCL\":\"sea\",\"LCL\":\"sea\"}"})**

## RESOLVED — residue removed because the step is no longer replayed (0)


## EXCLUDED — steps that will no longer be replayed (0 steps, 0 items)


## CONFLICT — previously settled items that change (0)

_none_

## SHADOW — overlaps that precedence currently resolves (2)

_If this heuristic were placed first, these would change. Not a failure; shows where heuristics compete._

- [dev-a] `certificate of insurance > issue COI {row}|POST /api/auth/login#0|body$.username`: keeps settled: input.username; candidate alone says settled: mapInput(input.agency; {"map":"{\"A100\":\"jmorgan\",\"A220\":\"jmorgan\",\"A310\":\"pkhan\"}"})
- [dev-a] `quote and bind > new business {row}|POST /api/auth/login#0|body$.username`: keeps settled: input.username; candidate alone says settled: mapInput(input.agency; {"map":"{\"A100\":\"jmorgan\",\"A220\":\"jmorgan\",\"A310\":\"pkhan\"}"})

## Leave-one-row-out mispredictions per case

| Case | Before | After |
|---|---|---|
| dev-a | 1 | 1 |
| dev-b | 0 | 0 |
| ho-b-20261124 | 0 | 0 |
| pub-toolshop | 0 | 0 |
