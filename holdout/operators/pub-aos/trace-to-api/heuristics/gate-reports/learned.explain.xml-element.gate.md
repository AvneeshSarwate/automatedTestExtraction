# Gate report: `learned.explain.xml-element` (explainer)

> XML/SOAP traffic: a value equals the text of a uniquely named element of an earlier XML response/request (optionally behind an auth-scheme prefix like "Basic "), or an XML request body is a fixed skeleton whose leaf texts are each a grid input (direct/transformed) or such an element.

**Verdict: PASS**

Fixtures: 35/35 pass ✓


## Summary per corpus case

| Case | GAIN | RESOLVED | EXCLUDED | CONFLICT | SHADOW |
|---|---|---|---|---|---|
| dev-a | 0 | 0 | 0 | 0 | 0 |
| dev-b | 0 | 0 | 0 | 0 | 0 |
| pub-aos-20261125 | 3 | 0 | 0 | 0 | 6 |
| pub-toolshop | 0 | 0 | 0 | 0 | 0 |

## GAIN — newly settled (3)

- [pub-aos-20261125] `account {row}|GET /order/api/v1/carts/{}#0|header.authorization`: flagged → **settled: "Basic " + xmlText(resp:POST /accountservice/ws/{}#3:raw; {"tag":"t_authorization"})**
- [pub-aos-20261125] `account {row}|POST /accountservice/ws/{}#3|body`: flagged → **settled: "<?xml version=\"1.0\" encoding=\"UTF-8\"?><soap:Envelope xmln..." + xmlText(req:POST /accountservice/ws/{}#2:body; {"tag":"email"}) + "</email><loginPassword>" + input.password + "</loginPassword><loginUser>" + xmlText(req:POST /accountservice/ws/{}#2:body; {"tag":"loginName"}) + "</loginUser></AccountLoginRequest></soap:Body></soap:Enve..."**
- [pub-aos-20261125] `account {row}|POST /accountservice/ws/{}#4|body`: flagged → **settled: "<?xml version=\"1.0\" encoding=\"UTF-8\"?><soap:Envelope xmln..." + xmlText(resp:POST /accountservice/ws/{}#3:raw; {"tag":"userId"}) + "</loginUser><base64Token>" + "Basic " + xmlText(resp:POST /accountservice/ws/{}#3:raw; {"tag":"t_authorization"}) + "</base64Token></AccountLogoutRequest></soap:Body></soap:E..."**

## RESOLVED — residue removed because the step is no longer replayed (0)


## EXCLUDED — steps that will no longer be replayed (0 steps, 0 items)


## CONFLICT — previously settled items that change (0)

_none_

## SHADOW — overlaps that precedence currently resolves (6)

_If this heuristic were placed first, these would change. Not a failure; shows where heuristics compete._

- [pub-aos-20261125] `account {row}|<outcome>|loginError`: keeps settled: between(resp:POST /accountservice/ws/{}#5:raw; {"before":"<ns2:reason>","after":"<"}); candidate alone says settled: xmlText(resp:POST /accountservice/ws/{}#5:raw; {"tag":"reason"})
- [pub-aos-20261125] `account {row}|<outcome>|updatedCountry`: keeps settled: first(between(resp:POST /accountservice/ws/{}#11:raw; {"before":"countryName>","after":"<"}) | input.newCountry); candidate alone says settled: first(xmlText(resp:POST /accountservice/ws/{}#11:raw; {"tag":"countryName"}) | xmlText(resp:POST /accountservice/ws/{}#12:raw; {"tag":"countryName"}))
- [pub-aos-20261125] `account {row}|GET /order/api/v1/carts/{}#0|path[4]`: keeps settled: between(resp:POST /accountservice/ws/{}#3:raw; {"before":"<ns2:userId>","after":"<"}); candidate alone says settled: xmlText(resp:POST /accountservice/ws/{}#3:raw; {"tag":"userId"})
- [pub-aos-20261125] `account {row}|GET /order/api/v1/carts/{}#1|header.authorization`: keeps settled: req:GET /order/api/v1/carts/{}#0:header.authorization; candidate alone says settled: xmlText(req:POST /accountservice/ws/{}#4:body; {"tag":"base64Token"})
- [pub-aos-20261125] `account {row}|GET /order/api/v1/carts/{}#1|path[4]`: keeps settled: resp:GET /order/api/v1/carts/{}#0:body$.userId; candidate alone says settled: xmlText(resp:POST /accountservice/ws/{}#5:raw; {"tag":"userId"})
- [pub-aos-20261125] `account {row}|POST /accountservice/ws/{}#15|body`: keeps settled: req:POST /accountservice/ws/{}#4:body; candidate alone says settled: "<?xml version=\"1.0\" encoding=\"UTF-8\"?><soap:Envelope xmln..." + xmlText(req:POST /accountservice/ws/{}#14:body; {"tag":"accountId"}) + "</loginUser><base64Token>" + xmlText(req:POST /accountservice/ws/{}#14:body; {"tag":"base64Token"}) + "</base64Token></AccountLogoutRequest></soap:Body></soap:E..."

## Leave-one-row-out mispredictions per case

| Case | Before | After |
|---|---|---|
| dev-a | 0 | 0 |
| dev-b | 0 | 0 |
| pub-aos-20261125 | 3 | 3 |
| pub-toolshop | 0 | 0 |
