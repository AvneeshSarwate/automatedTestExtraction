# Gate report: `learned.explain.input-category` (explainer)

> A short code field equals a dictionary translation of a low-cardinality grid input (e.g. FCL/LCL → sea, AIR → air), learned from the runs: consistent in every run, each key seen in >= 2 rows, >= 2 distinct codes, not a plain case change; unseen keys give no value.

**Verdict: PASS**

Fixtures: 39/39 pass ✓


## Summary per corpus case

| Case | GAIN | RESOLVED | EXCLUDED | CONFLICT | SHADOW |
|---|---|---|---|---|---|
| dev-a | 0 | 0 | 0 | 0 | 5 |
| dev-b | 0 | 0 | 0 | 0 | 4 |
| ho-b-20261124 | 1 | 0 | 0 | 0 | 2 |
| pub-toolshop | 0 | 0 | 0 | 0 | 0 |

## GAIN — newly settled (1)

- [ho-b-20261124] `quote and book shipment {row}|GET /bff/v2/locations#0|query.kind`: flagged → **settled: category(input.mode; {"map":"{\"AIR\":\"air\",\"FCL\":\"sea\",\"LCL\":\"sea\"}"})**

## RESOLVED — residue removed because the step is no longer replayed (0)


## EXCLUDED — steps that will no longer be replayed (0 steps, 0 items)


## CONFLICT — previously settled items that change (0)

_none_

## SHADOW — overlaps that precedence currently resolves (11)

_If this heuristic were placed first, these would change. Not a failure; shows where heuristics compete._

- [dev-a] `certificate of insurance > issue COI {row}|POST /api/auth/login#0|body$.username`: keeps settled: input.username; candidate alone says settled: category(input.agency; {"map":"{\"A100\":\"jmorgan\",\"A220\":\"jmorgan\",\"A310\":\"pkhan\"}"})
- [dev-a] `certificate of insurance > issue COI {row}|POST /api/policies/{}/certificates#0|body$.additionalInsured`: keeps settled: toBool(input.additionalInsured); candidate alone says settled: category(input.additionalInsured; {"map":"{\"no\":\"false\",\"yes\":\"true\"}"})
- [dev-a] `certificate of insurance > issue COI {row}|POST /api/policies/{}/certificates#0|body$.waiverOfSubrogation`: keeps settled: toBool(input.waiverOfSubrogation); candidate alone says settled: category(input.waiverOfSubrogation; {"map":"{\"no\":\"false\",\"yes\":\"true\"}"})
- [dev-a] `quote and bind > new business {row}|POST /api/auth/login#0|body$.username`: keeps settled: input.username; candidate alone says settled: category(input.agency; {"map":"{\"A100\":\"jmorgan\",\"A220\":\"jmorgan\",\"A310\":\"pkhan\"}"})
- [dev-a] `quote and bind > new business {row}|POST /api/submissions#0|body$.producerCode`: keeps settled: pickJson(resp:GET /api/me#0:json, input.agency; {"arr":"$.memberships","key":"$.agencyCode","field":"$.producerCode"}); candidate alone says settled: category(input.agency; {"map":"{\"A100\":\"P100-07\",\"A220\":\"P220-03\",\"A310\":\"P310-11\"}"})
- [dev-b] `dual authorisation > {row} {scenario}|POST /api/payments/quote#0|body$.fromAccount`: keeps settled: pickOption(resp:GET /payments/new#0:raw, input.fromAccount; {"select":"fromAccount"}); candidate alone says settled: category(input.fromAccount; {"map":"{\"Business Current - 4417\":\"acc_f12244763fa5\",\"Payroll - 9032\":\"acc_1d4ffa987fa0\",\"Petty Cash - 1186\":\"acc_79c75e744ab8\"}"})
- [dev-b] `dual authorisation > {row} {scenario}|POST /payments/new#0|form.fromAccount`: keeps settled: req:POST /api/payments/quote#0:body$.fromAccount; candidate alone says settled: category(input.fromAccount; {"map":"{\"Business Current - 4417\":\"acc_f12244763fa5\",\"Payroll - 9032\":\"acc_1d4ffa987fa0\",\"Petty Cash - 1186\":\"acc_79c75e744ab8\"}"})
- [dev-b] `make a payment > {row} {scenario}|POST /api/payments/quote#0|body$.fromAccount`: keeps settled: pickOption(resp:GET /payments/new#0:raw, input.fromAccount; {"select":"fromAccount"}); candidate alone says settled: category(input.fromAccount; {"map":"{\"Business Current - 4417\":\"acc_f12244763fa5\",\"Payroll - 9032\":\"acc_1d4ffa987fa0\",\"Petty Cash - 1186\":\"acc_79c75e744ab8\"}"})
- [dev-b] `make a payment > {row} {scenario}|POST /payments/new#0|form.fromAccount`: keeps settled: req:POST /api/payments/quote#0:body$.fromAccount; candidate alone says settled: category(input.fromAccount; {"map":"{\"Business Current - 4417\":\"acc_f12244763fa5\",\"Payroll - 9032\":\"acc_1d4ffa987fa0\",\"Petty Cash - 1186\":\"acc_79c75e744ab8\"}"})
- [ho-b-20261124] `quote and book shipment {row}|POST /session/account#0|form.accountId`: keeps settled: pickButton(resp:GET /select-account#0:raw, input.accountCode; {"name":"accountId"}); candidate alone says settled: category(input.accountCode; {"map":"{\"GLX\":\"acct_6431b04a42f5\",\"INI\":\"acct_2485e00892a2\"}"})
- [ho-b-20261124] `track shipment and upload document {row}|POST /session/account#0|form.accountId`: keeps settled: pickButton(resp:GET /select-account#0:raw, input.accountCode; {"name":"accountId"}); candidate alone says settled: category(input.accountCode; {"map":"{\"GLX\":\"acct_6431b04a42f5\",\"INI\":\"acct_2485e00892a2\"}"})

## Leave-one-row-out mispredictions per case

| Case | Before | After |
|---|---|---|
| dev-a | 0 | 0 |
| dev-b | 0 | 0 |
| ho-b-20261124 | 0 | 0 |
| pub-toolshop | 0 | 0 |
