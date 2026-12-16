# API replay vs UI runs

| Flow | Row | Verdict | Steps sent | Outcomes ok | Notes |
|---|---|---|---|---|---|
| `account {row}` | A02-de-wrong-then-right | **INCOMPLETE** | 28/28 | 2/10 | POST /accountservice/ws/{}#0: copied recorded UI values for unsettled fields: cookie._ga (flagged), cookie._ga_TBPYED8WSW (flagged); GET /catalog/api/v1/categories#0: copied recorded UI values for unsettled fields: cookie._ga (flagged), cookie._ga_TBPYED8WSW (flagged), cookie._gid (flagged); GET /catalog/api/v1/deals/search#0: copied recorded UI values for unsettled fields: cookie._ga_56EMNRF2S2 (flagged) … |

## account {row} / A02-de-wrong-then-right: INCOMPLETE

- POST /accountservice/ws/{}#0: copied recorded UI values for unsettled fields: cookie._ga (flagged), cookie._ga_TBPYED8WSW (flagged)
- GET /catalog/api/v1/categories#0: copied recorded UI values for unsettled fields: cookie._ga (flagged), cookie._ga_TBPYED8WSW (flagged), cookie._gid (flagged)
- GET /catalog/api/v1/deals/search#0: copied recorded UI values for unsettled fields: cookie._ga_56EMNRF2S2 (flagged)
- GET /app/user/views/register-page.html#0: copied recorded UI values for unsettled fields: cookie._ga (source not available: req:GET /css/images/FacebookLogo.png#0:cookie._ga), cookie._ga_56EMNRF2S2 (source not available: req:GET /css/images/FacebookLogo.png#0:cookie._ga_56EMNRF2S2), cookie._ga_TBPYED8WSW (source not available: req:GET /css/images/FacebookLogo.png#0:cookie._ga_TBPYED8WSW), cookie._gid (source not available: req:GET /css/images/FacebookLogo.png#0:cookie._gid)
- POST /accountservice/ws/{}#1: copied recorded UI values for unsettled fields: cookie._ga_56EMNRF2S2 (flagged)
- POST /accountservice/ws/{}#2: copied recorded UI values for unsettled fields: cookie._ga (source not available: req:GET /css/images/Check.png#0:cookie._ga), cookie._ga_56EMNRF2S2 (source not available: req:GET /css/images/Check.png#0:cookie._ga_56EMNRF2S2), cookie._ga_TBPYED8WSW (source not available: req:GET /css/images/Check.png#0:cookie._ga_TBPYED8WSW), cookie._gid (source not available: req:GET /css/images/Check.png#0:cookie._gid), body (flagged)
- POST /accountservice/ws/{}#3: copied recorded UI values for unsettled fields: cookie._ga_56EMNRF2S2 (flagged)
- GET /order/api/v1/carts/{}#0: copied recorded UI values for unsettled fields: cookie._ga_56EMNRF2S2 (flagged)
- POST /accountservice/ws/{}#5: copied recorded UI values for unsettled fields: body (flagged)
- GET /order/api/v1/carts/{}#1: copied recorded UI values for unsettled fields: cookie._ga_56EMNRF2S2 (flagged)
- POST /accountservice/ws/{}#6: copied recorded UI values for unsettled fields: path[2] (flagged), header.soapaction (flagged), cookie._ga_56EMNRF2S2 (flagged), body (flagged)
- POST /accountservice/ws/{}#7: copied recorded UI values for unsettled fields: path[2] (flagged), header.soapaction (flagged), body (flagged)
- POST /accountservice/ws/{}#8: copied recorded UI values for unsettled fields: path[2] (flagged), header.soapaction (flagged), body (flagged)
- POST /accountservice/ws/{}#9: copied recorded UI values for unsettled fields: path[2] (flagged), cookie._ga_56EMNRF2S2 (flagged), body (flagged)
- GET /app/account/views/accountDetails-page.html#0: copied recorded UI values for unsettled fields: cookie._ga_56EMNRF2S2 (source not available: req:GET /css/images/SafePay.png#0:cookie._ga_56EMNRF2S2)
- POST /accountservice/ws/{}#10: copied recorded UI values for unsettled fields: path[2] (flagged), cookie._ga_56EMNRF2S2 (flagged), body (flagged)
- POST /accountservice/ws/{}#11: copied recorded UI values for unsettled fields: path[2] (flagged), header.soapaction (flagged), cookie._ga_56EMNRF2S2 (flagged), body (flagged)
- POST /accountservice/ws/{}#14: copied recorded UI values for unsettled fields: path[2] (flagged), header.soapaction (flagged), cookie._ga_56EMNRF2S2 (flagged), body (flagged)
- POST /accountservice/ws/{}#15: copied recorded UI values for unsettled fields: cookie._ga_56EMNRF2S2 (flagged)

