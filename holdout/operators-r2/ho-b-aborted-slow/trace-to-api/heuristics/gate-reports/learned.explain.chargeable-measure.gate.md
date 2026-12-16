# Gate report: `learned.explain.chargeable-measure` (explainer)

> A numeric field equals max(actual × ka, volume × kb) rounded up to a step, for two numeric grid inputs and a standard actual:volume ratio (kg:m³ 167, 166.7, 200, 250, 333; t:m³ 1) — e.g. chargeable weight or revenue tons. Both sides of the max must win in some run.

**Verdict: PASS**

Fixtures: 39/39 pass ✓


## Summary per corpus case

| Case | GAIN | RESOLVED | EXCLUDED | CONFLICT | SHADOW |
|---|---|---|---|---|---|
| dev-a | 0 | 0 | 0 | 0 | 0 |
| dev-b | 0 | 0 | 0 | 0 | 0 |
| ho-b-20261124 | 2 | 0 | 0 | 0 | 0 |
| pub-toolshop | 0 | 0 | 0 | 0 | 0 |

## GAIN — newly settled (2)

- [ho-b-20261124] `quote and book shipment {row}|POST /bff/v2/quote-requests#0|body$.cargo.chargeableWeightKg`: flagged → **settled: chargeable(input.weightKg, input.volumeCbm; {"ka":1,"kb":167,"step":0.5})**
- [ho-b-20261124] `quote and book shipment {row}|POST /bff/v2/quote-requests#0|body$.cargo.revenueTons`: flagged → **settled: chargeable(input.weightKg, input.volumeCbm; {"ka":0.001,"kb":1,"step":0})**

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
