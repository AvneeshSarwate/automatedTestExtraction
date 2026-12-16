# Gate report: `learned.lib.phone-e164` (library)

> Registers e164Nanp: a phone number typed with any punctuation normalized to E.164 ("+<country><number>"), defaulting to country code 1 for 10-digit numbers.

**Verdict: PASS**

Fixtures: 20/20 pass ✓


## Summary per corpus case

| Case | GAIN | RESOLVED | EXCLUDED | CONFLICT | SHADOW |
|---|---|---|---|---|---|
| dev-a | 0 | 0 | 0 | 0 | 0 |
| dev-b | 0 | 0 | 0 | 0 | 0 |
| ho-a-20261124 | 1 | 0 | 0 | 0 | 0 |
| pub-toolshop | 0 | 0 | 0 | 0 | 0 |

## GAIN — newly settled (1)

- [ho-a-20261124] `new patient registration and booking > register and book — {row}|POST /api/v1/patients#0|body$.phone`: flagged → **settled: e164Nanp(input.phone)**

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
| ho-a-20261124 | 2 | 2 |
| pub-toolshop | 0 | 0 |
