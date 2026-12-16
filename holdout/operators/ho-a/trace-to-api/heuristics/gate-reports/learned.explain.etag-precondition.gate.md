# Gate report: `learned.explain.etag-precondition` (explainer)

> A conditional-request header (If-Match / If-None-Match / If-(Un)Modified-Since) equals the validator (ETag / Last-Modified header) of an earlier response — proposed ahead of the generic correlator so a coincidental "id + constant version suffix" never wins.

**Verdict: FAIL**

- ❌ candidate settles or resolves nothing on the corpus (no GAIN/RESOLVED) — did you add the motivating runs to the corpus?

Fixtures: 21/21 pass ✓


## Summary per corpus case

| Case | GAIN | RESOLVED | EXCLUDED | CONFLICT | SHADOW |
|---|---|---|---|---|---|
| dev-a | 0 | 0 | 0 | 0 | 0 |
| dev-b | 0 | 0 | 0 | 0 | 0 |
| ho-a-20261124 | 0 | 0 | 0 | 0 | 0 |
| pub-toolshop | 0 | 0 | 0 | 0 | 0 |

## GAIN — newly settled (0)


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
| ho-a-20261124 | 2 | 0 |
| pub-toolshop | 0 | 0 |
