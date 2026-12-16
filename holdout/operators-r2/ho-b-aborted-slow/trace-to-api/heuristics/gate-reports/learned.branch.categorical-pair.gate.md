# Gate report: `learned.branch.categorical-pair` (branch)

> Branch / body variant = membership of the PAIR of two low-cardinality inputs (<= 4 values each; an optional input counts as filled/empty) in the combinations seen with the step. Only proposed when no single low-cardinality input explains it; each combination on the present side must occur in >= 2 rows; unseen combinations evaluate to unknown.

**Verdict: FAIL**

- ❌ 3 CONFLICT(s): previously settled items would change or unsettle — review, then fix the heuristic or re-run with --approve <ids|all>

Fixtures: 36/36 pass ✓


## Summary per corpus case

| Case | GAIN | RESOLVED | EXCLUDED | CONFLICT | SHADOW |
|---|---|---|---|---|---|
| dev-a | 0 | 0 | 0 | 0 | 0 |
| dev-b | 1 | 0 | 0 | 0 | 0 |
| ho-b-20261124 | 6 | 0 | 0 | 3 | 0 |
| pub-toolshop | 0 | 0 | 0 | 0 | 0 |

## GAIN — newly settled (7)

- [dev-b] `dual authorisation > {row} {scenario}|GET /api/payments/{}/status#0|<branch>`: flagged → **settled: pair(input.daysAhead, input.decision) == "0|approve"**
- [ho-b-20261124] `quote and book shipment {row}|POST /bff/v2/quote-requests#0|<shape 1>`: flagged → **settled: pair(input.hazmat, input.mode) == "no|FCL"**
- [ho-b-20261124] `quote and book shipment {row}|POST /bff/v2/quote-requests#0|<shape 3>`: flagged → **settled: pair(input.hazmat, input.mode) == "no|AIR"**
- [ho-b-20261124] `quote and book shipment {row}|POST /bff/v2/quote-requests#0|<shape 5>`: flagged → **settled: pair(input.hazmat, input.mode) == "no|LCL"**
- [ho-b-20261124] `quote and book shipment {row}|POST /bff/v2/quote-requests#0|<shape 6>`: flagged → **settled: pair(input.hazmat, input.mode) == "yes|FCL"**
- [ho-b-20261124] `quote and book shipment {row}|POST /portal/bookings#0|<shape 1>`: flagged → **settled: pair(input.insurance, filled(input.cardExpiry)) == "no|empty"**
- [ho-b-20261124] `quote and book shipment {row}|POST /portal/bookings#0|<shape 3>`: flagged → **settled: pair(input.insurance, filled(input.cardExpiry)) == "yes|filled"**

## RESOLVED — residue removed because the step is no longer replayed (0)


## EXCLUDED — steps that will no longer be replayed (0 steps, 0 items)


## CONFLICT — previously settled items that change (3)

- [ho-b-20261124] `quote and book shipment {row}|POST /bff/v2/quote-requests#0|<shape 4>`: settled: input.expectBooking == "ON_HOLD" → **settled: pair(input.hazmat, input.mode) == "yes|AIR"**
- [ho-b-20261124] `quote and book shipment {row}|POST /portal/bookings#0|<shape 2>`: settled: input.cargoValue in ["12,750.50","250,000","42,000"] → **settled: pair(input.insurance, filled(input.cardExpiry)) == "yes|empty"**
- [ho-b-20261124] `quote and book shipment {row}|POST /portal/bookings#0|<shape 4>`: settled: input.cardExpiry in ["01/29","03/30","08/28","10/29"] → **settled: pair(input.insurance, filled(input.cardExpiry)) == "no|filled"**

## SHADOW — overlaps that precedence currently resolves (0)

_If this heuristic were placed first, these would change. Not a failure; shows where heuristics compete._


## Leave-one-row-out mispredictions per case

| Case | Before | After |
|---|---|---|
| dev-a | 0 | 0 |
| dev-b | 0 | 0 |
| ho-b-20261124 | 0 | 0 |
| pub-toolshop | 0 | 0 |
