# Leave-one-row-out prediction

Each grid row is held out in turn; the model settled on the other rows predicts every field the UI sent in the held-out runs.

Runs whose path (step sequence) no other row took are **novel** and not scored: the grid has no evidence for them — add a second row for that path.

| Flow | Rows | Held-out runs | Novel-path runs | Fields ✓ | Fields ✗ (wrong) | Unpredicted | Steps ✓/✗/? | Unmodeled steps | Outcomes ✓/✗/? |
|---|---|---|---|---|---|---|---|---|---|
| `purchase {row}` | 8 | 16 | 16 | 0 | **0** | 0 | 0/0/0 | 0 | 0/0/0 |

## No mispredictions

