# Leave-one-row-out prediction

Each grid row is held out in turn; the model settled on the other rows predicts every field the UI sent in the held-out runs.

Runs whose path (step sequence) no other row took are **novel** and not scored: the grid has no evidence for them — add a second row for that path.

| Flow | Rows | Held-out runs | Novel-path runs | Fields ✓ | Fields ✗ (wrong) | Unpredicted | Steps ✓/✗/? | Unmodeled steps | Outcomes ✓/✗/? |
|---|---|---|---|---|---|---|---|---|---|
| `account {row}` | 6 | 11 | 0 | 2960 | **2** | 385 | 297/0/11 | 0 | 13/1/90 |

## Mispredictions (fix these first — they are false confidence)

- [account-account-A01-us-direct-login-repeat1] POST /accountservice/ws/{}#10 cookie._ga_56EMNRF2S2: req:GET /css/images/SafePay.png#0:cookie._ga_56EMNRF2S2 → "GS2.2.s1795552820$o1$g1$t1795552830$j50$l0$h0" but UI sent "GS2.2.s1795552820$o1$g1$t1795552831$j49$l0$h0"
- [account-account-A04-in-wrong-then-right] POST /accountservice/ws/{}#11 cookie._ga_56EMNRF2S2: req:POST /accountservice/ws/{}#10:cookie._ga_56EMNRF2S2 → "GS2.2.s1795552427$o1$g1$t1795552436$j51$l0$h0" but UI sent "GS2.2.s1795552427$o1$g1$t1795552437$j50$l0$h0"
- [account-account-A06-es-wrong-country-change] outcome updatedCountry: first(between(resp:POST /accountservice/ws/{}#11:raw; {"before":"countryName>","after":"<"}) | input.country) → "Spain" but UI showed "Portugal"
