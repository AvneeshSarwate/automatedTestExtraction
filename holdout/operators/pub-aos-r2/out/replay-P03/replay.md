# API replay vs UI runs

| Flow | Row | Verdict | Steps sent | Outcomes ok | Notes |
|---|---|---|---|---|---|
| `purchase {row}` | P03-uk-mastercredit-tablet | **FAIL** | 34/43 | 0/14 | POST /accountservice/ws/GetAccountConfigurationRequest#0: copied recorded UI values for unsettled fields: cookie._ga (flagged), cookie._ga_TBPYED8WSW (flagged); GET /catalog/api/v1/categories#0: copied recorded UI values for unsettled fields: cookie._ga (flagged), cookie._ga_TBPYED8WSW (flagged), cookie._gid (flagged); GET /catalog/api/v1/deals/search#0: copied recorded UI values for unsettled fields: cookie._ga_56EMNRF2S2 (flagged) … |

## purchase {row} / P03-uk-mastercredit-tablet: FAIL

- POST /accountservice/ws/GetAccountConfigurationRequest#0: copied recorded UI values for unsettled fields: cookie._ga (flagged), cookie._ga_TBPYED8WSW (flagged)
- GET /catalog/api/v1/categories#0: copied recorded UI values for unsettled fields: cookie._ga (flagged), cookie._ga_TBPYED8WSW (flagged), cookie._gid (flagged)
- GET /catalog/api/v1/deals/search#0: copied recorded UI values for unsettled fields: cookie._ga_56EMNRF2S2 (flagged)
- GET /app/user/views/register-page.html#0: copied recorded UI values for unsettled fields: cookie._ga (source not available: req:GET /css/images/FacebookLogo.png#0:cookie._ga), cookie._ga_56EMNRF2S2 (source not available: req:GET /css/images/FacebookLogo.png#0:cookie._ga_56EMNRF2S2), cookie._ga_TBPYED8WSW (source not available: req:GET /css/images/FacebookLogo.png#0:cookie._ga_TBPYED8WSW), cookie._gid (source not available: req:GET /css/images/FacebookLogo.png#0:cookie._gid)
- POST /accountservice/ws/GetCountriesRequest#0: copied recorded UI values for unsettled fields: cookie._ga_56EMNRF2S2 (flagged)
- POST /accountservice/ws/AccountCreateRequest#0: copied recorded UI values for unsettled fields: cookie._ga (source not available: req:GET /css/images/Check.png#0:cookie._ga), cookie._ga_56EMNRF2S2 (source not available: req:GET /css/images/Check.png#0:cookie._ga_56EMNRF2S2), cookie._ga_TBPYED8WSW (source not available: req:GET /css/images/Check.png#0:cookie._ga_TBPYED8WSW), cookie._gid (source not available: req:GET /css/images/Check.png#0:cookie._gid), body (flagged)
- POST /accountservice/ws/AccountCreateRequest#0: status 200 as in the UI, but the response says xml.success="false", UI "true"; xml.reason="User name already exists", UI "New user created successfully."
- POST /accountservice/ws/AccountLoginRequest#0: copied recorded UI values for unsettled fields: cookie._ga_56EMNRF2S2 (flagged)
- GET /order/api/v1/carts/{}#0: copied recorded UI values for unsettled fields: header.authorization (flagged)
- GET /catalog/api/v1/categories/all_data#1: unsettled branch — followed the UI run of this row
- GET /catalog/api/v1/categories/all_data#1: copied recorded UI values for unsettled fields: cookie._ga (source not available: req:GET /catalog/fetchImage#7:cookie._ga), cookie._ga_56EMNRF2S2 (source not available: req:GET /catalog/fetchImage#7:cookie._ga_56EMNRF2S2), cookie._ga_TBPYED8WSW (source not available: req:GET /catalog/fetchImage#7:cookie._ga_TBPYED8WSW), cookie._gid (source not available: req:GET /catalog/fetchImage#7:cookie._gid)
- GET /catalog/api/v1/products/{}#0: unsettled branch — followed the UI run of this row
- GET /catalog/api/v1/categories/{}/products#0: unsettled branch — followed the UI run of this row
- GET /app/views/product-page.html#0: copied recorded UI values for unsettled fields: cookie._ga (source not available: req:GET /catalog/fetchImage#6:cookie._ga), cookie._ga_56EMNRF2S2 (source not available: req:GET /catalog/fetchImage#6:cookie._ga_56EMNRF2S2), cookie._ga_TBPYED8WSW (source not available: req:GET /catalog/fetchImage#6:cookie._ga_TBPYED8WSW), cookie._gid (source not available: req:GET /catalog/fetchImage#6:cookie._gid)
- GET /catalog/api/v1/MostPopularComments#0: unsettled branch — followed the UI run of this row
- POST /order/api/v1/carts/{}/product/{}/color/DD3A5B#0: unsettled branch — followed the UI run of this row
- POST /order/api/v1/carts/{}/product/{}/color/55CDD5#0: unsettled branch — followed the UI run of this row
- POST /order/api/v1/carts/{}/product/{}/color/C3C3C3#0: unsettled branch — followed the UI run of this row
- POST /order/api/v1/carts/{}/product/{}/color/C3C3C3#0: copied recorded UI values for unsettled fields: path[0] (flagged), path[1] (flagged), path[2] (flagged), path[3] (flagged), path[4] (flagged), path[5] (flagged), path[6] (flagged), path[7] (flagged), path[8] (flagged), query.quantity (flagged), header.authorization (flagged), header.content-type (flagged), header.origin (flagged), cookie._gat (flagged)
- POST /order/api/v1/carts/{}/product/{}/color/3683D1#0: unsettled branch — followed the UI run of this row
- POST /order/api/v1/carts/{}/product/{}/color/FFFFFF#0: unsettled branch — followed the UI run of this row
- POST /order/api/v1/carts/{}/product/{}/color/FCC23D#0: unsettled branch — followed the UI run of this row
- POST /order/api/v1/carts/{}/product/{}/color/{}#0: unsettled branch — followed the UI run of this row
- GET /order/api/v1/carts/{}#1: copied recorded UI values for unsettled fields: cookie._ga (source not available: req:GET /css/images/review_Left_disabled.png#0:cookie._ga), cookie._ga_56EMNRF2S2 (source not available: req:GET /css/images/review_Left_disabled.png#0:cookie._ga_56EMNRF2S2), cookie._ga_TBPYED8WSW (source not available: req:GET /css/images/review_Left_disabled.png#0:cookie._ga_TBPYED8WSW), cookie._gid (source not available: req:GET /css/images/review_Left_disabled.png#0:cookie._gid)
- POST /accountservice/ws/GetAccountByIdRequest#0: copied recorded UI values for unsettled fields: cookie._ga (source not available: req:GET /css/images/SafePay.png#0:cookie._ga), cookie._ga_56EMNRF2S2 (source not available: req:GET /css/images/SafePay.png#0:cookie._ga_56EMNRF2S2), cookie._ga_TBPYED8WSW (source not available: req:GET /css/images/SafePay.png#0:cookie._ga_TBPYED8WSW), cookie._gid (source not available: req:GET /css/images/SafePay.png#0:cookie._gid)
- POST /order/api/v1/shippingcost/#0: copied recorded UI values for unsettled fields: body$.seaddress.country (flagged), body$.secustomerName (flagged)
- POST /accountservice/ws/AddMasterCreditMethodRequest#0: copied recorded UI values for unsettled fields: cookie._ga (source not available: req:GET /css/images/Shipex.png#0:cookie._ga), cookie._ga_56EMNRF2S2 (source not available: req:GET /css/images/Shipex.png#0:cookie._ga_56EMNRF2S2), cookie._ga_TBPYED8WSW (source not available: req:GET /css/images/Shipex.png#0:cookie._ga_TBPYED8WSW), cookie._gid (source not available: req:GET /css/images/Shipex.png#0:cookie._gid), body (flagged)
- POST /order/api/v1/orders/users/{}#0: copied recorded UI values for unsettled fields: cookie._ga (source not available: req:GET /css/images/Shipex.png#0:cookie._ga), cookie._ga_56EMNRF2S2 (source not available: req:GET /css/images/Shipex.png#0:cookie._ga_56EMNRF2S2), cookie._ga_TBPYED8WSW (source not available: req:GET /css/images/Shipex.png#0:cookie._ga_TBPYED8WSW), cookie._gid (source not available: req:GET /css/images/Shipex.png#0:cookie._gid), body$.orderPaymentInformation.Transaction_AccountNumber (flagged), body$.orderPaymentInformation.Transaction_MasterCredit_CardNumber (flagged), body$.orderPaymentInformation.Transaction_MasterCredit_ExpirationDate (flagged), body$.orderShippingInformation.Shipping_Address_CountryCode (flagged), body$.orderShippingInformation.Shipping_Cost (flagged)
- DELETE /order/api/v1/carts/{}#0: copied recorded UI values for unsettled fields: cookie._ga_56EMNRF2S2 (flagged)
- POST /accountservice/ws/AccountLogoutRequest#0: copied recorded UI values for unsettled fields: cookie._ga_56EMNRF2S2 (flagged)

