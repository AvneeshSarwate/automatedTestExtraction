# Leave-one-row-out prediction

Each grid row is held out in turn; the model settled on the other rows predicts every field the UI sent in the held-out runs.

Runs whose path (step sequence) no other row took are **novel** and not scored: the grid has no evidence for them — add a second row for that path.

| Flow | Rows | Held-out runs | Novel-path runs | Fields ✓ | Fields ✗ (wrong) | Unpredicted | Steps ✓/✗/? | Unmodeled steps | Outcomes ✓/✗/? |
|---|---|---|---|---|---|---|---|---|---|
| `quote and book shipment {row}` | 15 | 30 | 4 | 2676 | **0** | 116 | 278/0/138 | 0 | 136/0/62 |
| `track shipment and upload document {row}` | 15 | 30 | 0 | 1924 | **0** | 86 | 236/0/124 | 0 | 76/2/38 |

## Mispredictions (fix these first — they are false confidence)

- [shipment-documents-track-shipment-and-upload-document-r02-chromium] outcome documentMessage: first(resp:GET /bff/v2/documents/{}#0:body$.reason | input.unNumber) → "1263" but UI showed ""
- [shipment-documents-track-shipment-and-upload-document-r02-chromium-repeat1] outcome documentMessage: first(resp:GET /bff/v2/documents/{}#0:body$.reason | input.unNumber) → "1263" but UI showed ""
