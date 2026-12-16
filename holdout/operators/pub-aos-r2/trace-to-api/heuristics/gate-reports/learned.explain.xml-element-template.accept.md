# Gate report: `learned.explain.xml-element-template` (explainer)

> Markup (XML/SOAP) request bodies with a fixed skeleton: each element text is explained separately (constant, grid input, same-named element of an earlier XML document, earlier response/request value, client-built Basic credentials, test-generated) and the body is proposed as their concatenation.

**Verdict: PASS**

Fixtures: 36/36 pass ✓


## Summary per corpus case

| Case | GAIN | RESOLVED | EXCLUDED | CONFLICT | SHADOW |
|---|---|---|---|---|---|
| dev-a | 0 | 0 | 0 | 0 | 0 |
| dev-b | 0 | 0 | 0 | 0 | 0 |
| pub-aos-20261125 | 2 | 0 | 0 | 0 | 6 |
| pub-toolshop | 0 | 0 | 0 | 0 | 0 |

## GAIN — newly settled (2)

- [pub-aos-20261125] `account {row}|POST /accountservice/ws/AccountLoginRequest#0|body`: flagged → **settled: "<?xml version=\"1.0\" encoding=\"UTF-8\"?><soap:Envelope xmln..." + xmlText(req:POST /accountservice/ws/AccountCreateRequest#0:body; {"tag":"email"}) + "</email><loginPassword>«secret:password»</loginPassword><..." + between(req:POST /accountservice/ws/AccountCreateRequest#0:body; {"before":"ryId><email>","after":"@"}) + "</loginUser></AccountLoginRequest></soap:Body></soap:Enve..."**
- [pub-aos-20261125] `account {row}|POST /accountservice/ws/AccountLoginRequest#2|body`: flagged → **settled: "<?xml version=\"1.0\" encoding=\"UTF-8\"?><soap:Envelope xmln..." + xmlText(req:POST /accountservice/ws/AccountLoginRequest#1:body; {"tag":"loginUser"}) + "</loginUser></AccountLoginRequest></soap:Body></soap:Enve..."**

## RESOLVED — residue removed because the step is no longer replayed (0)


## EXCLUDED — steps that will no longer be replayed (0 steps, 0 items)


## CONFLICT — previously settled items that change (0)

_none_

## SHADOW — overlaps that precedence currently resolves (6)

_If this heuristic were placed first, these would change. Not a failure; shows where heuristics compete._

- [pub-aos-20261125] `account {row}|POST /accountservice/ws/AccountLogoutRequest#1|body`: keeps settled: req:POST /accountservice/ws/AccountLogoutRequest#0:body; candidate alone says settled: "<?xml version=\"1.0\" encoding=\"UTF-8\"?><soap:Envelope xmln..." + resp:GET /order/api/v1/carts/{}#1:body$.userId + "</loginUser><base64Token>Basic «secret:credentials»</base..."
- [pub-aos-20261125] `account {row}|POST /accountservice/ws/GetAccountByIdNewRequest#1|body`: keeps settled: req:POST /accountservice/ws/GetAccountByIdNewRequest#0:body; candidate alone says settled: "<?xml version=\"1.0\" encoding=\"UTF-8\"?><soap:Envelope xmln..." + xmlText(resp:POST /accountservice/ws/GetAddressesByAccountIdRequest#0:raw; {"tag":"accountId"}) + "</accountId><base64Token>Basic «secret:credentials»</base..."
- [pub-aos-20261125] `account {row}|POST /accountservice/ws/GetAccountByIdNewRequest#2|body`: keeps settled: req:POST /accountservice/ws/GetAccountByIdNewRequest#1:body; candidate alone says settled: "<?xml version=\"1.0\" encoding=\"UTF-8\"?><soap:Envelope xmln..." + xmlText(resp:POST /accountservice/ws/GetAddressesByAccountIdRequest#0:raw; {"tag":"accountId"}) + "</accountId><base64Token>Basic «secret:credentials»</base..."
- [pub-aos-20261125] `account {row}|POST /accountservice/ws/GetAccountPaymentPreferencesRequest#0|body`: keeps settled: "<?xml version=\"1.0\" encoding=\"UTF-8\"?><soap:Envelope xmln..." + resp:GET /order/api/v1/carts/{}#1:body$.userId + "</accountId><base64Token>Basic «secret:credentials»</base..."; candidate alone says settled: "<?xml version=\"1.0\" encoding=\"UTF-8\"?><soap:Envelope xmln..." + xmlText(resp:POST /accountservice/ws/GetAddressesByAccountIdRequest#0:raw; {"tag":"accountId"}) + "</accountId><base64Token>Basic «secret:credentials»</base..."
- [pub-aos-20261125] `account {row}|POST /accountservice/ws/GetAccountPaymentPreferencesRequest#1|body`: keeps settled: req:POST /accountservice/ws/GetAccountPaymentPreferencesRequest#0:body; candidate alone says settled: "<?xml version=\"1.0\" encoding=\"UTF-8\"?><soap:Envelope xmln..." + xmlText(resp:POST /accountservice/ws/GetAddressesByAccountIdRequest#1:raw; {"tag":"accountId"}) + "</accountId><base64Token>Basic «secret:credentials»</base..."
- [pub-aos-20261125] `account {row}|POST /accountservice/ws/GetAddressesByAccountIdRequest#1|body`: keeps settled: req:POST /accountservice/ws/GetAddressesByAccountIdRequest#0:body; candidate alone says settled: "<?xml version=\"1.0\" encoding=\"UTF-8\"?><soap:Envelope xmln..." + xmlText(resp:POST /accountservice/ws/GetAddressesByAccountIdRequest#0:raw; {"tag":"accountId"}) + "</accountId><base64Token>Basic «secret:credentials»</base..."

## Leave-one-row-out mispredictions per case

| Case | Before | After |
|---|---|---|
| dev-a | 0 | 0 |
| dev-b | 0 | 0 |
| pub-aos-20261125 | 0 | 0 |
| pub-toolshop | 0 | 0 |
