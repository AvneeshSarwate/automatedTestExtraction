# Gate report: `learned.explain.choice-button` (explainer)

> A form field equals the value of the submit <button name=field> whose visible label mentions a grid input as a whole token; the button is looked up by that label at replay time (only when the page offers >= 2 such buttons, i.e. a real choice).

**Verdict: PASS**

Fixtures: 33/33 pass ✓


## Summary per corpus case

| Case | GAIN | RESOLVED | EXCLUDED | CONFLICT | SHADOW |
|---|---|---|---|---|---|
| dev-a | 0 | 0 | 0 | 0 | 0 |
| dev-b | 0 | 0 | 0 | 0 | 0 |
| ho-b-20261124 | 2 | 0 | 0 | 0 | 0 |
| pub-toolshop | 0 | 0 | 0 | 0 | 0 |

## GAIN — newly settled (2)

- [ho-b-20261124] `quote and book shipment {row}|POST /session/account#0|form.accountId`: flagged → **settled: pickButton(resp:GET /select-account#0:raw, input.accountCode; {"name":"accountId"})**
- [ho-b-20261124] `track shipment and upload document {row}|POST /session/account#0|form.accountId`: flagged → **settled: pickButton(resp:GET /select-account#0:raw, input.accountCode; {"name":"accountId"})**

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
