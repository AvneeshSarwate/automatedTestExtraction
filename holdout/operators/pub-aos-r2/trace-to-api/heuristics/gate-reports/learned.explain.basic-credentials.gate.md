# Gate report: `learned.explain.basic-credentials` (explainer)

> HTTP Basic credentials computed in the browser: the field is [scheme +] base64("<user>:<secret>") where the user part comes from a grid input or an earlier response/request and the secret part is a grid input (verified in memory via --grid).

**Verdict: FAIL**

- ❌ candidate settles or resolves nothing on the corpus (no GAIN/RESOLVED, no misprediction removed) — did you add the motivating runs to the corpus?

Fixtures: 40/40 pass ✓


## Summary per corpus case

| Case | GAIN | RESOLVED | EXCLUDED | CONFLICT | SHADOW |
|---|---|---|---|---|---|
| dev-a | 0 | 0 | 0 | 0 | 0 |
| dev-b | 0 | 0 | 0 | 0 | 0 |
| pub-aos-20261125 | 0 | 0 | 0 | 0 | 0 |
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
| dev-a | 0 | 0 |
| dev-b | 0 | 0 |
| pub-aos-20261125 | 0 | 0 |
| pub-toolshop | 0 | 0 |
