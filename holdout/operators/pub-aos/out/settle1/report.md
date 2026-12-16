# trace-to-api settlement report

Heuristic library: `9+23` · runs: 11

**Fields settled: 273/313** · residue items: 66

## Flow `account {row}`

Runs: 11 · rows: A01-us-direct-login, A02-de-wrong-then-right, A03-il-country-change, A04-in-wrong-then-right, A05-br-direct-name-change, A06-es-wrong-country-change

| # | Step | Status codes | Condition | Poll | Fields settled |
|---|---|---|---|---|---|
| 1 | `GET /#0` | 200 | always |  | 1/1 |
| 2 | `GET /services.properties#0` | 200 | always |  | 1/1 |
| 3 | `GET /catalog/api/v1/DemoAppConfig/parameters/by_tool/ALL#0` | 200 | always |  | 8/8 |
| 4 | `POST /accountservice/ws/{}#0` | 200 | always |  | 9/11 |
| 5 | `GET /catalog/api/v1/categories#0` | 200 | always |  | 6/9 |
| 6 | `GET /catalog/api/v1/deals/search#0` | 200 | always |  | 11/12 |
| 7 | `GET /app/tempFiles/popularProducts.json#0` | 200 | always |  | 9/9 |
| 8 | `GET /app/views/home-page.html#0` | 200 | always |  | 9/9 |
| 9 | `GET /app/user/views/register-page.html#0` | 200 | always |  | 10/10 |
| 10 | `POST /accountservice/ws/{}#1` | 200 | always |  | 13/14 |
| 11 | `POST /accountservice/ws/{}#2` | 200 | always |  | 13/14 |
| 12 | `POST /accountservice/ws/{}#3` | 200 | always |  | 12/14 |
| 13 | `GET /order/api/v1/carts/{}#0` | 200 | always |  | 10/12 |
| 14 | `POST /accountservice/ws/{}#4` | 200 | always |  | 12/13 |
| 15 | `POST /accountservice/ws/{}#5` | 200 | always |  | 13/14 |
| 16 | `GET /order/api/v1/carts/{}#1` | 200 | always |  | 12/13 |
| 17 | `POST /accountservice/ws/{}#6` | 200 | always |  | 10/14 |
| 18 | `POST /accountservice/ws/{}#7` | 200 | always |  | 10/13 |
| 19 | `POST /accountservice/ws/{}#8` | 200 | always |  | 10/13 |
| 20 | `GET /app/account/views/myAccount-page.html#0` | 200 | always |  | 9/9 |
| 21 | `POST /accountservice/ws/{}#9` | 200 | always |  | 10/13 |
| 22 | `GET /app/account/views/accountDetails-page.html#0` | 200 | always |  | 9/9 |
| 23 | `POST /accountservice/ws/{}#10` | 200 | always |  | 10/13 |
| 24 | `POST /accountservice/ws/{}#11` | 200 | always |  | 9/13 |
| 25 | `POST /accountservice/ws/{}#12` | 200 | always |  | 13/13 |
| 26 | `POST /accountservice/ws/{}#13` | 200 | always |  | 13/13 |
| 27 | `POST /accountservice/ws/{}#14` | 200 | always |  | 9/13 |
| 28 | `POST /accountservice/ws/{}#15` | 200 | ⚠ 2 different conditions fit equally (input.allowOffers == "no" | input.loginMode == "wrongFirst") — add grid rows that separate them, or choose one in decisions.json |  | 12/13 |

### `GET /#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `""` | constant | core.explain.constant | 11 | 1 |

### `GET /services.properties#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"services.properties"` | constant | core.explain.constant | 11 | 1 |

### `GET /catalog/api/v1/DemoAppConfig/parameters/by_tool/ALL#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"catalog"` (+1 alt) | constant | core.explain.constant | 11 | 1 |
| `path[1]` | ✓ | `"api"` | constant | core.explain.constant | 11 | 1 |
| `path[2]` | ✓ | `"v1"` | constant | core.explain.constant | 11 | 1 |
| `path[3]` | ✓ | `"DemoAppConfig"` | constant | core.explain.constant | 11 | 1 |
| `path[4]` | ✓ | `"parameters"` | constant | core.explain.constant | 11 | 1 |
| `path[5]` | ✓ | `"by_tool"` | constant | core.explain.constant | 11 | 1 |
| `path[6]` | ✓ | `"ALL"` | constant | core.explain.constant | 11 | 1 |
| `cookie.userCart` | ✓ | `"%7B%22userId%22%3A-1%2C%22productsInCart%22%3A%5B%5D%7D"` (+4 alt) | constant | core.explain.constant | 11 | 1 |

### `POST /accountservice/ws/{}#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"accountservice"` (+4 alt) | constant | core.explain.constant | 11 | 1 |
| `path[1]` | ✓ | `"ws"` | constant | core.explain.constant | 11 | 1 |
| `path[2]` | ✓ | `"GetAccountConfigurationRequest"` | constant | core.explain.constant | 11 | 1 |
| `header.content-type` | ✓ | `"text/xml; charset=UTF-8"` | constant | core.explain.constant | 11 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+3 alt) | constant | core.explain.baseurl | 11 | 1 |
| `header.soapaction` | ✓ | `"com.advantage.online.store.accountserviceGetAccountConfig..."` | constant | core.explain.constant | 11 | 1 |
| `header.x-requested-with` | ✓ | `"XMLHttpRequest"` | constant | core.explain.constant | 11 | 1 |
| `cookie._ga` | ⚠ explained only by client-side state (cookieJar:_ga); not reproducible in API replay | `cookieJar:_ga` — cookie set by page JavaScript (document.cookie) | derived | core.explain.cookiejar | 5 | 5 |
| `cookie._ga_TBPYED8WSW` | ⚠ explained only by client-side state (cookieJar:_ga_TBPYED8WSW); not reproducible in API replay | `cookieJar:_ga_TBPYED8WSW` — cookie set by page JavaScript (document.cookie) | derived | core.explain.cookiejar | 5 | 5 |
| `cookie.userCart` | ✓ | `"%7B%22userId%22%3A-1%2C%22productsInCart%22%3A%5B%5D%7D"` (+7 alt) | constant | core.explain.constant | 11 | 1 |
| `body` | ✓ | `"<?xml version=\"1.0\" encoding=\"UTF-8\"?><soap:Envelope xmln..."` | constant | core.explain.constant | 11 | 1 |

