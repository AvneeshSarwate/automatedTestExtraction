# Gate report: `learned.explain.input-category-map` (explainer)

> A short code-like field is a dictionary image of one categorical grid input (many-to-one allowed): learned map, every key backed by >= 2 grid rows, at least 2 distinct outputs and fewer outputs than keys (the map coarsens), value not itself a grid input; unseen keys give no value. Uses the `label` dictionary fn.

**Verdict: PASS**

Fixtures: 37/37 pass ✓


## Summary per corpus case

| Case | GAIN | RESOLVED | EXCLUDED | CONFLICT | SHADOW |
|---|---|---|---|---|---|
| dev-a | 0 | 0 | 0 | 0 | 0 |
| dev-b | 0 | 0 | 0 | 0 | 0 |
| ho-b-20261124 | 1 | 0 | 0 | 0 | 0 |
| pub-toolshop | 0 | 0 | 0 | 0 | 0 |

## GAIN — newly settled (1)

- [ho-b-20261124] `quote and book shipment {row}|GET /bff/v2/locations#0|query.kind`: flagged → **settled: label(input.mode; {"map":"{\"AIR\":\"air\",\"FCL\":\"sea\",\"LCL\":\"sea\"}"})**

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
