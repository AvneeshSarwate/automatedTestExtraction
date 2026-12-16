# Leave-one-row-out prediction

Each grid row is held out in turn; the model settled on the other rows predicts every field the UI sent in the held-out runs.

Runs whose path (step sequence) no other row took are **novel** and not scored: the grid has no evidence for them — add a second row for that path.

| Flow | Rows | Held-out runs | Novel-path runs | Fields ✓ | Fields ✗ (wrong) | Unpredicted | Steps ✓/✗/? | Unmodeled steps | Outcomes ✓/✗/? |
|---|---|---|---|---|---|---|---|---|---|
| `quote and book shipment {row}` | 12 | 24 | 4 | 2108 | **2** | 164 | 220/0/100 | 0 | 116/0/50 |
| `track shipment and upload document {row}` | 12 | 24 | 2 | 1484 | **0** | 122 | 154/0/110 | 0 | 22/0/66 |

## Mispredictions (fix these first — they are false confidence)

- [quote-and-book-quote-and-book-shipment-r08-chromium] GET /bff/v2/insurance/quote#0 query.insuredValue: numfmt(input.cargoValue; {"dec":0,"group":"","point":"."}) → "12751" but UI sent "12750.50"
- [quote-and-book-quote-and-book-shipment-r08-chromium-repeat1] GET /bff/v2/insurance/quote#0 query.insuredValue: numfmt(input.cargoValue; {"dec":0,"group":"","point":"."}) → "12751" but UI sent "12750.50"