### `GET /catalog/api/v1/categories#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"catalog"` (+4 alt) | constant | core.explain.constant | 11 | 1 |
| `path[1]` | ✓ | `"api"` (+1 alt) | constant | core.explain.constant | 11 | 1 |
| `path[2]` | ✓ | `"v1"` (+2 alt) | constant | core.explain.constant | 11 | 1 |
| `path[3]` | ✓ | `"categories"` | constant | core.explain.constant | 11 | 1 |
| `cookie._ga` | ⚠ explained only by client-side state (cookieJar:_ga); not reproducible in API replay | `cookieJar:_ga` — cookie set by page JavaScript (document.cookie) | derived | core.explain.cookiejar | 11 | 11 |
| `cookie._ga_TBPYED8WSW` | ⚠ explained only by client-side state (cookieJar:_ga_TBPYED8WSW); not reproducible in API replay | `cookieJar:_ga_TBPYED8WSW` — cookie set by page JavaScript (document.cookie) | derived | core.explain.cookiejar | 11 | 11 |
| `cookie._gat` | ✓ | `"1"` (+2 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._gid` | ⚠ explained only by client-side state (cookieJar:_gid); not reproducible in API replay | `cookieJar:_gid` — cookie set by page JavaScript (document.cookie) | derived | core.explain.cookiejar | 11 | 11 |
| `cookie.userCart` | ✓ | `"%7B%22userId%22%3A-1%2C%22productsInCart%22%3A%5B%5D%7D"` (+8 alt) | constant | core.explain.constant | 11 | 1 |

### `GET /catalog/api/v1/deals/search#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"catalog"` (+5 alt) | constant | core.explain.constant | 11 | 1 |
| `path[1]` | ✓ | `"api"` (+2 alt) | constant | core.explain.constant | 11 | 1 |
| `path[2]` | ✓ | `"v1"` (+4 alt) | constant | core.explain.constant | 11 | 1 |
| `path[3]` | ✓ | `"deals"` | constant | core.explain.constant | 11 | 1 |
| `path[4]` | ✓ | `"search"` | constant | core.explain.constant | 11 | 1 |
| `query.dealOfTheDay` | ✓ | `"true"` (+6 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._ga` | ✓ | `req:GET /catalog/api/v1/categories#0:cookie._ga` (+1 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_56EMNRF2S2` | ⚠ explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay | `cookieJar:_ga_56EMNRF2S2` — cookie set by page JavaScript (document.cookie) | derived | core.explain.cookiejar | 11 | 11 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:GET /catalog/api/v1/categories#0:cookie._ga_TBPYED8WSW` (+1 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._gat` | ✓ | `"1"` (+5 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._gid` | ✓ | `req:GET /catalog/api/v1/categories#0:cookie._gid` (+1 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie.userCart` | ✓ | `"%7B%22userId%22%3A-1%2C%22productsInCart%22%3A%5B%5D%7D"` (+9 alt) | constant | core.explain.constant | 11 | 1 |

### `GET /app/tempFiles/popularProducts.json#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"app"` | constant | core.explain.constant | 11 | 1 |
| `path[1]` | ✓ | `"tempFiles"` | constant | core.explain.constant | 11 | 1 |
| `path[2]` | ✓ | `"popularProducts.json"` | constant | core.explain.constant | 11 | 1 |
| `cookie._ga` | ✓ | `req:GET /catalog/api/v1/deals/search#0:cookie._ga` (+2 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:GET /catalog/api/v1/deals/search#0:cookie._ga_56EMNRF2S2` (+1 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:GET /catalog/api/v1/deals/search#0:cookie._ga_TBPYED8WSW` (+2 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._gat` | ✓ | `"1"` (+8 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._gid` | ✓ | `req:GET /catalog/api/v1/deals/search#0:cookie._gid` (+2 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie.userCart` | ✓ | `"%7B%22userId%22%3A-1%2C%22productsInCart%22%3A%5B%5D%7D"` (+10 alt) | constant | core.explain.constant | 11 | 1 |

### `GET /app/views/home-page.html#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"app"` (+1 alt) | constant | core.explain.constant | 11 | 1 |
| `path[1]` | ✓ | `"views"` | constant | core.explain.constant | 11 | 1 |
| `path[2]` | ✓ | `"home-page.html"` | constant | core.explain.constant | 11 | 1 |
| `cookie._ga` | ✓ | `req:GET /app/tempFiles/popularProducts.json#0:cookie._ga` (+3 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:GET /app/tempFiles/popularProducts.json#0:cookie._ga_56EMNRF2S2` (+2 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:GET /app/tempFiles/popularProducts.json#0:cookie._ga_TBPYED8WSW` (+3 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._gat` | ✓ | `"1"` (+9 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._gid` | ✓ | `req:GET /app/tempFiles/popularProducts.json#0:cookie._gid` (+3 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie.userCart` | ✓ | `"%7B%22userId%22%3A-1%2C%22productsInCart%22%3A%5B%5D%7D"` (+11 alt) | constant | core.explain.constant | 11 | 1 |

### `GET /app/user/views/register-page.html#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"app"` (+2 alt) | constant | core.explain.constant | 11 | 1 |
| `path[1]` | ✓ | `"user"` | constant | core.explain.constant | 11 | 1 |
| `path[2]` | ✓ | `"views"` (+1 alt) | constant | core.explain.constant | 11 | 1 |
| `path[3]` | ✓ | `"register-page.html"` | constant | core.explain.constant | 11 | 1 |
| `cookie._ga` | ✓ | `req:GET /css/images/FacebookLogo.png#0:cookie._ga` (+25 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:GET /css/images/FacebookLogo.png#0:cookie._ga_56EMNRF2S2` (+21 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:GET /css/images/FacebookLogo.png#0:cookie._ga_TBPYED8WSW` (+25 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._gat` | ✓ | `"1"` (+31 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._gid` | ✓ | `req:GET /css/images/FacebookLogo.png#0:cookie._gid` (+25 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie.userCart` | ✓ | `"%7B%22userId%22%3A-1%2C%22productsInCart%22%3A%5B%5D%7D"` (+33 alt) | constant | core.explain.constant | 11 | 1 |

### `POST /accountservice/ws/{}#1`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"accountservice"` (+8 alt) | constant | core.explain.constant | 11 | 1 |
| `path[1]` | ✓ | `"ws"` (+1 alt) | constant | core.explain.constant | 11 | 1 |
| `path[2]` | ✓ | `"GetCountriesRequest"` | constant | core.explain.constant | 11 | 1 |
| `header.content-type` | ✓ | `"text/xml; charset=UTF-8"` (+1 alt) | constant | core.explain.constant | 11 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+6 alt) | constant | core.explain.baseurl | 11 | 1 |
| `header.soapaction` | ✓ | `"com.advantage.online.store.accountserviceGetCountriesRequest"` (+1 alt) | constant | core.explain.constant | 11 | 1 |
| `header.x-requested-with` | ✓ | `"XMLHttpRequest"` (+1 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._ga` | ✓ | `req:GET /app/user/views/register-page.html#0:cookie._ga` (+26 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_56EMNRF2S2` | ⚠ explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay | `cookieJar:_ga_56EMNRF2S2` — cookie set by page JavaScript (document.cookie) | derived | core.explain.cookiejar | 11 | 11 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:GET /app/user/views/register-page.html#0:cookie._ga_TBPYED8WSW` (+26 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._gat` | ✓ | `"1"` (+32 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._gid` | ✓ | `req:GET /app/user/views/register-page.html#0:cookie._gid` (+26 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie.userCart` | ✓ | `"%7B%22userId%22%3A-1%2C%22productsInCart%22%3A%5B%5D%7D"` (+35 alt) | constant | core.explain.constant | 11 | 1 |
| `body` | ✓ | `"<?xml version=\"1.0\" encoding=\"UTF-8\"?><soap:Envelope xmln..."` (+1 alt) | constant | core.explain.constant | 11 | 1 |

### `POST /accountservice/ws/{}#2`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"accountservice"` (+12 alt) | constant | core.explain.constant | 11 | 1 |
| `path[1]` | ✓ | `"ws"` (+2 alt) | constant | core.explain.constant | 11 | 1 |
| `path[2]` | ✓ | `"AccountCreateRequest"` | constant | core.explain.constant | 11 | 1 |
| `header.content-type` | ✓ | `"text/xml; charset=UTF-8"` (+2 alt) | constant | core.explain.constant | 11 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+7 alt) | constant | core.explain.baseurl | 11 | 1 |
| `header.soapaction` | ✓ | `"com.advantage.online.store.accountserviceAccountCreateReq..."` (+2 alt) | constant | core.explain.constant | 11 | 1 |
| `header.x-requested-with` | ✓ | `"XMLHttpRequest"` (+2 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._ga` | ✓ | `req:GET /css/images/Check.png#0:cookie._ga` (+29 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:GET /css/images/Check.png#0:cookie._ga_56EMNRF2S2` (+3 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:GET /css/images/Check.png#0:cookie._ga_TBPYED8WSW` (+29 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._gat` | ✓ | `"1"` (+35 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._gid` | ✓ | `req:GET /css/images/Check.png#0:cookie._gid` (+29 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie.userCart` | ✓ | `"%7B%22userId%22%3A-1%2C%22productsInCart%22%3A%5B%5D%7D"` (+38 alt) | constant | core.explain.constant | 11 | 1 |
| `body` | ⚠ no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 11 | 11 |

### `POST /accountservice/ws/{}#3`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"accountservice"` (+16 alt) | constant | core.explain.constant | 11 | 1 |
| `path[1]` | ✓ | `"ws"` (+3 alt) | constant | core.explain.constant | 11 | 1 |
| `path[2]` | ✓ | `"AccountLoginRequest"` | constant | core.explain.constant | 11 | 1 |
| `header.content-type` | ✓ | `"text/xml; charset=UTF-8"` (+3 alt) | constant | core.explain.constant | 11 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+8 alt) | constant | core.explain.baseurl | 11 | 1 |
| `header.soapaction` | ✓ | `"com.advantage.online.store.accountserviceAccountLoginRequest"` (+3 alt) | constant | core.explain.constant | 11 | 1 |
| `header.x-requested-with` | ✓ | `"XMLHttpRequest"` (+3 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._ga` | ✓ | `req:POST /accountservice/ws/{}#2:cookie._ga` (+30 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_56EMNRF2S2` | ⚠ explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay | `cookieJar:_ga_56EMNRF2S2` — cookie set by page JavaScript (document.cookie) | derived | core.explain.cookiejar | 11 | 11 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:POST /accountservice/ws/{}#2:cookie._ga_TBPYED8WSW` (+30 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._gat` | ✓ | `"1"` (+36 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._gid` | ✓ | `req:POST /accountservice/ws/{}#2:cookie._gid` (+30 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie.userCart` | ✓ | `"%7B%22userId%22%3A-1%2C%22productsInCart%22%3A%5B%5D%7D"` (+39 alt) | constant | core.explain.constant | 11 | 1 |
| `body` | ⚠ no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 11 | 11 |

### `GET /order/api/v1/carts/{}#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"order"` | constant | core.explain.constant | 11 | 1 |
| `path[1]` | ✓ | `"api"` (+3 alt) | constant | core.explain.constant | 11 | 1 |
| `path[2]` | ✓ | `"v1"` (+7 alt) | constant | core.explain.constant | 11 | 1 |
| `path[3]` | ✓ | `"carts"` | constant | core.explain.constant | 11 | 1 |
| `path[4]` | ✓ | `between(resp:POST /accountservice/ws/{}#3:raw; {"before":"<ns2:userId>","after":"<"})` — embedded value (+1 alt) | correlated | core.explain.correlate | 11 | 11 |
| `header.authorization` | ⚠ no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 11 | 11 |
| `cookie._ga` | ✓ | `req:POST /accountservice/ws/{}#3:cookie._ga` (+31 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_56EMNRF2S2` | ⚠ explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay | `cookieJar:_ga_56EMNRF2S2` — cookie set by page JavaScript (document.cookie) | derived | core.explain.cookiejar | 11 | 11 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:POST /accountservice/ws/{}#3:cookie._ga_TBPYED8WSW` (+31 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._gat` | ✓ | `"1"` (+37 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._gid` | ✓ | `req:POST /accountservice/ws/{}#3:cookie._gid` (+31 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie.userCart` | ✓ | `"%7B%22userId%22%3A-1%2C%22productsInCart%22%3A%5B%5D%7D"` (+40 alt) | constant | core.explain.constant | 11 | 1 |

### `POST /accountservice/ws/{}#4`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"accountservice"` (+20 alt) | constant | core.explain.constant | 11 | 1 |
| `path[1]` | ✓ | `"ws"` (+4 alt) | constant | core.explain.constant | 11 | 1 |
| `path[2]` | ✓ | `"AccountLogoutRequest"` | constant | core.explain.constant | 11 | 1 |
| `header.content-type` | ✓ | `"text/xml; charset=UTF-8"` (+4 alt) | constant | core.explain.constant | 11 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+9 alt) | constant | core.explain.baseurl | 11 | 1 |
| `header.soapaction` | ✓ | `"com.advantage.online.store.accountserviceAccountLogoutReq..."` (+4 alt) | constant | core.explain.constant | 11 | 1 |
| `header.x-requested-with` | ✓ | `"XMLHttpRequest"` (+4 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._ga` | ✓ | `req:GET /order/api/v1/carts/{}#0:cookie._ga` (+32 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:GET /order/api/v1/carts/{}#0:cookie._ga_56EMNRF2S2` (+1 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:GET /order/api/v1/carts/{}#0:cookie._ga_TBPYED8WSW` (+32 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._gat` | ✓ | `"1"` (+38 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._gid` | ✓ | `req:GET /order/api/v1/carts/{}#0:cookie._gid` (+32 alt) | correlated | core.explain.correlate | 11 | 11 |
| `body` | ⚠ no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 11 | 11 |

### `POST /accountservice/ws/{}#5`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"accountservice"` (+24 alt) | constant | core.explain.constant | 11 | 1 |
| `path[1]` | ✓ | `"ws"` (+5 alt) | constant | core.explain.constant | 11 | 1 |
| `path[2]` | ✓ | `"AccountLoginRequest"` (+3 alt) | constant | core.explain.constant | 11 | 1 |
| `header.content-type` | ✓ | `"text/xml; charset=UTF-8"` (+5 alt) | constant | core.explain.constant | 11 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+10 alt) | constant | core.explain.baseurl | 11 | 1 |
| `header.soapaction` | ✓ | `"com.advantage.online.store.accountserviceAccountLoginRequest"` (+7 alt) | constant | core.explain.constant | 11 | 1 |
| `header.x-requested-with` | ✓ | `"XMLHttpRequest"` (+5 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._ga` | ✓ | `req:POST /accountservice/ws/{}#4:cookie._ga` (+33 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:POST /accountservice/ws/{}#4:cookie._ga_56EMNRF2S2` (+2 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:POST /accountservice/ws/{}#4:cookie._ga_TBPYED8WSW` (+33 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._gat` | ✓ | `"1"` (+39 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._gid` | ✓ | `req:POST /accountservice/ws/{}#4:cookie._gid` (+33 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie.userCart` | ✓ | `"%7B%22userId%22%3A-1%2C%22productsInCart%22%3A%5B%5D%7D"` (+41 alt) | constant | core.explain.constant | 11 | 1 |
| `body` | ⚠ no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 11 | 11 |

### `GET /order/api/v1/carts/{}#1`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"order"` (+1 alt) | constant | core.explain.constant | 11 | 1 |
| `path[1]` | ✓ | `"api"` (+4 alt) | constant | core.explain.constant | 11 | 1 |
| `path[2]` | ✓ | `"v1"` (+8 alt) | constant | core.explain.constant | 11 | 1 |
| `path[3]` | ✓ | `"carts"` (+1 alt) | constant | core.explain.constant | 11 | 1 |
| `path[4]` | ✓ | `resp:GET /order/api/v1/carts/{}#0:body$.userId` (+6 alt) | correlated | core.explain.correlate | 11 | 11 |
| `header.authorization` | ✓ | `req:GET /order/api/v1/carts/{}#0:header.authorization` (+1 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga` | ✓ | `req:POST /accountservice/ws/{}#5:cookie._ga` (+34 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_56EMNRF2S2` | ⚠ explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay | `cookieJar:_ga_56EMNRF2S2` — cookie set by page JavaScript (document.cookie) | derived | core.explain.cookiejar | 11 | 11 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:POST /accountservice/ws/{}#5:cookie._ga_TBPYED8WSW` (+34 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._gat` | ✓ | `"1"` (+40 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._gid` | ✓ | `req:POST /accountservice/ws/{}#5:cookie._gid` (+34 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie.JSESSIONID` | ✓ | `cookieJar:JSESSIONID` (+2 alt) | cookie | core.explain.cookiejar | 11 | 11 |
| `cookie.userCart` | ✓ | `"%7B%22userId%22%3A-1%2C%22productsInCart%22%3A%5B%5D%7D"` (+42 alt) | constant | core.explain.constant | 11 | 1 |

### `POST /accountservice/ws/{}#6`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"accountservice"` (+28 alt) | constant | core.explain.constant | 11 | 1 |
| `path[1]` | ✓ | `"ws"` (+6 alt) | constant | core.explain.constant | 11 | 1 |
| `path[2]` | ⚠ no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 11 | 2 |
| `header.content-type` | ✓ | `"text/xml; charset=UTF-8"` (+6 alt) | constant | core.explain.constant | 11 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+11 alt) | constant | core.explain.baseurl | 11 | 1 |
| `header.soapaction` | ⚠ no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 11 | 2 |
| `header.x-requested-with` | ✓ | `"XMLHttpRequest"` (+6 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._ga` | ✓ | `req:POST /accountservice/ws/{}#5:cookie._ga` (+34 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_56EMNRF2S2` | ⚠ explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay | `cookieJar:_ga_56EMNRF2S2` — cookie set by page JavaScript (document.cookie) | derived | core.explain.cookiejar | 11 | 11 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:POST /accountservice/ws/{}#5:cookie._ga_TBPYED8WSW` (+34 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._gat` | ✓ | `"1"` (+40 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._gid` | ✓ | `req:POST /accountservice/ws/{}#5:cookie._gid` (+34 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie.userCart` | ✓ | `"%7B%22userId%22%3A-1%2C%22productsInCart%22%3A%5B%5D%7D"` — optional: present in 5/11 runs (+42 alt) | constant | core.explain.constant | 5 | 1 |
| `body` | ⚠ no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 11 | 11 |

### `POST /accountservice/ws/{}#7`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"accountservice"` (+31 alt) | constant | core.explain.constant | 11 | 1 |
| `path[1]` | ✓ | `"ws"` (+7 alt) | constant | core.explain.constant | 11 | 1 |
| `path[2]` | ⚠ no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 11 | 2 |
| `header.content-type` | ✓ | `"text/xml; charset=UTF-8"` (+7 alt) | constant | core.explain.constant | 11 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+12 alt) | constant | core.explain.baseurl | 11 | 1 |
| `header.soapaction` | ⚠ no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 11 | 2 |
| `header.x-requested-with` | ✓ | `"XMLHttpRequest"` (+7 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._ga` | ✓ | `req:POST /accountservice/ws/{}#6:cookie._ga` (+36 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:GET /order/api/v1/carts/{}#1:cookie._ga_56EMNRF2S2` (+1 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:POST /accountservice/ws/{}#6:cookie._ga_TBPYED8WSW` (+36 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._gat` | ✓ | `"1"` (+42 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._gid` | ✓ | `req:POST /accountservice/ws/{}#6:cookie._gid` (+36 alt) | correlated | core.explain.correlate | 11 | 11 |
| `body` | ⚠ no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 11 | 11 |

### `POST /accountservice/ws/{}#8`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"accountservice"` (+35 alt) | constant | core.explain.constant | 11 | 1 |
| `path[1]` | ✓ | `"ws"` (+8 alt) | constant | core.explain.constant | 11 | 1 |
| `path[2]` | ⚠ no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 11 | 2 |
| `header.content-type` | ✓ | `"text/xml; charset=UTF-8"` (+8 alt) | constant | core.explain.constant | 11 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+13 alt) | constant | core.explain.baseurl | 11 | 1 |
| `header.soapaction` | ⚠ no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 11 | 2 |
| `header.x-requested-with` | ✓ | `"XMLHttpRequest"` (+8 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._ga` | ✓ | `req:POST /accountservice/ws/{}#7:cookie._ga` (+37 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:POST /accountservice/ws/{}#7:cookie._ga_56EMNRF2S2` (+2 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:POST /accountservice/ws/{}#7:cookie._ga_TBPYED8WSW` (+37 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._gat` | ✓ | `"1"` (+43 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._gid` | ✓ | `req:POST /accountservice/ws/{}#7:cookie._gid` (+37 alt) | correlated | core.explain.correlate | 11 | 11 |
| `body` | ⚠ no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 11 | 11 |

### `GET /app/account/views/myAccount-page.html#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"app"` (+3 alt) | constant | core.explain.constant | 11 | 1 |
| `path[1]` | ✓ | `"account"` (+34 alt) | constant | core.explain.constant | 11 | 1 |
| `path[2]` | ✓ | `"views"` (+2 alt) | constant | core.explain.constant | 11 | 1 |
| `path[3]` | ✓ | `"myAccount-page.html"` | constant | core.explain.constant | 11 | 1 |
| `cookie._ga` | ✓ | `req:POST /accountservice/ws/{}#8:cookie._ga` (+38 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:POST /accountservice/ws/{}#8:cookie._ga_56EMNRF2S2` (+3 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:POST /accountservice/ws/{}#8:cookie._ga_TBPYED8WSW` (+38 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._gat` | ✓ | `"1"` (+44 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._gid` | ✓ | `req:POST /accountservice/ws/{}#8:cookie._gid` (+38 alt) | correlated | core.explain.correlate | 11 | 11 |

### `POST /accountservice/ws/{}#9`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"accountservice"` (+39 alt) | constant | core.explain.constant | 11 | 1 |
| `path[1]` | ✓ | `"ws"` (+9 alt) | constant | core.explain.constant | 11 | 1 |
| `path[2]` | ⚠ no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 11 | 2 |
| `header.content-type` | ✓ | `"text/xml; charset=UTF-8"` (+9 alt) | constant | core.explain.constant | 11 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+14 alt) | constant | core.explain.baseurl | 11 | 1 |
| `header.soapaction` | ✓ | `first("com.advantage.online.store." + req:GET /app/account/views/myAccount-page.html#0:path[1] + "serviceGetAccountByIdNewRequest" \| "com.advantage.online.store." + req:POST /accountservice/ws/{}#8:path[0] + "GetAccountPaymentPreferencesRequest")` — source depends on the path taken | transformed | core.explain.correlate | 11 | 2 |
| `header.x-requested-with` | ✓ | `"XMLHttpRequest"` (+9 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._ga` | ✓ | `req:POST /accountservice/ws/{}#8:cookie._ga` (+38 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_56EMNRF2S2` | ⚠ explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay | `cookieJar:_ga_56EMNRF2S2` — cookie set by page JavaScript (document.cookie) | derived | core.explain.cookiejar | 11 | 11 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:POST /accountservice/ws/{}#8:cookie._ga_TBPYED8WSW` (+38 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._gat` | ✓ | `"1"` (+44 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._gid` | ✓ | `req:POST /accountservice/ws/{}#8:cookie._gid` (+38 alt) | correlated | core.explain.correlate | 11 | 11 |
| `body` | ⚠ no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 11 | 11 |

### `GET /app/account/views/accountDetails-page.html#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"app"` (+4 alt) | constant | core.explain.constant | 11 | 1 |
| `path[1]` | ✓ | `"account"` (+40 alt) | constant | core.explain.constant | 11 | 1 |
| `path[2]` | ✓ | `"views"` (+3 alt) | constant | core.explain.constant | 11 | 1 |
| `path[3]` | ✓ | `"accountDetails-page.html"` (+1 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._ga` | ✓ | `req:POST /accountservice/ws/{}#9:cookie._ga` (+43 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:GET /css/images/SafePay.png#0:cookie._ga_56EMNRF2S2` (+3 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:POST /accountservice/ws/{}#9:cookie._ga_TBPYED8WSW` (+43 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._gat` | ✓ | `"1"` (+49 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._gid` | ✓ | `req:POST /accountservice/ws/{}#9:cookie._gid` (+43 alt) | correlated | core.explain.correlate | 11 | 11 |

### `POST /accountservice/ws/{}#10`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"accountservice"` (+44 alt) | constant | core.explain.constant | 11 | 1 |
| `path[1]` | ✓ | `"ws"` (+10 alt) | constant | core.explain.constant | 11 | 1 |
| `path[2]` | ⚠ no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 11 | 2 |
| `header.content-type` | ✓ | `"text/xml; charset=UTF-8"` (+10 alt) | constant | core.explain.constant | 11 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+15 alt) | constant | core.explain.baseurl | 11 | 1 |
| `header.soapaction` | ✓ | `first("com.advantage.online.store." + req:GET /app/account/views/accountDetails-page.html#0:path[1] + "serviceAccountUpdateRequest" \| req:POST /accountservice/ws/{}#7:header.soapaction)` — source depends on the path taken | correlated | core.explain.correlate | 11 | 2 |
| `header.x-requested-with` | ✓ | `"XMLHttpRequest"` (+10 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._ga` | ✓ | `req:POST /accountservice/ws/{}#9:cookie._ga` (+43 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_56EMNRF2S2` | ⚠ explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay | `cookieJar:_ga_56EMNRF2S2` — cookie set by page JavaScript (document.cookie) | derived | core.explain.cookiejar | 11 | 11 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:POST /accountservice/ws/{}#9:cookie._ga_TBPYED8WSW` (+43 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._gat` | ✓ | `"1"` (+49 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._gid` | ✓ | `req:POST /accountservice/ws/{}#9:cookie._gid` (+43 alt) | correlated | core.explain.correlate | 11 | 11 |
| `body` | ⚠ no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 11 | 11 |

### `POST /accountservice/ws/{}#11`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"accountservice"` (+48 alt) | constant | core.explain.constant | 11 | 1 |
| `path[1]` | ✓ | `"ws"` (+11 alt) | constant | core.explain.constant | 11 | 1 |
| `path[2]` | ⚠ no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 11 | 2 |
| `header.content-type` | ✓ | `"text/xml; charset=UTF-8"` (+11 alt) | constant | core.explain.constant | 11 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+16 alt) | constant | core.explain.baseurl | 11 | 1 |
| `header.soapaction` | ⚠ no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 11 | 2 |
| `header.x-requested-with` | ✓ | `"XMLHttpRequest"` (+11 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._ga` | ✓ | `req:POST /accountservice/ws/{}#10:cookie._ga` (+45 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_56EMNRF2S2` | ⚠ explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay | `cookieJar:_ga_56EMNRF2S2` — cookie set by page JavaScript (document.cookie) | derived | core.explain.cookiejar | 11 | 11 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:POST /accountservice/ws/{}#10:cookie._ga_TBPYED8WSW` (+45 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._gat` | ✓ | `"1"` (+51 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._gid` | ✓ | `req:POST /accountservice/ws/{}#10:cookie._gid` (+45 alt) | correlated | core.explain.correlate | 11 | 11 |
| `body` | ⚠ no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 11 | 11 |

### `POST /accountservice/ws/{}#12`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"accountservice"` (+51 alt) | constant | core.explain.constant | 11 | 1 |
| `path[1]` | ✓ | `"ws"` (+12 alt) | constant | core.explain.constant | 11 | 1 |
| `path[2]` | ✓ | `req:POST /accountservice/ws/{}#7:path[2]` (+2 alt) | correlated | core.explain.correlate | 11 | 2 |
| `header.content-type` | ✓ | `"text/xml; charset=UTF-8"` (+12 alt) | constant | core.explain.constant | 11 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+17 alt) | constant | core.explain.baseurl | 11 | 1 |
| `header.soapaction` | ✓ | `req:POST /accountservice/ws/{}#7:header.soapaction` (+1 alt) | correlated | core.explain.correlate | 11 | 2 |
| `header.x-requested-with` | ✓ | `"XMLHttpRequest"` (+12 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._ga` | ✓ | `req:POST /accountservice/ws/{}#11:cookie._ga` (+46 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:POST /accountservice/ws/{}#11:cookie._ga_56EMNRF2S2` (+1 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:POST /accountservice/ws/{}#11:cookie._ga_TBPYED8WSW` (+46 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._gat` | ✓ | `"1"` (+52 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._gid` | ✓ | `req:POST /accountservice/ws/{}#11:cookie._gid` (+46 alt) | correlated | core.explain.correlate | 11 | 11 |
| `body` | ✓ | `req:POST /accountservice/ws/{}#7:body` | correlated | core.explain.correlate | 11 | 11 |

### `POST /accountservice/ws/{}#13`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"accountservice"` (+55 alt) | constant | core.explain.constant | 11 | 1 |
| `path[1]` | ✓ | `"ws"` (+13 alt) | constant | core.explain.constant | 11 | 1 |
| `path[2]` | ✓ | `req:POST /accountservice/ws/{}#8:path[2]` (+2 alt) | correlated | core.explain.correlate | 11 | 2 |
| `header.content-type` | ✓ | `"text/xml; charset=UTF-8"` (+13 alt) | constant | core.explain.constant | 11 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+18 alt) | constant | core.explain.baseurl | 11 | 1 |
| `header.soapaction` | ✓ | `req:POST /accountservice/ws/{}#8:header.soapaction` (+1 alt) | correlated | core.explain.correlate | 11 | 2 |
| `header.x-requested-with` | ✓ | `"XMLHttpRequest"` (+13 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._ga` | ✓ | `req:POST /accountservice/ws/{}#12:cookie._ga` (+47 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:POST /accountservice/ws/{}#12:cookie._ga_56EMNRF2S2` (+2 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:POST /accountservice/ws/{}#12:cookie._ga_TBPYED8WSW` (+47 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._gat` | ✓ | `"1"` (+53 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._gid` | ✓ | `req:POST /accountservice/ws/{}#12:cookie._gid` (+47 alt) | correlated | core.explain.correlate | 11 | 11 |
| `body` | ✓ | `req:POST /accountservice/ws/{}#8:body` | correlated | core.explain.correlate | 11 | 11 |

### `POST /accountservice/ws/{}#14`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"accountservice"` (+59 alt) | constant | core.explain.constant | 11 | 1 |
| `path[1]` | ✓ | `"ws"` (+14 alt) | constant | core.explain.constant | 11 | 1 |
| `path[2]` | ⚠ no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 11 | 2 |
| `header.content-type` | ✓ | `"text/xml; charset=UTF-8"` (+14 alt) | constant | core.explain.constant | 11 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+19 alt) | constant | core.explain.baseurl | 11 | 1 |
| `header.soapaction` | ⚠ no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 11 | 2 |
| `header.x-requested-with` | ✓ | `"XMLHttpRequest"` (+14 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._ga` | ✓ | `req:POST /accountservice/ws/{}#13:cookie._ga` (+48 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_56EMNRF2S2` | ⚠ explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay | `cookieJar:_ga_56EMNRF2S2` — cookie set by page JavaScript (document.cookie) | derived | core.explain.cookiejar | 11 | 11 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:POST /accountservice/ws/{}#13:cookie._ga_TBPYED8WSW` (+48 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._gat` | ✓ | `"1"` (+54 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._gid` | ✓ | `req:POST /accountservice/ws/{}#13:cookie._gid` (+48 alt) | correlated | core.explain.correlate | 11 | 11 |
| `body` | ⚠ no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 11 | 11 |

### `POST /accountservice/ws/{}#15`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"accountservice"` (+66 alt) | constant | core.explain.constant | 5 | 1 |
| `path[1]` | ✓ | `"ws"` (+15 alt) | constant | core.explain.constant | 5 | 1 |
| `path[2]` | ✓ | `"AccountLogoutRequest"` (+3 alt) | constant | core.explain.constant | 5 | 1 |
| `header.content-type` | ✓ | `"text/xml; charset=UTF-8"` (+15 alt) | constant | core.explain.constant | 5 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+20 alt) | constant | core.explain.baseurl | 5 | 1 |
| `header.soapaction` | ✓ | `"com.advantage.online.store.accountserviceAccountLogoutReq..."` (+19 alt) | constant | core.explain.constant | 5 | 1 |
| `header.x-requested-with` | ✓ | `"XMLHttpRequest"` (+15 alt) | constant | core.explain.constant | 5 | 1 |
| `cookie._ga` | ✓ | `req:POST /accountservice/ws/{}#14:cookie._ga` (+49 alt) | correlated | core.explain.correlate | 5 | 5 |
| `cookie._ga_56EMNRF2S2` | ⚠ explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay | `cookieJar:_ga_56EMNRF2S2` — cookie set by page JavaScript (document.cookie) | derived | core.explain.cookiejar | 5 | 5 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:POST /accountservice/ws/{}#14:cookie._ga_TBPYED8WSW` (+49 alt) | correlated | core.explain.correlate | 5 | 5 |
| `cookie._gat` | ✓ | `"1"` (+55 alt) | constant | core.explain.constant | 5 | 1 |
| `cookie._gid` | ✓ | `req:POST /accountservice/ws/{}#14:cookie._gid` (+49 alt) | correlated | core.explain.correlate | 5 | 5 |
| `body` | ✓ | `req:POST /accountservice/ws/{}#4:body` | correlated | core.explain.correlate | 5 | 5 |

### Outcomes (UI assertions → API assertions)

| Outcome | Status | Source |
|---|---|---|
| accountCity | flagged | matches only the test's own input or request (input.city) — not traced to any response; the app keeps client-side state (localStorage/sessionStorage writes captured), so this result may never reach the server |
| accountCountry | flagged | matches only the test's own input or request (input.country) — not traced to any response; the app keeps client-side state (localStorage/sessionStorage writes captured), so this result may never reach the server |
| accountName | flagged | no heuristic explains it (unexplained) · the app keeps client-side state (storage writes captured): this result may be computed in the browser only |
| loggedInUser | flagged | matches only the test's own input or request (between(req:POST /accountservice/ws/{}#5:body; {"before":"><loginUser>","after":"<"})) — not traced to any response; the app keeps client-side state (localStorage/sessionStorage writes captured), so this result may never reach the server |
| loginError | settled | `between(resp:POST /accountservice/ws/{}#5:raw; {"before":"<ns2:reason>","after":"<"})` |
| registeredUser | flagged | matches only the test's own input or request (between(req:POST /accountservice/ws/{}#3:body; {"before":"ice\"><email>","after":"@"})) — not traced to any response; the app keeps client-side state (localStorage/sessionStorage writes captured), so this result may never reach the server |
| updatedCity | flagged | matches only the test's own input or request (input.newCity) — not traced to any response; the app keeps client-side state (localStorage/sessionStorage writes captured), so this result may never reach the server |
| updatedCountry | settled | `first(between(resp:POST /accountservice/ws/{}#11:raw; {"before":"countryName>","after":"<"}) | input.newCountry)` |
| updatedName | flagged | no heuristic explains it (unexplained) · the app keeps client-side state (storage writes captured): this result may be computed in the browser only |
| updatedPhone | flagged | matches only the test's own input or request (input.newPhone) — not traced to any response; the app keeps client-side state (localStorage/sessionStorage writes captured), so this result may never reach the server |

### Not replayed

| Request | Reason | Count |
|---|---|---|
| `GET /css/main.min.css#0` | static asset (stylesheet) [core.request.static] | 11 |
| `GET https://www.googletagmanager.com/gtag/js#0` | static asset (script) [core.request.static] | 11 |
| `GET /css/images/Down_arrow.svg#0` | static asset (image) [core.request.static] | 11 |
| `GET /vendor/requirejs/require.js#0` | static asset (script) [core.request.static] | 11 |
| `GET /main.min.js#0` | static asset (script) [core.request.static] | 11 |
| `GET https://www.google-analytics.com/analytics.js#0` | static asset (script) [core.request.static] | 11 |
| `GET /css/fonts/roboto_regular_macroman/Roboto-Regular-webfont.woff#0` | static asset (font) [core.request.static] | 11 |
| `GET /css/fonts/roboto_medium_macroman/Roboto-Medium-webfont.woff#0` | static asset (font) [core.request.static] | 11 |
| `GET /css/fonts/roboto_light_macroman/Roboto-Light-webfont.woff#0` | static asset (font) [core.request.static] | 11 |
| `GET /css/images/logo.png#0` | static asset (image) [core.request.static] | 11 |
| `GET /css/images/closeDark.png#0` | static asset (image) [core.request.static] | 11 |
| `POST https://www.google-analytics.com/g/collect#0` | telemetry (known vendor host) [core.request.telemetry] | 11 |
| `POST https://www.google-analytics.com/j/collect#0` | telemetry (known vendor host) [core.request.telemetry] | 11 |
| `GET https://www.googletagmanager.com/gtag/js#1` | static asset (script) [core.request.static] | 11 |
| `POST https://analytics.google.com/g/collect#0` | telemetry (known vendor host) [core.request.telemetry] | 11 |
| `POST https://stats.g.doubleclick.net/g/collect#0` | telemetry (beacon/ping) [core.request.telemetry] | 11 |
| `GET /css/images/arrow_right.png#0` | static asset (image) [core.request.static] | 11 |
| `GET /css/fonts/roboto_bold_macroman/Roboto-Bold-webfont.woff#0` | static asset (font) [core.request.static] | 11 |
| `GET /css/fonts/roboto_thin_macroman/Roboto-Thin-webfont.woff#0` | static asset (font) [core.request.static] | 11 |
| `GET /catalog/fetchImage#0` | static asset (image) [core.request.static] | 11 |
| `GET /catalog/fetchImage#1` | static asset (image) [core.request.static] | 11 |
| `GET /catalog/fetchImage#2` | static asset (image) [core.request.static] | 11 |
| `GET /catalog/fetchImage#3` | static asset (image) [core.request.static] | 11 |
| `GET /catalog/fetchImage#4` | static asset (image) [core.request.static] | 11 |
| `GET /css/images/Special-offer.jpg#0` | static asset (image) [core.request.static] | 11 |
| `GET /css/images/chat_logo.png#0` | static asset (image) [core.request.static] | 11 |
| `GET /css/images/GoUp.png#0` | static asset (image) [core.request.static] | 11 |
| `GET /css/images/facebook.png#0` | static asset (image) [core.request.static] | 11 |
| `GET /css/images/twitter.png#0` | static asset (image) [core.request.static] | 11 |
| `GET /css/images/linkedin.png#0` | static asset (image) [core.request.static] | 11 |
| `GET /css/images/Banner1.jpg#0` | static asset (image) [core.request.static] | 11 |
| `GET /css/images/Banner2.jpg#0` | static asset (image) [core.request.static] | 11 |
| `GET /css/images/Banner3.jpg#0` | static asset (image) [core.request.static] | 11 |
| `GET /css/images/Popular-item3.jpg#0` | static asset (image) [core.request.static] | 11 |
| `GET /css/images/Popular-item2.jpg#0` | static asset (image) [core.request.static] | 11 |
| `GET /css/images/Popular-item1.jpg#0` | static asset (image) [core.request.static] | 11 |
| `GET /css/images/FacebookLogo.png#0` | static asset (image) [core.request.static] | 11 |
| `POST https://analytics.google.com/g/collect#1` | telemetry (known vendor host) [core.request.telemetry] | 11 |
| `POST https://analytics.google.com/g/collect#2` | telemetry (known vendor host) [core.request.telemetry] | 11 |
| `POST https://analytics.google.com/g/collect#3` | telemetry (known vendor host) [core.request.telemetry] | 11 |
| `GET /css/images/Bell.png#0` | static asset (image) [core.request.static] | 11 |
| `GET /css/images/Check.png#0` | static asset (image) [core.request.static] | 11 |
| `POST https://www.google-analytics.com/g/collect#1` | telemetry (known vendor host) [core.request.telemetry] | 11 |
| `GET /css/images/User.jpg#0` | static asset (image) [core.request.static] | 11 |
| `GET /css/images/Master_credit.png#0` | static asset (image) [core.request.static] | 11 |
| `GET /css/images/SafePay.png#0` | static asset (image) [core.request.static] | 11 |
| `POST https://analytics.google.com/g/collect#4` | telemetry (known vendor host) [core.request.telemetry] | 11 |

## Residue (needs a heuristic, more grid rows, or an operator decision)

- **run** `run|account-account-A06-es-wrong-country-change-repeat1` — run account-account-A06-es-wrong-country-change-repeat1 has status failed; excluded
- **run** `run|purchase-purchase-P01-us-safepay-speaker` — run purchase-purchase-P01-us-safepay-speaker has status failed; excluded
- **run** `run|purchase-purchase-P01-us-safepay-speaker-repeat1` — run purchase-purchase-P01-us-safepay-speaker-repeat1 has status failed; excluded
- **run** `run|purchase-purchase-P02-de-safepay-mouse-nosave` — run purchase-purchase-P02-de-safepay-mouse-nosave has status failed; excluded
- **run** `run|purchase-purchase-P02-de-safepay-mouse-nosave-repeat1` — run purchase-purchase-P02-de-safepay-mouse-nosave-repeat1 has status failed; excluded
- **run** `run|purchase-purchase-P03-uk-mastercredit-tablet` — run purchase-purchase-P03-uk-mastercredit-tablet has status failed; excluded
- **run** `run|purchase-purchase-P03-uk-mastercredit-tablet-repeat1` — run purchase-purchase-P03-uk-mastercredit-tablet-repeat1 has status failed; excluded
- **run** `run|purchase-purchase-P04-ca-mastercredit-speaker` — run purchase-purchase-P04-ca-mastercredit-speaker has status failed; excluded
- **run** `run|purchase-purchase-P04-ca-mastercredit-speaker-repeat1` — run purchase-purchase-P04-ca-mastercredit-speaker-repeat1 has status failed; excluded
- **run** `run|purchase-purchase-P05-us-safepay-headset-qty4` — run purchase-purchase-P05-us-safepay-headset-qty4 has status failed; excluded
- **run** `run|purchase-purchase-P05-us-safepay-headset-qty4-repeat1` — run purchase-purchase-P05-us-safepay-headset-qty4-repeat1 has status failed; excluded
- **run** `run|purchase-purchase-P06-au-mastercredit-mouse` — run purchase-purchase-P06-au-mastercredit-mouse has status failed; excluded
- **run** `run|purchase-purchase-P06-au-mastercredit-mouse-repeat1` — run purchase-purchase-P06-au-mastercredit-mouse-repeat1 has status failed; excluded
- **run** `run|purchase-purchase-P07-fr-safepay-laptop` — run purchase-purchase-P07-fr-safepay-laptop has status failed; excluded
- **run** `run|purchase-purchase-P07-fr-safepay-laptop-repeat1` — run purchase-purchase-P07-fr-safepay-laptop-repeat1 has status failed; excluded
- **run** `run|purchase-purchase-P08-jp-mastercredit-speaker-qty3` — run purchase-purchase-P08-jp-mastercredit-speaker-qty3 has status failed; excluded
- **run** `run|purchase-purchase-P08-jp-mastercredit-speaker-qty3-repeat1` — run purchase-purchase-P08-jp-mastercredit-speaker-qty3-repeat1 has status failed; excluded
- **field** `account {row}|POST /accountservice/ws/{}#0|cookie._ga` — explained only by client-side state (cookieJar:_ga); not reproducible in API replay · samples: `GA1.1.409152585.1795552391`, `GA1.1.1590253983.1795552821`, `GA1.1.565245889.1795552834`, `GA1.1.130489611.1795552416`
- **field** `account {row}|POST /accountservice/ws/{}#0|cookie._ga_TBPYED8WSW` — explained only by client-side state (cookieJar:_ga_TBPYED8WSW); not reproducible in API replay · samples: `GS2.1.s1795552391$o1$g0$t1795552391$j60$l0$h0`, `GS2.1.s1795552820$o1$g0$t1795552820$j60$l0$h0`, `GS2.1.s1795552833$o1$g0$t1795552833$j60$l0$h0`, `GS2.1.s1795552416$o1$g0$t1795552416$j60$l0$h0`
- **field** `account {row}|GET /catalog/api/v1/categories#0|cookie._ga` — explained only by client-side state (cookieJar:_ga); not reproducible in API replay · samples: `GA1.2.409152585.1795552391`, `GA1.2.1590253983.1795552821`, `GA1.2.37220242.1795552404`, `GA1.2.565245889.1795552834`
- **field** `account {row}|GET /catalog/api/v1/categories#0|cookie._ga_TBPYED8WSW` — explained only by client-side state (cookieJar:_ga_TBPYED8WSW); not reproducible in API replay · samples: `GS2.1.s1795552391$o1$g0$t1795552391$j60$l0$h0`, `GS2.1.s1795552820$o1$g0$t1795552820$j60$l0$h0`, `GS2.1.s1795552404$o1$g0$t1795552404$j60$l0$h0`, `GS2.1.s1795552833$o1$g0$t1795552833$j60$l0$h0`
- **field** `account {row}|GET /catalog/api/v1/categories#0|cookie._gid` — explained only by client-side state (cookieJar:_gid); not reproducible in API replay · samples: `GA1.2.1008987946.1795552391`, `GA1.2.1207455417.1795552821`, `GA1.2.53788439.1795552404`, `GA1.2.1413009051.1795552834`
- **field** `account {row}|GET /catalog/api/v1/deals/search#0|cookie._ga_56EMNRF2S2` — explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay · samples: `GS2.2.s1795552391$o1$g0$t1795552391$j60$l0$h0`, `GS2.2.s1795552820$o1$g0$t1795552820$j60$l0$h0`, `GS2.2.s1795552404$o1$g0$t1795552404$j60$l0$h0`, `GS2.2.s1795552834$o1$g0$t1795552834$j60$l0$h0`
- **field** `account {row}|POST /accountservice/ws/{}#1|cookie._ga_56EMNRF2S2` — explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay · samples: `GS2.2.s1795552391$o1$g1$t1795552394$j57$l0$h0`, `GS2.2.s1795552820$o1$g1$t1795552824$j56$l0$h0`, `GS2.2.s1795552404$o1$g1$t1795552407$j57$l0$h0`, `GS2.2.s1795552834$o1$g1$t1795552837$j57$l0$h0`
- **field** `account {row}|POST /accountservice/ws/{}#2|body` — no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`
- **field** `account {row}|POST /accountservice/ws/{}#3|cookie._ga_56EMNRF2S2` — explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay · samples: `GS2.2.s1795552391$o1$g1$t1795552396$j55$l0$h0`, `GS2.2.s1795552820$o1$g1$t1795552825$j55$l0$h0`, `GS2.2.s1795552404$o1$g1$t1795552409$j55$l0$h0`, `GS2.2.s1795552834$o1$g1$t1795552838$j56$l0$h0`
- **field** `account {row}|POST /accountservice/ws/{}#3|body` — no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`
- **field** `account {row}|GET /order/api/v1/carts/{}#0|header.authorization` — no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `Basic YW9zYXY1ajdqODFrOkFjY3QxUGFzcw==`, `Basic YW9zYXY1c2V4dndwOkFjY3QxUGFzcw==`, `Basic YW9zYXY1amh0aTQwOkJlcmwxblB3`, `Basic YW9zYXY1c3BiOHZ1OkJlcmwxblB3`
- **field** `account {row}|GET /order/api/v1/carts/{}#0|cookie._ga_56EMNRF2S2` — explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay · samples: `GS2.2.s1795552391$o1$g1$t1795552396$j55$l0$h0`, `GS2.2.s1795552820$o1$g1$t1795552826$j54$l0$h0`, `GS2.2.s1795552404$o1$g1$t1795552409$j55$l0$h0`, `GS2.2.s1795552834$o1$g1$t1795552838$j56$l0$h0`
- **field** `account {row}|POST /accountservice/ws/{}#4|body` — no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`
- **field** `account {row}|POST /accountservice/ws/{}#5|body` — no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`
- **field** `account {row}|GET /order/api/v1/carts/{}#1|cookie._ga_56EMNRF2S2` — explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay · samples: `GS2.2.s1795552391$o1$g1$t1795552399$j52$l0$h0`, `GS2.2.s1795552820$o1$g1$t1795552829$j51$l0$h0`, `GS2.2.s1795552404$o1$g1$t1795552412$j52$l0$h0`, `GS2.2.s1795552834$o1$g1$t1795552842$j52$l0$h0`
- **field** `account {row}|POST /accountservice/ws/{}#6|path[2]` — no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `GetAccountByIdNewRequest`, `AccountLoginRequest`
- **field** `account {row}|POST /accountservice/ws/{}#6|header.soapaction` — no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `com.advantage.online.store.accountserviceGetAcc…`, `com.advantage.online.store.accountserviceAccoun…`
- **field** `account {row}|POST /accountservice/ws/{}#6|cookie._ga_56EMNRF2S2` — explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay · samples: `GS2.2.s1795552391$o1$g1$t1795552399$j52$l0$h0`, `GS2.2.s1795552820$o1$g1$t1795552829$j51$l0$h0`, `GS2.2.s1795552404$o1$g1$t1795552409$j55$l0$h0`, `GS2.2.s1795552834$o1$g1$t1795552838$j56$l0$h0`
- **field** `account {row}|POST /accountservice/ws/{}#6|body` — no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`
- **field** `account {row}|POST /accountservice/ws/{}#7|path[2]` — no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `GetAddressesByAccountIdRequest`, `GetAccountByIdNewRequest`
- **field** `account {row}|POST /accountservice/ws/{}#7|header.soapaction` — no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `com.advantage.online.store.accountserviceGetAdd…`, `com.advantage.online.store.accountserviceGetAcc…`
- **field** `account {row}|POST /accountservice/ws/{}#7|body` — no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`
- **field** `account {row}|POST /accountservice/ws/{}#8|path[2]` — no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `GetAccountPaymentPreferencesRequest`, `GetAddressesByAccountIdRequest`
- **field** `account {row}|POST /accountservice/ws/{}#8|header.soapaction` — no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `com.advantage.online.store.accountserviceGetAcc…`, `com.advantage.online.store.accountserviceGetAdd…`
- **field** `account {row}|POST /accountservice/ws/{}#8|body` — no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`
- **field** `account {row}|POST /accountservice/ws/{}#9|path[2]` — no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `GetAccountByIdNewRequest`, `GetAccountPaymentPreferencesRequest`
- **field** `account {row}|POST /accountservice/ws/{}#9|cookie._ga_56EMNRF2S2` — explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay · samples: `GS2.2.s1795552391$o1$g1$t1795552401$j50$l0$h0`, `GS2.2.s1795552820$o1$g1$t1795552830$j50$l0$h0`, `GS2.2.s1795552404$o1$g1$t1795552412$j52$l0$h0`, `GS2.2.s1795552834$o1$g1$t1795552842$j52$l0$h0`
- **field** `account {row}|POST /accountservice/ws/{}#9|body` — no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`
- **field** `account {row}|POST /accountservice/ws/{}#10|path[2]` — no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `AccountUpdateRequest`, `GetAccountByIdNewRequest`
- **field** `account {row}|POST /accountservice/ws/{}#10|cookie._ga_56EMNRF2S2` — explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay · samples: `GS2.2.s1795552391$o1$g1$t1795552401$j50$l0$h0`, `GS2.2.s1795552820$o1$g1$t1795552831$j49$l0$h0`, `GS2.2.s1795552404$o1$g1$t1795552414$j50$l0$h0`, `GS2.2.s1795552834$o1$g1$t1795552843$j51$l0$h0`
- **field** `account {row}|POST /accountservice/ws/{}#10|body` — no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`
- **field** `account {row}|POST /accountservice/ws/{}#11|path[2]` — no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `GetAccountByIdNewRequest`, `AccountUpdateRequest`
- **field** `account {row}|POST /accountservice/ws/{}#11|header.soapaction` — no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `com.advantage.online.store.accountserviceGetAcc…`, `com.advantage.online.store.accountserviceAccoun…`
- **field** `account {row}|POST /accountservice/ws/{}#11|cookie._ga_56EMNRF2S2` — explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay · samples: `GS2.2.s1795552391$o1$g1$t1795552401$j50$l0$h0`, `GS2.2.s1795552820$o1$g1$t1795552831$j49$l0$h0`, `GS2.2.s1795552404$o1$g1$t1795552414$j50$l0$h0`, `GS2.2.s1795552834$o1$g1$t1795552843$j51$l0$h0`
- **field** `account {row}|POST /accountservice/ws/{}#11|body` — no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`
- **field** `account {row}|POST /accountservice/ws/{}#14|path[2]` — no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `AccountLogoutRequest`, `GetAccountPaymentPreferencesRequest`
- **field** `account {row}|POST /accountservice/ws/{}#14|header.soapaction` — no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `com.advantage.online.store.accountserviceAccoun…`, `com.advantage.online.store.accountserviceGetAcc…`
- **field** `account {row}|POST /accountservice/ws/{}#14|cookie._ga_56EMNRF2S2` — explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay · samples: `GS2.2.s1795552391$o1$g1$t1795552402$j49$l0$h0`, `GS2.2.s1795552820$o1$g1$t1795552832$j48$l0$h0`, `GS2.2.s1795552404$o1$g1$t1795552414$j50$l0$h0`, `GS2.2.s1795552834$o1$g1$t1795552843$j51$l0$h0`
- **field** `account {row}|POST /accountservice/ws/{}#14|body` — no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`
- **field** `account {row}|POST /accountservice/ws/{}#15|cookie._ga_56EMNRF2S2` — explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay · samples: `GS2.2.s1795552404$o1$g1$t1795552415$j49$l0$h0`, `GS2.2.s1795552834$o1$g1$t1795552845$j49$l0$h0`, `GS2.2.s1795552427$o1$g1$t1795552437$j50$l0$h0`, `GS2.2.s1795552856$o1$g1$t1795552867$j49$l0$h0`
- **branch** `account {row}|POST /accountservice/ws/{}#15|<branch>` — 2 different conditions fit equally (input.allowOffers == "no" \| input.loginMode == "wrongFirst") — add grid rows that separate them, or choose one in decisions.json
- **outcome** `account {row}|<outcome>|accountCity` — matches only the test's own input or request (input.city) — not traced to any response; the app keeps client-side state (localStorage/sessionStorage writes captured), so this result may never reach the server · samples: `Boston`, `Hamburg`, `Tel Aviv`, `Mumbai`
- **outcome** `account {row}|<outcome>|accountCountry` — matches only the test's own input or request (input.country) — not traced to any response; the app keeps client-side state (localStorage/sessionStorage writes captured), so this result may never reach the server · samples: `United States`, `Germany`, `Israel`, `India`
- **outcome** `account {row}|<outcome>|accountName` — no heuristic explains it (unexplained) · the app keeps client-side state (storage writes captured): this result may be computed in the browser only · samples: `Ivy Chen`, `Jonas Becker`, `Karin Levi`, `Lakshmi Iyer`
- **outcome** `account {row}|<outcome>|loggedInUser` — matches only the test's own input or request (between(req:POST /accountservice/ws/{}#5:body; {"before":"><loginUser>","after":"<"})) — not traced to any response; the app keeps client-side state (localStorage/sessionStorage writes captured), so this result may never reach the server · samples: `aosav5j7j81k`, `aosav5sexvwp`, `aosav5jhti40`, `aosav5spb8vu`
- **outcome** `account {row}|<outcome>|registeredUser` — matches only the test's own input or request (between(req:POST /accountservice/ws/{}#3:body; {"before":"ice\"><email>","after":"@"})) — not traced to any response; the app keeps client-side state (localStorage/sessionStorage writes captured), so this result may never reach the server · samples: `aosav5j7j81k`, `aosav5sexvwp`, `aosav5jhti40`, `aosav5spb8vu`
- **outcome** `account {row}|<outcome>|updatedCity` — matches only the test's own input or request (input.newCity) — not traced to any response; the app keeps client-side state (localStorage/sessionStorage writes captured), so this result may never reach the server · samples: `Cambridge`, `Munich`, `Haifa`, `Pune`
- **outcome** `account {row}|<outcome>|updatedName` — no heuristic explains it (unexplained) · the app keeps client-side state (storage writes captured): this result may be computed in the browser only · samples: `Ivy Chen`, `Jonas Becker`, `Karina Levi`, `Lakshmi Iyer`
- **outcome** `account {row}|<outcome>|updatedPhone` — matches only the test's own input or request (input.newPhone) — not traced to any response; the app keeps client-side state (localStorage/sessionStorage writes captured), so this result may never reach the server · samples: `6175550999`, `0891234567`, `0481234567`, `2026001234`
