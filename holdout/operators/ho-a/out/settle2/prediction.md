# Leave-one-row-out prediction

Each grid row is held out in turn; the model settled on the other rows predicts every field the UI sent in the held-out runs.

Runs whose path (step sequence) no other row took are **novel** and not scored: the grid has no evidence for them — add a second row for that path.

| Flow | Rows | Held-out runs | Novel-path runs | Fields ✓ | Fields ✗ (wrong) | Unpredicted | Steps ✓/✗/? | Unmodeled steps | Outcomes ✓/✗/? |
|---|---|---|---|---|---|---|---|---|---|
| `existing patient: book then reschedule or cancel > {changeAction} — {row}` | 14 | 28 | 3 | 3339 | **2** | 153 | 365/0/233 | 0 | 11/0/64 |
| `new patient registration and booking > register and book — {row}` | 14 | 28 | 2 | 3184 | **0** | 210 | 312/0/228 | 0 | 104/0/0 |

## Mispredictions (fix these first — they are false confidence)

- [change-appointment-existin-213cb-l-—-r07-selfpay-pt-no-email] POST /api/v1/appointments/{}/{}#0 header.if-match: "W/\"" + resp:GET /api/v1/appointments/{}#0:body$.id + ".2\"" → "W/\"apt_C9zBsR9RgXRZ.2\"" but UI sent "W/\"apt_C9zBsR9RgXRZ.1\""
- [change-appointment-existin-213cb-l-—-r07-selfpay-pt-no-email-repeat1] POST /api/v1/appointments/{}/{}#0 header.if-match: "W/\"" + resp:GET /api/v1/appointments/{}#0:body$.id + ".2\"" → "W/\"apt_udRNiS9Kfd6D.2\"" but UI sent "W/\"apt_udRNiS9Kfd6D.1\""
