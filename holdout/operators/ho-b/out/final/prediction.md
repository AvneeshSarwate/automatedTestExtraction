# Leave-one-row-out prediction

Each grid row is held out in turn; the model settled on the other rows predicts every field the UI sent in the held-out runs.

Runs whose path (step sequence) no other row took are **novel** and not scored: the grid has no evidence for them — add a second row for that path.

| Flow | Rows | Held-out runs | Novel-path runs | Fields ✓ | Fields ✗ (wrong) | Unpredicted | Steps ✓/✗/? | Unmodeled steps | Outcomes ✓/✗/? |
|---|---|---|---|---|---|---|---|---|---|
| `quote and book shipment {row}` | 15 | 30 | 4 | 2644 | **0** | 148 | 322/0/94 | 0 | 136/0/62 |
| `track shipment and upload document {row}` | 15 | 30 | 0 | 1884 | **0** | 126 | 288/0/72 | 0 | 30/0/86 |

## No mispredictions

