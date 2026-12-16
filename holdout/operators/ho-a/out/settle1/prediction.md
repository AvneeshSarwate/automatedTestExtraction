# Leave-one-row-out prediction

Each grid row is held out in turn; the model settled on the other rows predicts every field the UI sent in the held-out runs.

Runs whose path (step sequence) no other row took are **novel** and not scored: the grid has no evidence for them — add a second row for that path.

| Flow | Rows | Held-out runs | Novel-path runs | Fields ✓ | Fields ✗ (wrong) | Unpredicted | Steps ✓/✗/? | Unmodeled steps | Outcomes ✓/✗/? |
|---|---|---|---|---|---|---|---|---|---|
| `existing patient: book then reschedule or cancel > {changeAction} — {row}` | 12 | 24 | 2 | 2932 | **2** | 134 | 286/0/198 | 0 | 10/0/56 |
| `new patient registration and booking > register and book — {row}` | 12 | 24 | 2 | 2692 | **4** | 174 | 264/0/192 | 0 | 88/0/0 |

## Mispredictions (fix these first — they are false confidence)

- [change-appointment-existin-213cb-l-—-r07-selfpay-pt-no-email] POST /api/v1/appointments/{}/{}#0 header.if-match: "W/\"" + resp:GET /api/v1/appointments/{}#0:body$.id + ".2\"" → "W/\"apt_C9zBsR9RgXRZ.2\"" but UI sent "W/\"apt_C9zBsR9RgXRZ.1\""
- [change-appointment-existin-213cb-l-—-r07-selfpay-pt-no-email-repeat1] POST /api/v1/appointments/{}/{}#0 header.if-match: "W/\"" + resp:GET /api/v1/appointments/{}#0:body$.id + ".2\"" → "W/\"apt_udRNiS9Kfd6D.2\"" but UI sent "W/\"apt_udRNiS9Kfd6D.1\""
- [new-patient-booking-new-pa-51c65-preventive-lowercase-member] POST /api/v1/patients#0 body$.coverage.memberId: input.memberId → "bcx-3014472659836" but UI sent "BCX-3014472659836"
- [new-patient-booking-new-pa-51c65-preventive-lowercase-member] POST /api/v1/patients#0 body$.sex: lower(input.sex) → "prefer not to say" but UI sent "unknown"
- [new-patient-booking-new-pa-51c65-preventive-lowercase-member-repeat1] POST /api/v1/patients#0 body$.coverage.memberId: input.memberId → "bcx-3014472659836" but UI sent "BCX-3014472659836"
- [new-patient-booking-new-pa-51c65-preventive-lowercase-member-repeat1] POST /api/v1/patients#0 body$.sex: lower(input.sex) → "prefer not to say" but UI sent "unknown"
