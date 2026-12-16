# API replay vs UI runs

| Flow | Row | Verdict | Steps sent | Outcomes ok | Notes |
|---|---|---|---|---|---|
| `login: {row}` | locked-out | **FAIL** | 1/3 | 2/3 | GET /inventory.html#0: unsettled branch — followed the UI run of this row; GET /#1: unsettled branch — followed the UI run of this row |
| `login: {row}` | wrong-password | **FAIL** | 1/3 | 2/3 | GET /inventory.html#0: unsettled branch — followed the UI run of this row; GET /#1: unsettled branch — followed the UI run of this row |
| `login: {row}` | missing-password | **FAIL** | 1/3 | 2/3 | GET /inventory.html#0: unsettled branch — followed the UI run of this row; GET /#1: unsettled branch — followed the UI run of this row |
| `login: {row}` | valid-then-logout | **INCOMPLETE** | 3/3 | 3/3 | GET /inventory.html#0: unsettled branch — followed the UI run of this row; GET /inventory.html#0: copied recorded UI values for unsettled fields: path[0] (flagged); GET /#1: unsettled branch — followed the UI run of this row … |
| `login: {row}` | valid-std-then-logout | **INCOMPLETE** | 3/3 | 3/3 | GET /inventory.html#0: unsettled branch — followed the UI run of this row; GET /inventory.html#0: copied recorded UI values for unsettled fields: path[0] (flagged); GET /#1: unsettled branch — followed the UI run of this row … |

## login: {row} / locked-out: FAIL

- GET /inventory.html#0: unsettled branch — followed the UI run of this row
- GET /#1: unsettled branch — followed the UI run of this row

## login: {row} / wrong-password: FAIL

- GET /inventory.html#0: unsettled branch — followed the UI run of this row
- GET /#1: unsettled branch — followed the UI run of this row

## login: {row} / missing-password: FAIL

- GET /inventory.html#0: unsettled branch — followed the UI run of this row
- GET /#1: unsettled branch — followed the UI run of this row

## login: {row} / valid-then-logout: INCOMPLETE

- GET /inventory.html#0: unsettled branch — followed the UI run of this row
- GET /inventory.html#0: copied recorded UI values for unsettled fields: path[0] (flagged)
- GET /#1: unsettled branch — followed the UI run of this row
- GET /#1: copied recorded UI values for unsettled fields: path[0] (flagged), query./inventory.html (flagged)

## login: {row} / valid-std-then-logout: INCOMPLETE

- GET /inventory.html#0: unsettled branch — followed the UI run of this row
- GET /inventory.html#0: copied recorded UI values for unsettled fields: path[0] (flagged)
- GET /#1: unsettled branch — followed the UI run of this row
- GET /#1: copied recorded UI values for unsettled fields: path[0] (flagged), query./inventory.html (flagged)

