# Leave-one-row-out prediction

Each grid row is held out in turn; the model settled on the other rows predicts every field the UI sent in the held-out runs.

Runs whose path (step sequence) no other row took are **novel** and not scored: the grid has no evidence for them — add a second row for that path.

| Flow | Rows | Held-out runs | Novel-path runs | Fields ✓ | Fields ✗ (wrong) | Unpredicted | Steps ✓/✗/? | Unmodeled steps | Outcomes ✓/✗/? |
|---|---|---|---|---|---|---|---|---|---|
| `quote and book shipment {row}` | 19 | 38 | 0 | 3834 | **0** | 194 | 410/0/198 | 0 | 174/0/90 |
| `track shipment and upload document {row}` | 19 | 38 | 0 | 2472 | **0** | 112 | 300/0/156 | 0 | 102/0/46 |

## No mispredictions

