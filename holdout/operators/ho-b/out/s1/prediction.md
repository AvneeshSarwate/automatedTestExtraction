# Leave-one-row-out prediction

Each grid row is held out in turn; the model settled on the other rows predicts every field the UI sent in the held-out runs.

Runs whose path (step sequence) no other row took are **novel** and not scored: the grid has no evidence for them — add a second row for that path.

| Flow | Rows | Held-out runs | Novel-path runs | Fields ✓ | Fields ✗ (wrong) | Unpredicted | Steps ✓/✗/? | Unmodeled steps | Outcomes ✓/✗/? |
|---|---|---|---|---|---|---|---|---|---|
| `quote and book shipment {row}` | 15 | 30 | 4 | 2584 | **2** | 206 | 336/0/80 | 0 | 136/0/62 |
| `track shipment and upload document {row}` | 15 | 30 | 0 | 1876 | **0** | 134 | 288/0/72 | 0 | 30/0/86 |

## Mispredictions (fix these first — they are false confidence)

- [quote-and-book-quote-and-book-shipment-r15-chromium] POST /portal/bookings#0 form.cargoValue: input.cargoValue → "5,000" but UI sent ""
- [quote-and-book-quote-and-book-shipment-r15-chromium-repeat1] POST /portal/bookings#0 form.cargoValue: input.cargoValue → "5,000" but UI sent ""
