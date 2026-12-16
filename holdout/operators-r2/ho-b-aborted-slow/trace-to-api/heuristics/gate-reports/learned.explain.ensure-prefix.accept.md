# Gate report: `learned.explain.ensure-prefix` (explainer)

> A field equals a grid input with a constant prefix added only when the input does not already start with it (e.g. "1263" → "UN1263", "UN3481" → "UN3481"). Proposed only when the runs contain both a prefixed and an unprefixed input.

**Verdict: PASS**

Fixtures: 36/36 pass ✓


## Summary per corpus case

| Case | GAIN | RESOLVED | EXCLUDED | CONFLICT | SHADOW |
|---|---|---|---|---|---|
| dev-a | 0 | 0 | 0 | 0 | 0 |
| dev-b | 0 | 0 | 0 | 0 | 0 |
| ho-b-20261124 | 1 | 0 | 0 | 0 | 0 |
| pub-toolshop | 0 | 0 | 0 | 0 | 0 |

## GAIN — newly settled (1)

- [ho-b-20261124] `quote and book shipment {row}|POST /bff/v2/quote-requests#0|body$.dangerousGoods.unNumber`: flagged → **settled: ensurePrefix(input.unNumber; {"prefix":"UN"})**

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
