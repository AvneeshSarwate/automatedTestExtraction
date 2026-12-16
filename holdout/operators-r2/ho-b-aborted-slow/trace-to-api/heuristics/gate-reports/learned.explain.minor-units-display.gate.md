# Gate report: `learned.explain.minor-units-display` (explainer)

> A displayed money value ("$1,234.56") equals an integer minor-unit amount from a response divided by 100 and currency-formatted — taken from a field directly, or from the record the user chose in a JSON list (looked up by a key equal to a grid input, >= 2 records).

**Verdict: PASS**

Fixtures: 39/39 pass ✓


## Summary per corpus case

| Case | GAIN | RESOLVED | EXCLUDED | CONFLICT | SHADOW |
|---|---|---|---|---|---|
| dev-a | 0 | 0 | 0 | 0 | 0 |
| dev-b | 0 | 0 | 0 | 0 | 0 |
| ho-b-20261124 | 2 | 0 | 0 | 0 | 1 |
| pub-toolshop | 0 | 0 | 0 | 0 | 0 |

## GAIN — newly settled (2)

- [ho-b-20261124] `quote and book shipment {row}|<outcome>|insurancePremium`: flagged → **settled: "$" + numfmt(fromMinor(resp:GET /bff/v2/insurance/quote#0:body$.premiumMinor; {"dec":2}); {"dec":2,"group":"","point":"."})**
- [ho-b-20261124] `quote and book shipment {row}|<outcome>|offerTotal`: flagged → **settled: "$" + numfmt(fromMinor(pickJson(resp:GET /bff/v2/quote-requests/{}#0:json, input.service; {"arr":"$.offers","key":"$.service","field":"$.totalMinor"}); {"dec":2}); {"dec":2,"group":",","point":"."})**

## RESOLVED — residue removed because the step is no longer replayed (0)


## EXCLUDED — steps that will no longer be replayed (0 steps, 0 items)


## CONFLICT — previously settled items that change (0)

_none_

## SHADOW — overlaps that precedence currently resolves (1)

_If this heuristic were placed first, these would change. Not a failure; shows where heuristics compete._

- [ho-b-20261124] `quote and book shipment {row}|<outcome>|bookingTotal`: keeps settled: between(resp:GET /portal/bookings/{}#0:raw; {"before":"king-total\">","after":"<"}); candidate alone says settled: "$" + numfmt(fromMinor(resp:GET /bff/v2/bookings/{}#0:body$.totalMinor; {"dec":2}); {"dec":2,"group":",","point":"."})

## Leave-one-row-out mispredictions per case

| Case | Before | After |
|---|---|---|
| dev-a | 0 | 0 |
| dev-b | 0 | 0 |
| ho-b-20261124 | 0 | 0 |
| pub-toolshop | 0 | 0 |
