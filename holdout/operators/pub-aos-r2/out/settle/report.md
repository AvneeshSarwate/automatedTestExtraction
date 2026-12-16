# trace-to-api settlement report

Heuristic library: `9+24` · runs: 27

**Fields settled: 736/875** · residue items: 188

## Flow `account {row}`

Runs: 11 · rows: A01-us-direct-login, A02-de-wrong-then-right, A03-il-country-change, A04-in-wrong-then-right, A05-br-direct-name-change, A06-es-wrong-country-change

| # | Step | Status codes | Condition | Poll | Fields settled |
|---|---|---|---|---|---|
| 1 | `GET /#0` | 200 | always |  | 1/1 |
| 2 | `GET /services.properties#0` | 200 | always |  | 1/1 |
| 3 | `GET /catalog/api/v1/DemoAppConfig/parameters/by_tool/ALL#0` | 200 | always |  | 8/8 |
| 4 | `POST /accountservice/ws/GetAccountConfigurationRequest#0` | 200 | always |  | 9/11 |
| 5 | `GET /catalog/api/v1/categories#0` | 200 | always |  | 6/9 |
| 6 | `GET /catalog/api/v1/deals/search#0` | 200 | always |  | 11/12 |
| 7 | `GET /app/tempFiles/popularProducts.json#0` | 200 | always |  | 9/9 |
| 8 | `GET /app/views/home-page.html#0` | 200 | always |  | 9/9 |
| 9 | `GET /app/user/views/register-page.html#0` | 200 | always |  | 10/10 |
| 10 | `POST /accountservice/ws/GetCountriesRequest#0` | 200 | always |  | 13/14 |
| 11 | `POST /accountservice/ws/AccountCreateRequest#0` | 200 | always |  | 13/14 |
| 12 | `POST /accountservice/ws/AccountLoginRequest#0` | 200 | always |  | 12/14 |
| 13 | `GET /order/api/v1/carts/{}#0` | 200 | always |  | 10/12 |
| 14 | `POST /accountservice/ws/AccountLogoutRequest#0` | 200 | always |  | 12/13 |
| 15 | `POST /accountservice/ws/AccountLoginRequest#1` | 200 | always |  | 13/14 |
| 16 | `POST /accountservice/ws/AccountLoginRequest#2` | 200 | ⚠ 2 different conditions fit equally (input.allowOffers == "no" | input.loginMode == "wrongFirst") — add grid rows that separate them, or choose one in decisions.json |  | 13/14 |
| 17 | `GET /order/api/v1/carts/{}#1` | 200 | always |  | 12/13 |
| 18 | `POST /accountservice/ws/GetAccountByIdNewRequest#0` | 200 | always |  | 12/13 |
| 19 | `POST /accountservice/ws/GetAddressesByAccountIdRequest#0` | 200 | always |  | 12/13 |
| 20 | `POST /accountservice/ws/GetAccountPaymentPreferencesRequest#0` | 200 | always |  | 12/13 |
| 21 | `GET /app/account/views/myAccount-page.html#0` | 200 | always |  | 9/9 |
| 22 | `POST /accountservice/ws/GetAccountByIdNewRequest#1` | 200 | always |  | 13/13 |
| 23 | `GET /app/account/views/accountDetails-page.html#0` | 200 | always |  | 9/9 |
| 24 | `POST /accountservice/ws/AccountUpdateRequest#0` | 200 | always |  | 11/13 |
| 25 | `POST /accountservice/ws/GetAccountByIdNewRequest#2` | 200 | always |  | 13/13 |
| 26 | `POST /accountservice/ws/GetAddressesByAccountIdRequest#1` | 200 | always |  | 13/13 |
| 27 | `POST /accountservice/ws/GetAccountPaymentPreferencesRequest#1` | 200 | always |  | 13/13 |
| 28 | `POST /accountservice/ws/AccountLogoutRequest#1` | 200 | always |  | 12/13 |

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

### `POST /accountservice/ws/GetAccountConfigurationRequest#0`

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

### `POST /accountservice/ws/GetCountriesRequest#0`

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

### `POST /accountservice/ws/AccountCreateRequest#0`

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

### `POST /accountservice/ws/AccountLoginRequest#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"accountservice"` (+16 alt) | constant | core.explain.constant | 11 | 1 |
| `path[1]` | ✓ | `"ws"` (+3 alt) | constant | core.explain.constant | 11 | 1 |
| `path[2]` | ✓ | `"AccountLoginRequest"` | constant | core.explain.constant | 11 | 1 |
| `header.content-type` | ✓ | `"text/xml; charset=UTF-8"` (+3 alt) | constant | core.explain.constant | 11 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+8 alt) | constant | core.explain.baseurl | 11 | 1 |
| `header.soapaction` | ✓ | `"com.advantage.online.store.accountserviceAccountLoginRequest"` (+3 alt) | constant | core.explain.constant | 11 | 1 |
| `header.x-requested-with` | ✓ | `"XMLHttpRequest"` (+3 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._ga` | ✓ | `req:POST /accountservice/ws/AccountCreateRequest#0:cookie._ga` (+30 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_56EMNRF2S2` | ⚠ explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay | `cookieJar:_ga_56EMNRF2S2` — cookie set by page JavaScript (document.cookie) | derived | core.explain.cookiejar | 11 | 11 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:POST /accountservice/ws/AccountCreateRequest#0:cookie._ga_TBPYED8WSW` (+30 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._gat` | ✓ | `"1"` (+36 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._gid` | ✓ | `req:POST /accountservice/ws/AccountCreateRequest#0:cookie._gid` (+30 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie.userCart` | ✓ | `"%7B%22userId%22%3A-1%2C%22productsInCart%22%3A%5B%5D%7D"` (+39 alt) | constant | core.explain.constant | 11 | 1 |
| `body` | ⚠ no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 11 | 11 |

### `GET /order/api/v1/carts/{}#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"order"` | constant | core.explain.constant | 11 | 1 |
| `path[1]` | ✓ | `"api"` (+3 alt) | constant | core.explain.constant | 11 | 1 |
| `path[2]` | ✓ | `"v1"` (+7 alt) | constant | core.explain.constant | 11 | 1 |
| `path[3]` | ✓ | `"carts"` | constant | core.explain.constant | 11 | 1 |
| `path[4]` | ✓ | `between(resp:POST /accountservice/ws/AccountLoginRequest#0:raw; {"before":"<ns2:userId>","after":"<"})` — embedded value (+1 alt) | correlated | core.explain.correlate | 11 | 11 |
| `header.authorization` | ⚠ no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 11 | 11 |
| `cookie._ga` | ✓ | `req:POST /accountservice/ws/AccountLoginRequest#0:cookie._ga` (+31 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_56EMNRF2S2` | ⚠ explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay | `cookieJar:_ga_56EMNRF2S2` — cookie set by page JavaScript (document.cookie) | derived | core.explain.cookiejar | 11 | 11 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:POST /accountservice/ws/AccountLoginRequest#0:cookie._ga_TBPYED8WSW` (+31 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._gat` | ✓ | `"1"` (+37 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._gid` | ✓ | `req:POST /accountservice/ws/AccountLoginRequest#0:cookie._gid` (+31 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie.userCart` | ✓ | `"%7B%22userId%22%3A-1%2C%22productsInCart%22%3A%5B%5D%7D"` (+40 alt) | constant | core.explain.constant | 11 | 1 |

### `POST /accountservice/ws/AccountLogoutRequest#0`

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

### `POST /accountservice/ws/AccountLoginRequest#1`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"accountservice"` (+24 alt) | constant | core.explain.constant | 11 | 1 |
| `path[1]` | ✓ | `"ws"` (+5 alt) | constant | core.explain.constant | 11 | 1 |
| `path[2]` | ✓ | `"AccountLoginRequest"` (+3 alt) | constant | core.explain.constant | 11 | 1 |
| `header.content-type` | ✓ | `"text/xml; charset=UTF-8"` (+5 alt) | constant | core.explain.constant | 11 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+10 alt) | constant | core.explain.baseurl | 11 | 1 |
| `header.soapaction` | ✓ | `"com.advantage.online.store.accountserviceAccountLoginRequest"` (+7 alt) | constant | core.explain.constant | 11 | 1 |
| `header.x-requested-with` | ✓ | `"XMLHttpRequest"` (+5 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._ga` | ✓ | `req:POST /accountservice/ws/AccountLogoutRequest#0:cookie._ga` (+33 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:POST /accountservice/ws/AccountLogoutRequest#0:cookie._ga_56EMNRF2S2` (+2 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:POST /accountservice/ws/AccountLogoutRequest#0:cookie._ga_TBPYED8WSW` (+33 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._gat` | ✓ | `"1"` (+39 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._gid` | ✓ | `req:POST /accountservice/ws/AccountLogoutRequest#0:cookie._gid` (+33 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie.userCart` | ✓ | `"%7B%22userId%22%3A-1%2C%22productsInCart%22%3A%5B%5D%7D"` (+41 alt) | constant | core.explain.constant | 11 | 1 |
| `body` | ⚠ no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 11 | 11 |

### `POST /accountservice/ws/AccountLoginRequest#2`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"accountservice"` (+28 alt) | constant | core.explain.constant | 5 | 1 |
| `path[1]` | ✓ | `"ws"` (+6 alt) | constant | core.explain.constant | 5 | 1 |
| `path[2]` | ✓ | `"AccountLoginRequest"` (+6 alt) | constant | core.explain.constant | 5 | 1 |
| `header.content-type` | ✓ | `"text/xml; charset=UTF-8"` (+6 alt) | constant | core.explain.constant | 5 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+11 alt) | constant | core.explain.baseurl | 5 | 1 |
| `header.soapaction` | ✓ | `"com.advantage.online.store.accountserviceAccountLoginRequest"` (+10 alt) | constant | core.explain.constant | 5 | 1 |
| `header.x-requested-with` | ✓ | `"XMLHttpRequest"` (+6 alt) | constant | core.explain.constant | 5 | 1 |
| `cookie._ga` | ✓ | `req:POST /accountservice/ws/AccountLoginRequest#1:cookie._ga` (+34 alt) | correlated | core.explain.correlate | 5 | 5 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:POST /accountservice/ws/AccountLoginRequest#1:cookie._ga_56EMNRF2S2` (+3 alt) | correlated | core.explain.correlate | 5 | 5 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:POST /accountservice/ws/AccountLoginRequest#1:cookie._ga_TBPYED8WSW` (+34 alt) | correlated | core.explain.correlate | 5 | 5 |
| `cookie._gat` | ✓ | `"1"` (+40 alt) | constant | core.explain.constant | 5 | 1 |
| `cookie._gid` | ✓ | `req:POST /accountservice/ws/AccountLoginRequest#1:cookie._gid` (+34 alt) | correlated | core.explain.correlate | 5 | 5 |
| `cookie.userCart` | ✓ | `"%7B%22userId%22%3A-1%2C%22productsInCart%22%3A%5B%5D%7D"` (+42 alt) | constant | core.explain.constant | 5 | 1 |
| `body` | ⚠ no heuristic explains it (unexplained) — note: in 5/5 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 5 | 5 |

### `GET /order/api/v1/carts/{}#1`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"order"` (+1 alt) | constant | core.explain.constant | 11 | 1 |
| `path[1]` | ✓ | `"api"` (+4 alt) | constant | core.explain.constant | 11 | 1 |
| `path[2]` | ✓ | `"v1"` (+8 alt) | constant | core.explain.constant | 11 | 1 |
| `path[3]` | ✓ | `"carts"` (+1 alt) | constant | core.explain.constant | 11 | 1 |
| `path[4]` | ✓ | `resp:GET /order/api/v1/carts/{}#0:body$.userId` (+6 alt) | correlated | core.explain.correlate | 11 | 11 |
| `header.authorization` | ✓ | `req:GET /order/api/v1/carts/{}#0:header.authorization` (+1 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga` | ✓ | `req:POST /accountservice/ws/AccountLoginRequest#1:cookie._ga` (+34 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_56EMNRF2S2` | ⚠ explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay | `cookieJar:_ga_56EMNRF2S2` — cookie set by page JavaScript (document.cookie) | derived | core.explain.cookiejar | 11 | 11 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:POST /accountservice/ws/AccountLoginRequest#1:cookie._ga_TBPYED8WSW` (+34 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._gat` | ✓ | `"1"` (+40 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._gid` | ✓ | `req:POST /accountservice/ws/AccountLoginRequest#1:cookie._gid` (+34 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie.JSESSIONID` | ✓ | `cookieJar:JSESSIONID` (+2 alt) | cookie | core.explain.cookiejar | 11 | 11 |
| `cookie.userCart` | ✓ | `"%7B%22userId%22%3A-1%2C%22productsInCart%22%3A%5B%5D%7D"` (+42 alt) | constant | core.explain.constant | 11 | 1 |

### `POST /accountservice/ws/GetAccountByIdNewRequest#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"accountservice"` (+28 alt) | constant | core.explain.constant | 11 | 1 |
| `path[1]` | ✓ | `"ws"` (+6 alt) | constant | core.explain.constant | 11 | 1 |
| `path[2]` | ✓ | `"GetAccountByIdNewRequest"` | constant | core.explain.constant | 11 | 1 |
| `header.content-type` | ✓ | `"text/xml; charset=UTF-8"` (+6 alt) | constant | core.explain.constant | 11 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+11 alt) | constant | core.explain.baseurl | 11 | 1 |
| `header.soapaction` | ✓ | `"com.advantage.online.store.accountserviceGetAccountByIdNe..."` (+6 alt) | constant | core.explain.constant | 11 | 1 |
| `header.x-requested-with` | ✓ | `"XMLHttpRequest"` (+6 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._ga` | ✓ | `req:GET /order/api/v1/carts/{}#1:cookie._ga` (+35 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:GET /order/api/v1/carts/{}#1:cookie._ga_56EMNRF2S2` (+1 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:GET /order/api/v1/carts/{}#1:cookie._ga_TBPYED8WSW` (+35 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._gat` | ✓ | `"1"` (+41 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._gid` | ✓ | `req:GET /order/api/v1/carts/{}#1:cookie._gid` (+35 alt) | correlated | core.explain.correlate | 11 | 11 |
| `body` | ⚠ no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 11 | 11 |

### `POST /accountservice/ws/GetAddressesByAccountIdRequest#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"accountservice"` (+32 alt) | constant | core.explain.constant | 11 | 1 |
| `path[1]` | ✓ | `"ws"` (+7 alt) | constant | core.explain.constant | 11 | 1 |
| `path[2]` | ✓ | `"GetAddressesByAccountIdRequest"` | constant | core.explain.constant | 11 | 1 |
| `header.content-type` | ✓ | `"text/xml; charset=UTF-8"` (+7 alt) | constant | core.explain.constant | 11 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+12 alt) | constant | core.explain.baseurl | 11 | 1 |
| `header.soapaction` | ✓ | `"com.advantage.online.store.accountserviceGetAddressesByAc..."` (+7 alt) | constant | core.explain.constant | 11 | 1 |
| `header.x-requested-with` | ✓ | `"XMLHttpRequest"` (+7 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._ga` | ✓ | `req:POST /accountservice/ws/GetAccountByIdNewRequest#0:cookie._ga` (+36 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:POST /accountservice/ws/GetAccountByIdNewRequest#0:cookie._ga_56EMNRF2S2` (+2 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:POST /accountservice/ws/GetAccountByIdNewRequest#0:cookie._ga_TBPYED8WSW` (+36 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._gat` | ✓ | `"1"` (+42 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._gid` | ✓ | `req:POST /accountservice/ws/GetAccountByIdNewRequest#0:cookie._gid` (+36 alt) | correlated | core.explain.correlate | 11 | 11 |
| `body` | ⚠ no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 11 | 11 |

### `POST /accountservice/ws/GetAccountPaymentPreferencesRequest#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"accountservice"` (+36 alt) | constant | core.explain.constant | 11 | 1 |
| `path[1]` | ✓ | `"ws"` (+8 alt) | constant | core.explain.constant | 11 | 1 |
| `path[2]` | ✓ | `"GetAccountPaymentPreferencesRequest"` | constant | core.explain.constant | 11 | 1 |
| `header.content-type` | ✓ | `"text/xml; charset=UTF-8"` (+8 alt) | constant | core.explain.constant | 11 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+13 alt) | constant | core.explain.baseurl | 11 | 1 |
| `header.soapaction` | ✓ | `"com.advantage.online.store.accountserviceGetAccountPaymen..."` (+8 alt) | constant | core.explain.constant | 11 | 1 |
| `header.x-requested-with` | ✓ | `"XMLHttpRequest"` (+8 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._ga` | ✓ | `req:POST /accountservice/ws/GetAddressesByAccountIdRequest#0:cookie._ga` (+37 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:POST /accountservice/ws/GetAddressesByAccountIdRequest#0:cookie._ga_56EMNRF2S2` (+3 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:POST /accountservice/ws/GetAddressesByAccountIdRequest#0:cookie._ga_TBPYED8WSW` (+37 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._gat` | ✓ | `"1"` (+43 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._gid` | ✓ | `req:POST /accountservice/ws/GetAddressesByAccountIdRequest#0:cookie._gid` (+37 alt) | correlated | core.explain.correlate | 11 | 11 |
| `body` | ⚠ no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 11 | 11 |

### `GET /app/account/views/myAccount-page.html#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"app"` (+3 alt) | constant | core.explain.constant | 11 | 1 |
| `path[1]` | ✓ | `"account"` (+34 alt) | constant | core.explain.constant | 11 | 1 |
| `path[2]` | ✓ | `"views"` (+2 alt) | constant | core.explain.constant | 11 | 1 |
| `path[3]` | ✓ | `"myAccount-page.html"` | constant | core.explain.constant | 11 | 1 |
| `cookie._ga` | ✓ | `req:POST /accountservice/ws/GetAccountPaymentPreferencesRequest#0:cookie._ga` (+38 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:POST /accountservice/ws/GetAccountPaymentPreferencesRequest#0:cookie._ga_56EMNRF2S2` (+4 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:POST /accountservice/ws/GetAccountPaymentPreferencesRequest#0:cookie._ga_TBPYED8WSW` (+38 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._gat` | ✓ | `"1"` (+44 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._gid` | ✓ | `req:POST /accountservice/ws/GetAccountPaymentPreferencesRequest#0:cookie._gid` (+38 alt) | correlated | core.explain.correlate | 11 | 11 |

### `POST /accountservice/ws/GetAccountByIdNewRequest#1`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"accountservice"` (+41 alt) | constant | core.explain.constant | 11 | 1 |
| `path[1]` | ✓ | `"ws"` (+9 alt) | constant | core.explain.constant | 11 | 1 |
| `path[2]` | ✓ | `"GetAccountByIdNewRequest"` (+3 alt) | constant | core.explain.constant | 11 | 1 |
| `header.content-type` | ✓ | `"text/xml; charset=UTF-8"` (+9 alt) | constant | core.explain.constant | 11 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+14 alt) | constant | core.explain.baseurl | 11 | 1 |
| `header.soapaction` | ✓ | `"com.advantage.online.store.accountserviceGetAccountByIdNe..."` (+12 alt) | constant | core.explain.constant | 11 | 1 |
| `header.x-requested-with` | ✓ | `"XMLHttpRequest"` (+9 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._ga` | ✓ | `req:GET /css/images/SafePay.png#0:cookie._ga` (+42 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:GET /css/images/SafePay.png#0:cookie._ga_56EMNRF2S2` (+3 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:GET /css/images/SafePay.png#0:cookie._ga_TBPYED8WSW` (+42 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._gat` | ✓ | `"1"` (+48 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._gid` | ✓ | `req:GET /css/images/SafePay.png#0:cookie._gid` (+42 alt) | correlated | core.explain.correlate | 11 | 11 |
| `body` | ✓ | `req:POST /accountservice/ws/GetAccountByIdNewRequest#0:body` | correlated | core.explain.correlate | 11 | 11 |

### `GET /app/account/views/accountDetails-page.html#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"app"` (+4 alt) | constant | core.explain.constant | 11 | 1 |
| `path[1]` | ✓ | `"account"` (+40 alt) | constant | core.explain.constant | 11 | 1 |
| `path[2]` | ✓ | `"views"` (+3 alt) | constant | core.explain.constant | 11 | 1 |
| `path[3]` | ✓ | `"accountDetails-page.html"` (+1 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._ga` | ✓ | `req:POST /accountservice/ws/GetAccountByIdNewRequest#1:cookie._ga` (+43 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:POST /accountservice/ws/GetAccountByIdNewRequest#1:cookie._ga_56EMNRF2S2` (+4 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:POST /accountservice/ws/GetAccountByIdNewRequest#1:cookie._ga_TBPYED8WSW` (+43 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._gat` | ✓ | `"1"` (+49 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._gid` | ✓ | `req:POST /accountservice/ws/GetAccountByIdNewRequest#1:cookie._gid` (+43 alt) | correlated | core.explain.correlate | 11 | 11 |

### `POST /accountservice/ws/AccountUpdateRequest#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"accountservice"` (+46 alt) | constant | core.explain.constant | 11 | 1 |
| `path[1]` | ✓ | `"ws"` (+10 alt) | constant | core.explain.constant | 11 | 1 |
| `path[2]` | ✓ | `"AccountUpdateRequest"` | constant | core.explain.constant | 11 | 1 |
| `header.content-type` | ✓ | `"text/xml; charset=UTF-8"` (+10 alt) | constant | core.explain.constant | 11 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+15 alt) | constant | core.explain.baseurl | 11 | 1 |
| `header.soapaction` | ✓ | `"com.advantage.online.store.accountserviceAccountUpdateReq..."` (+12 alt) | constant | core.explain.constant | 11 | 1 |
| `header.x-requested-with` | ✓ | `"XMLHttpRequest"` (+10 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._ga` | ✓ | `req:GET /app/account/views/accountDetails-page.html#0:cookie._ga` (+44 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_56EMNRF2S2` | ⚠ explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay | `cookieJar:_ga_56EMNRF2S2` — cookie set by page JavaScript (document.cookie) | derived | core.explain.cookiejar | 11 | 11 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:GET /app/account/views/accountDetails-page.html#0:cookie._ga_TBPYED8WSW` (+44 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._gat` | ✓ | `"1"` (+50 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._gid` | ✓ | `req:GET /app/account/views/accountDetails-page.html#0:cookie._gid` (+44 alt) | correlated | core.explain.correlate | 11 | 11 |
| `body` | ⚠ no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 11 | 11 |

### `POST /accountservice/ws/GetAccountByIdNewRequest#2`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"accountservice"` (+50 alt) | constant | core.explain.constant | 11 | 1 |
| `path[1]` | ✓ | `"ws"` (+11 alt) | constant | core.explain.constant | 11 | 1 |
| `path[2]` | ✓ | `"GetAccountByIdNewRequest"` (+6 alt) | constant | core.explain.constant | 11 | 1 |
| `header.content-type` | ✓ | `"text/xml; charset=UTF-8"` (+11 alt) | constant | core.explain.constant | 11 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+16 alt) | constant | core.explain.baseurl | 11 | 1 |
| `header.soapaction` | ✓ | `"com.advantage.online.store.accountserviceGetAccountByIdNe..."` (+17 alt) | constant | core.explain.constant | 11 | 1 |
| `header.x-requested-with` | ✓ | `"XMLHttpRequest"` (+11 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._ga` | ✓ | `req:POST /accountservice/ws/AccountUpdateRequest#0:cookie._ga` (+45 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:POST /accountservice/ws/AccountUpdateRequest#0:cookie._ga_56EMNRF2S2` (+1 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:POST /accountservice/ws/AccountUpdateRequest#0:cookie._ga_TBPYED8WSW` (+45 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._gat` | ✓ | `"1"` (+51 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._gid` | ✓ | `req:POST /accountservice/ws/AccountUpdateRequest#0:cookie._gid` (+45 alt) | correlated | core.explain.correlate | 11 | 11 |
| `body` | ✓ | `req:POST /accountservice/ws/GetAccountByIdNewRequest#1:body` (+1 alt) | correlated | core.explain.correlate | 11 | 11 |

### `POST /accountservice/ws/GetAddressesByAccountIdRequest#1`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"accountservice"` (+54 alt) | constant | core.explain.constant | 11 | 1 |
| `path[1]` | ✓ | `"ws"` (+12 alt) | constant | core.explain.constant | 11 | 1 |
| `path[2]` | ✓ | `"GetAddressesByAccountIdRequest"` (+3 alt) | constant | core.explain.constant | 11 | 1 |
| `header.content-type` | ✓ | `"text/xml; charset=UTF-8"` (+12 alt) | constant | core.explain.constant | 11 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+17 alt) | constant | core.explain.baseurl | 11 | 1 |
| `header.soapaction` | ✓ | `"com.advantage.online.store.accountserviceGetAddressesByAc..."` (+16 alt) | constant | core.explain.constant | 11 | 1 |
| `header.x-requested-with` | ✓ | `"XMLHttpRequest"` (+12 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._ga` | ✓ | `req:POST /accountservice/ws/GetAccountByIdNewRequest#2:cookie._ga` (+46 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:POST /accountservice/ws/GetAccountByIdNewRequest#2:cookie._ga_56EMNRF2S2` (+2 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:POST /accountservice/ws/GetAccountByIdNewRequest#2:cookie._ga_TBPYED8WSW` (+46 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._gat` | ✓ | `"1"` (+52 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._gid` | ✓ | `req:POST /accountservice/ws/GetAccountByIdNewRequest#2:cookie._gid` (+46 alt) | correlated | core.explain.correlate | 11 | 11 |
| `body` | ✓ | `req:POST /accountservice/ws/GetAddressesByAccountIdRequest#0:body` | correlated | core.explain.correlate | 11 | 11 |

### `POST /accountservice/ws/GetAccountPaymentPreferencesRequest#1`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"accountservice"` (+58 alt) | constant | core.explain.constant | 11 | 1 |
| `path[1]` | ✓ | `"ws"` (+13 alt) | constant | core.explain.constant | 11 | 1 |
| `path[2]` | ✓ | `"GetAccountPaymentPreferencesRequest"` (+3 alt) | constant | core.explain.constant | 11 | 1 |
| `header.content-type` | ✓ | `"text/xml; charset=UTF-8"` (+13 alt) | constant | core.explain.constant | 11 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+18 alt) | constant | core.explain.baseurl | 11 | 1 |
| `header.soapaction` | ✓ | `"com.advantage.online.store.accountserviceGetAccountPaymen..."` (+17 alt) | constant | core.explain.constant | 11 | 1 |
| `header.x-requested-with` | ✓ | `"XMLHttpRequest"` (+13 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._ga` | ✓ | `req:POST /accountservice/ws/GetAddressesByAccountIdRequest#1:cookie._ga` (+47 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:POST /accountservice/ws/GetAddressesByAccountIdRequest#1:cookie._ga_56EMNRF2S2` (+3 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:POST /accountservice/ws/GetAddressesByAccountIdRequest#1:cookie._ga_TBPYED8WSW` (+47 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._gat` | ✓ | `"1"` (+53 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._gid` | ✓ | `req:POST /accountservice/ws/GetAddressesByAccountIdRequest#1:cookie._gid` (+47 alt) | correlated | core.explain.correlate | 11 | 11 |
| `body` | ✓ | `req:POST /accountservice/ws/GetAccountPaymentPreferencesRequest#0:body` | correlated | core.explain.correlate | 11 | 11 |

### `POST /accountservice/ws/AccountLogoutRequest#1`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"accountservice"` (+62 alt) | constant | core.explain.constant | 11 | 1 |
| `path[1]` | ✓ | `"ws"` (+14 alt) | constant | core.explain.constant | 11 | 1 |
| `path[2]` | ✓ | `"AccountLogoutRequest"` (+3 alt) | constant | core.explain.constant | 11 | 1 |
| `header.content-type` | ✓ | `"text/xml; charset=UTF-8"` (+14 alt) | constant | core.explain.constant | 11 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+19 alt) | constant | core.explain.baseurl | 11 | 1 |
| `header.soapaction` | ✓ | `"com.advantage.online.store.accountserviceAccountLogoutReq..."` (+18 alt) | constant | core.explain.constant | 11 | 1 |
| `header.x-requested-with` | ✓ | `"XMLHttpRequest"` (+14 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._ga` | ✓ | `req:POST /accountservice/ws/GetAccountPaymentPreferencesRequest#1:cookie._ga` (+48 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._ga_56EMNRF2S2` | ⚠ explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay | `cookieJar:_ga_56EMNRF2S2` — cookie set by page JavaScript (document.cookie) | derived | core.explain.cookiejar | 11 | 11 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:POST /accountservice/ws/GetAccountPaymentPreferencesRequest#1:cookie._ga_TBPYED8WSW` (+48 alt) | correlated | core.explain.correlate | 11 | 11 |
| `cookie._gat` | ✓ | `"1"` (+54 alt) | constant | core.explain.constant | 11 | 1 |
| `cookie._gid` | ✓ | `req:POST /accountservice/ws/GetAccountPaymentPreferencesRequest#1:cookie._gid` (+48 alt) | correlated | core.explain.correlate | 11 | 11 |
| `body` | ✓ | `req:POST /accountservice/ws/AccountLogoutRequest#0:body` | correlated | core.explain.correlate | 11 | 11 |

### Outcomes (UI assertions → API assertions)

| Outcome | Status | Source |
|---|---|---|
| accountCity | settled | `between(resp:POST /accountservice/ws/GetAddressesByAccountIdRequest#0:raw; {"before":"1><ns2:city>","after":"<"})` |
| accountCountry | settled | `between(resp:POST /accountservice/ws/GetAccountByIdNewRequest#0:raw; {"before":"countryName>","after":"<"})` |
| accountName | flagged | no heuristic explains it (unexplained) · the app keeps client-side state (storage writes captured): this result may be computed in the browser only |
| loggedInUser | flagged | matches only the test's own input or request (gen:pattern:{"pre":"aosav5","suf":"","cls":"lower","min":6,"max":6}) — not traced to any response; the app keeps client-side state (localStorage/sessionStorage writes captured), so this result may never reach the server |
| loginError | settled | `between(resp:POST /accountservice/ws/AccountLoginRequest#1:raw; {"before":"<ns2:reason>","after":"<"})` |
| registeredUser | flagged | matches only the test's own input or request (gen:pattern:{"pre":"aosav5","suf":"","cls":"lower","min":6,"max":6}) — not traced to any response; the app keeps client-side state (localStorage/sessionStorage writes captured), so this result may never reach the server |
| updatedCity | settled | `between(resp:POST /accountservice/ws/GetAccountByIdNewRequest#2:raw; {"before":"s2:cityName>","after":"<"})` |
| updatedCountry | settled | `between(resp:POST /accountservice/ws/GetAccountByIdNewRequest#2:raw; {"before":"countryName>","after":"<"})` |
| updatedName | flagged | no heuristic explains it (unexplained) · the app keeps client-side state (storage writes captured): this result may be computed in the browser only |
| updatedPhone | settled | `between(resp:POST /accountservice/ws/GetAccountByIdNewRequest#2:raw; {"before":"mobilePhone>","after":"<"})` |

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

## Flow `purchase {row}`

Runs: 16 · rows: P01-us-safepay-speaker, P02-de-safepay-mouse-nosave, P03-uk-mastercredit-tablet, P04-ca-mastercredit-speaker, P05-us-safepay-headset-qty4, P06-au-mastercredit-mouse, P07-fr-safepay-laptop, P08-jp-mastercredit-speaker-qty3

> ⚠ none of the 14 UI outcome(s) could be traced to a response: an API test of this flow can check statuses but not business results.

| # | Step | Status codes | Condition | Poll | Fields settled |
|---|---|---|---|---|---|
| 1 | `GET /#0` | 200 | always |  | 1/1 |
| 2 | `GET /services.properties#0` | 200 | always |  | 1/1 |
| 3 | `GET /catalog/api/v1/DemoAppConfig/parameters/by_tool/ALL#0` | 200 | always |  | 8/8 |
| 4 | `POST /accountservice/ws/GetAccountConfigurationRequest#0` | 200 | always |  | 9/11 |
| 5 | `GET /catalog/api/v1/categories#0` | 200 | always |  | 6/9 |
| 6 | `GET /catalog/api/v1/deals/search#0` | 200 | always |  | 11/12 |
| 7 | `GET /app/tempFiles/popularProducts.json#0` | 200 | always |  | 9/9 |
| 8 | `GET /app/views/home-page.html#0` | 200 | always |  | 9/9 |
| 9 | `GET /app/user/views/register-page.html#0` | 200 | always |  | 10/10 |
| 10 | `POST /accountservice/ws/GetCountriesRequest#0` | 200 | always |  | 13/14 |
| 11 | `POST /accountservice/ws/AccountCreateRequest#0` | 200 | always |  | 13/14 |
| 12 | `POST /accountservice/ws/AccountLoginRequest#0` | 200 | always |  | 12/14 |
| 13 | `GET /order/api/v1/carts/{}#0` | 200 | always |  | 11/12 |
| 14 | `GET /catalog/api/v1/categories/all_data#0` | 200 | always |  | 10/10 |
| 15 | `GET /catalog/api/v1/products/search#0` | 200 | always |  | 11/11 |
| 16 | `GET /app/views/search-page.html#0` | 200 | always |  | 8/8 |
| 17 | `GET /catalog/api/v1/categories/all_data#1` | 200 | ⚠ 39 different conditions fit equally (resp:GET /catalog/api/v1/categories/all_data#0:body$[0].products[0].attributes[5].attributeName in ["DISPLAY","DISPLAY SIZE","WEIGHT"] | resp:GET /catalog/api/v1/categories/all_data#0:body$[0].products[0].attributes[5].attributeValue in ["14","14-diagonal HD WLED Brightview flat SVA (1366 x 768)","2.3 lb"] | resp:GET /catalog/api/v1/categories/all_data#0:body$[0].products[0].colors[0].code == "C3C3C3" | resp:GET /catalog/api/v1/categories/all_data#0:body$[0].products[0].colors[0].name == "GRAY" | …) — add grid rows that separate them, or choose one in decisions.json |  | 10/10 |
| 18 | `GET /catalog/api/v1/products/{}#0` | 200 | ⚠ 40 different conditions fit equally (resp:GET /catalog/api/v1/categories/all_data#1:status == "200" | resp:GET /catalog/api/v1/categories/all_data#0:body$[0].products[0].attributes[5].attributeName in ["DISPLAY","DISPLAY SIZE","WEIGHT"] | resp:GET /catalog/api/v1/categories/all_data#0:body$[0].products[0].attributes[5].attributeValue in ["14","14-diagonal HD WLED Brightview flat SVA (1366 x 768)","2.3 lb"] | resp:GET /catalog/api/v1/categories/all_data#0:body$[0].products[0].colors[0].code == "C3C3C3" | …) — add grid rows that separate them, or choose one in decisions.json |  | 10/10 |
| 19 | `GET /catalog/api/v1/categories/{}/products#0` | 200 | ⚠ 35 different conditions fit equally (resp:GET /catalog/api/v1/categories/all_data#0:body$[0].products[10].colors[0].code == "414141" | resp:GET /catalog/api/v1/categories/all_data#0:body$[0].products[10].colors[0].name == "BLACK" | resp:GET /catalog/api/v1/categories/all_data#0:body$[0].products[10].colors[1].code == "C3C3C3" | resp:GET /catalog/api/v1/categories/all_data#0:body$[0].products[10].colors[1].name == "GRAY" | …) — add grid rows that separate them, or choose one in decisions.json |  | 11/11 |
| 20 | `GET /app/views/product-page.html#0` | 200 | always |  | 8/8 |
| 21 | `GET /catalog/api/v1/MostPopularComments#0` | 200 | ⚠ conditional step seen in 1 row(s), absent in 7 row(s) — need ≥2 rows on each side to infer the condition |  | 4/9 |
| 22 | `POST /order/api/v1/carts/{}/product/{}/color/DD3A5B#0` | 201 | ⚠ conditional step seen in 1 row(s), absent in 7 row(s) — need ≥2 rows on each side to infer the condition |  | 6/20 |
| 23 | `POST /order/api/v1/carts/{}/product/{}/color/55CDD5#0` | 201 | ⚠ conditional step seen in 1 row(s), absent in 7 row(s) — need ≥2 rows on each side to infer the condition |  | 6/20 |
| 24 | `POST /order/api/v1/carts/{}/product/{}/color/C3C3C3#0` | 201 | ⚠ conditional step seen in 1 row(s), absent in 7 row(s) — need ≥2 rows on each side to infer the condition |  | 6/20 |
| 25 | `POST /order/api/v1/carts/{}/product/{}/color/3683D1#0` | 201 | ⚠ conditional step seen in 1 row(s), absent in 7 row(s) — need ≥2 rows on each side to infer the condition |  | 6/20 |
| 26 | `POST /order/api/v1/carts/{}/product/{}/color/FFFFFF#0` | 201 | ⚠ conditional step seen in 1 row(s), absent in 7 row(s) — need ≥2 rows on each side to infer the condition |  | 6/20 |
| 27 | `POST /order/api/v1/carts/{}/product/{}/color/FCC23D#0` | 201 | ⚠ 38 different conditions fit equally (resp:GET /catalog/api/v1/categories/all_data#0:body$[0].products[5].colors[0].code == "DD3A5B" | resp:GET /catalog/api/v1/categories/all_data#0:body$[0].products[5].colors[0].name == "RED" | resp:GET /catalog/api/v1/categories/all_data#0:body$[0].products[5].colors[3].code in ["3683D1","414141"] | resp:GET /catalog/api/v1/categories/all_data#0:body$[0].products[5].colors[3].name in ["BLACK","BLUE"] | …) — add grid rows that separate them, or choose one in decisions.json |  | 18/20 |
| 28 | `POST /order/api/v1/carts/{}/product/{}/color/{}#0` | 201 | ⚠ conditional step seen in 1 row(s), absent in 7 row(s) — need ≥2 rows on each side to infer the condition |  | 6/20 |
| 29 | `GET /order/api/v1/carts/{}#1` | 200 | always |  | 12/12 |
| 30 | `GET /app/views/shoppingCart.html#0` | 200 | always |  | 8/8 |
| 31 | `POST /accountservice/ws/GetAccountByIdRequest#0` | 200 | always |  | 12/13 |
| 32 | `POST /accountservice/ws/GetAccountByIdNewRequest#0` | 200 | always |  | 12/13 |
| 33 | `GET /order/api/v1/carts/{}#2` | 200 | always |  | 12/12 |
| 34 | `POST /order/api/v1/shippingcost/#0` | 200 | always |  | 22/24 |
| 35 | `POST /accountservice/ws/GetAccountPaymentPreferencesRequest#0` | 200 | always |  | 12/13 |
| 36 | `GET /app/order/views/orderPayment-page.html#0` | 200 | always |  | 9/9 |
| 37 | `POST /accountservice/ws/AddSafePayMethodRequest#0` | 200 | ⚠ 42 different conditions fit equally (resp:GET /catalog/api/v1/categories/all_data#1:status == "∅" | resp:GET /catalog/api/v1/products/{}#0:status == "∅" | resp:GET /catalog/api/v1/categories/all_data#0:body$[0].products[0].attributes[5].attributeName == "OPERATING SYSTEM" | resp:GET /catalog/api/v1/categories/all_data#0:body$[0].products[0].attributes[5].attributeValue == "Chrome OS" | …) — add grid rows that separate them, or choose one in decisions.json |  | 12/13 |
| 38 | `POST /accountservice/ws/AddMasterCreditMethodRequest#0` | 200 | ⚠ 37 different conditions fit equally (resp:GET /catalog/api/v1/categories/all_data#0:body$[0].products[3].attributes[4].attributeName in ["MEMORY","PROCESSOR"] | resp:GET /catalog/api/v1/categories/all_data#0:body$[0].products[3].attributes[4].attributeValue in ["8GB DDR3L - 1 DIMM","intel(R) Core(TM) i5-6300HQ"] | resp:GET /catalog/api/v1/categories/all_data#0:body$[1].products[100].attributes[0].attributeName == "DISPLAY SIZE" | resp:GET /catalog/api/v1/categories/all_data#0:body$[1].products[100].attributes[0].attributeValue == "11.6" | …) — add grid rows that separate them, or choose one in decisions.json |  | 12/13 |
| 39 | `POST /order/api/v1/orders/users/{}#0` | 200 | always |  | 37/42 |
| 40 | `DELETE /order/api/v1/carts/{}#0` | 200 | always |  | 12/13 |
| 41 | `GET /order/api/v1/orders/history/lines/users/{}#0` | 200 | always |  | 14/14 |
| 42 | `GET /app/account/views/MyOrders-page.html#0` | 200 | always |  | 9/9 |
| 43 | `POST /accountservice/ws/AccountLogoutRequest#0` | 200 | always |  | 11/13 |

### `GET /#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `""` | constant | core.explain.constant | 16 | 1 |

### `GET /services.properties#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"services.properties"` | constant | core.explain.constant | 16 | 1 |

### `GET /catalog/api/v1/DemoAppConfig/parameters/by_tool/ALL#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"catalog"` (+1 alt) | constant | core.explain.constant | 16 | 1 |
| `path[1]` | ✓ | `"api"` | constant | core.explain.constant | 16 | 1 |
| `path[2]` | ✓ | `"v1"` | constant | core.explain.constant | 16 | 1 |
| `path[3]` | ✓ | `"DemoAppConfig"` | constant | core.explain.constant | 16 | 1 |
| `path[4]` | ✓ | `"parameters"` | constant | core.explain.constant | 16 | 1 |
| `path[5]` | ✓ | `"by_tool"` | constant | core.explain.constant | 16 | 1 |
| `path[6]` | ✓ | `"ALL"` | constant | core.explain.constant | 16 | 1 |
| `cookie.userCart` | ✓ | `"%7B%22userId%22%3A-1%2C%22productsInCart%22%3A%5B%5D%7D"` (+4 alt) | constant | core.explain.constant | 16 | 1 |

### `POST /accountservice/ws/GetAccountConfigurationRequest#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"accountservice"` (+4 alt) | constant | core.explain.constant | 16 | 1 |
| `path[1]` | ✓ | `"ws"` | constant | core.explain.constant | 16 | 1 |
| `path[2]` | ✓ | `"GetAccountConfigurationRequest"` | constant | core.explain.constant | 16 | 1 |
| `header.content-type` | ✓ | `"text/xml; charset=UTF-8"` | constant | core.explain.constant | 16 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+3 alt) | constant | core.explain.baseurl | 16 | 1 |
| `header.soapaction` | ✓ | `"com.advantage.online.store.accountserviceGetAccountConfig..."` | constant | core.explain.constant | 16 | 1 |
| `header.x-requested-with` | ✓ | `"XMLHttpRequest"` | constant | core.explain.constant | 16 | 1 |
| `cookie._ga` | ⚠ explained only by client-side state (cookieJar:_ga); not reproducible in API replay | `cookieJar:_ga` — cookie set by page JavaScript (document.cookie) | derived | core.explain.cookiejar | 10 | 5 |
| `cookie._ga_TBPYED8WSW` | ⚠ explained only by client-side state (cookieJar:_ga_TBPYED8WSW); not reproducible in API replay | `cookieJar:_ga_TBPYED8WSW` — cookie set by page JavaScript (document.cookie) | derived | core.explain.cookiejar | 10 | 5 |
| `cookie.userCart` | ✓ | `"%7B%22userId%22%3A-1%2C%22productsInCart%22%3A%5B%5D%7D"` (+7 alt) | constant | core.explain.constant | 16 | 1 |
| `body` | ✓ | `"<?xml version=\"1.0\" encoding=\"UTF-8\"?><soap:Envelope xmln..."` | constant | core.explain.constant | 16 | 1 |

### `GET /catalog/api/v1/categories#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"catalog"` (+4 alt) | constant | core.explain.constant | 16 | 1 |
| `path[1]` | ✓ | `"api"` (+1 alt) | constant | core.explain.constant | 16 | 1 |
| `path[2]` | ✓ | `"v1"` (+2 alt) | constant | core.explain.constant | 16 | 1 |
| `path[3]` | ✓ | `"categories"` | constant | core.explain.constant | 16 | 1 |
| `cookie._ga` | ⚠ explained only by client-side state (cookieJar:_ga); not reproducible in API replay | `cookieJar:_ga` — cookie set by page JavaScript (document.cookie) | derived | core.explain.cookiejar | 16 | 8 |
| `cookie._ga_TBPYED8WSW` | ⚠ explained only by client-side state (cookieJar:_ga_TBPYED8WSW); not reproducible in API replay | `cookieJar:_ga_TBPYED8WSW` — cookie set by page JavaScript (document.cookie) | derived | core.explain.cookiejar | 16 | 8 |
| `cookie._gat` | ✓ | `"1"` (+2 alt) | constant | core.explain.constant | 16 | 1 |
| `cookie._gid` | ⚠ explained only by client-side state (cookieJar:_gid); not reproducible in API replay | `cookieJar:_gid` — cookie set by page JavaScript (document.cookie) | derived | core.explain.cookiejar | 16 | 8 |
| `cookie.userCart` | ✓ | `"%7B%22userId%22%3A-1%2C%22productsInCart%22%3A%5B%5D%7D"` (+8 alt) | constant | core.explain.constant | 16 | 1 |

### `GET /catalog/api/v1/deals/search#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"catalog"` (+5 alt) | constant | core.explain.constant | 16 | 1 |
| `path[1]` | ✓ | `"api"` (+2 alt) | constant | core.explain.constant | 16 | 1 |
| `path[2]` | ✓ | `"v1"` (+4 alt) | constant | core.explain.constant | 16 | 1 |
| `path[3]` | ✓ | `"deals"` | constant | core.explain.constant | 16 | 1 |
| `path[4]` | ✓ | `"search"` | constant | core.explain.constant | 16 | 1 |
| `query.dealOfTheDay` | ✓ | `"true"` (+6 alt) | constant | core.explain.constant | 16 | 1 |
| `cookie._ga` | ✓ | `req:GET /catalog/api/v1/categories#0:cookie._ga` (+1 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_56EMNRF2S2` | ⚠ explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay | `cookieJar:_ga_56EMNRF2S2` — cookie set by page JavaScript (document.cookie) | derived | core.explain.cookiejar | 16 | 8 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:GET /catalog/api/v1/categories#0:cookie._ga_TBPYED8WSW` (+1 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._gat` | ✓ | `"1"` (+5 alt) | constant | core.explain.constant | 16 | 1 |
| `cookie._gid` | ✓ | `req:GET /catalog/api/v1/categories#0:cookie._gid` (+1 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie.userCart` | ✓ | `"%7B%22userId%22%3A-1%2C%22productsInCart%22%3A%5B%5D%7D"` (+9 alt) | constant | core.explain.constant | 16 | 1 |

### `GET /app/tempFiles/popularProducts.json#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"app"` | constant | core.explain.constant | 16 | 1 |
| `path[1]` | ✓ | `"tempFiles"` | constant | core.explain.constant | 16 | 1 |
| `path[2]` | ✓ | `"popularProducts.json"` | constant | core.explain.constant | 16 | 1 |
| `cookie._ga` | ✓ | `req:GET /catalog/api/v1/deals/search#0:cookie._ga` (+2 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:GET /catalog/api/v1/deals/search#0:cookie._ga_56EMNRF2S2` (+1 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:GET /catalog/api/v1/deals/search#0:cookie._ga_TBPYED8WSW` (+2 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._gat` | ✓ | `"1"` (+8 alt) | constant | core.explain.constant | 16 | 1 |
| `cookie._gid` | ✓ | `req:GET /catalog/api/v1/deals/search#0:cookie._gid` (+2 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie.userCart` | ✓ | `"%7B%22userId%22%3A-1%2C%22productsInCart%22%3A%5B%5D%7D"` (+10 alt) | constant | core.explain.constant | 16 | 1 |

### `GET /app/views/home-page.html#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"app"` (+1 alt) | constant | core.explain.constant | 16 | 1 |
| `path[1]` | ✓ | `"views"` | constant | core.explain.constant | 16 | 1 |
| `path[2]` | ✓ | `"home-page.html"` | constant | core.explain.constant | 16 | 1 |
| `cookie._ga` | ✓ | `req:GET /app/tempFiles/popularProducts.json#0:cookie._ga` (+3 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:GET /app/tempFiles/popularProducts.json#0:cookie._ga_56EMNRF2S2` (+2 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:GET /app/tempFiles/popularProducts.json#0:cookie._ga_TBPYED8WSW` (+3 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._gat` | ✓ | `"1"` (+9 alt) | constant | core.explain.constant | 16 | 1 |
| `cookie._gid` | ✓ | `req:GET /app/tempFiles/popularProducts.json#0:cookie._gid` (+3 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie.userCart` | ✓ | `"%7B%22userId%22%3A-1%2C%22productsInCart%22%3A%5B%5D%7D"` (+11 alt) | constant | core.explain.constant | 16 | 1 |

### `GET /app/user/views/register-page.html#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"app"` (+2 alt) | constant | core.explain.constant | 16 | 1 |
| `path[1]` | ✓ | `"user"` | constant | core.explain.constant | 16 | 1 |
| `path[2]` | ✓ | `"views"` (+1 alt) | constant | core.explain.constant | 16 | 1 |
| `path[3]` | ✓ | `"register-page.html"` | constant | core.explain.constant | 16 | 1 |
| `cookie._ga` | ✓ | `req:GET /css/images/FacebookLogo.png#0:cookie._ga` (+25 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:GET /css/images/FacebookLogo.png#0:cookie._ga_56EMNRF2S2` (+21 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:GET /css/images/FacebookLogo.png#0:cookie._ga_TBPYED8WSW` (+25 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._gat` | ✓ | `"1"` (+31 alt) | constant | core.explain.constant | 16 | 1 |
| `cookie._gid` | ✓ | `req:GET /css/images/FacebookLogo.png#0:cookie._gid` (+25 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie.userCart` | ✓ | `"%7B%22userId%22%3A-1%2C%22productsInCart%22%3A%5B%5D%7D"` (+33 alt) | constant | core.explain.constant | 16 | 1 |

### `POST /accountservice/ws/GetCountriesRequest#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"accountservice"` (+8 alt) | constant | core.explain.constant | 16 | 1 |
| `path[1]` | ✓ | `"ws"` (+1 alt) | constant | core.explain.constant | 16 | 1 |
| `path[2]` | ✓ | `"GetCountriesRequest"` | constant | core.explain.constant | 16 | 1 |
| `header.content-type` | ✓ | `"text/xml; charset=UTF-8"` (+1 alt) | constant | core.explain.constant | 16 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+6 alt) | constant | core.explain.baseurl | 16 | 1 |
| `header.soapaction` | ✓ | `"com.advantage.online.store.accountserviceGetCountriesRequest"` (+1 alt) | constant | core.explain.constant | 16 | 1 |
| `header.x-requested-with` | ✓ | `"XMLHttpRequest"` (+1 alt) | constant | core.explain.constant | 16 | 1 |
| `cookie._ga` | ✓ | `req:GET /app/user/views/register-page.html#0:cookie._ga` (+26 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_56EMNRF2S2` | ⚠ explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay | `cookieJar:_ga_56EMNRF2S2` — cookie set by page JavaScript (document.cookie) | derived | core.explain.cookiejar | 16 | 8 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:GET /app/user/views/register-page.html#0:cookie._ga_TBPYED8WSW` (+26 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._gat` | ✓ | `"1"` (+32 alt) | constant | core.explain.constant | 16 | 1 |
| `cookie._gid` | ✓ | `req:GET /app/user/views/register-page.html#0:cookie._gid` (+26 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie.userCart` | ✓ | `"%7B%22userId%22%3A-1%2C%22productsInCart%22%3A%5B%5D%7D"` (+35 alt) | constant | core.explain.constant | 16 | 1 |
| `body` | ✓ | `"<?xml version=\"1.0\" encoding=\"UTF-8\"?><soap:Envelope xmln..."` (+1 alt) | constant | core.explain.constant | 16 | 1 |

### `POST /accountservice/ws/AccountCreateRequest#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"accountservice"` (+12 alt) | constant | core.explain.constant | 16 | 1 |
| `path[1]` | ✓ | `"ws"` (+2 alt) | constant | core.explain.constant | 16 | 1 |
| `path[2]` | ✓ | `"AccountCreateRequest"` | constant | core.explain.constant | 16 | 1 |
| `header.content-type` | ✓ | `"text/xml; charset=UTF-8"` (+2 alt) | constant | core.explain.constant | 16 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+7 alt) | constant | core.explain.baseurl | 16 | 1 |
| `header.soapaction` | ✓ | `"com.advantage.online.store.accountserviceAccountCreateReq..."` (+2 alt) | constant | core.explain.constant | 16 | 1 |
| `header.x-requested-with` | ✓ | `"XMLHttpRequest"` (+2 alt) | constant | core.explain.constant | 16 | 1 |
| `cookie._ga` | ✓ | `req:GET /css/images/Check.png#0:cookie._ga` (+29 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:GET /css/images/Check.png#0:cookie._ga_56EMNRF2S2` (+3 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:GET /css/images/Check.png#0:cookie._ga_TBPYED8WSW` (+29 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._gat` | ✓ | `"1"` (+35 alt) | constant | core.explain.constant | 16 | 1 |
| `cookie._gid` | ✓ | `req:GET /css/images/Check.png#0:cookie._gid` (+29 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie.userCart` | ✓ | `"%7B%22userId%22%3A-1%2C%22productsInCart%22%3A%5B%5D%7D"` (+38 alt) | constant | core.explain.constant | 16 | 1 |
| `body` | ⚠ no heuristic explains it (unexplained) — note: in 16/16 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 16 | 8 |

### `POST /accountservice/ws/AccountLoginRequest#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"accountservice"` (+16 alt) | constant | core.explain.constant | 16 | 1 |
| `path[1]` | ✓ | `"ws"` (+3 alt) | constant | core.explain.constant | 16 | 1 |
| `path[2]` | ✓ | `"AccountLoginRequest"` | constant | core.explain.constant | 16 | 1 |
| `header.content-type` | ✓ | `"text/xml; charset=UTF-8"` (+3 alt) | constant | core.explain.constant | 16 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+8 alt) | constant | core.explain.baseurl | 16 | 1 |
| `header.soapaction` | ✓ | `"com.advantage.online.store.accountserviceAccountLoginRequest"` (+3 alt) | constant | core.explain.constant | 16 | 1 |
| `header.x-requested-with` | ✓ | `"XMLHttpRequest"` (+3 alt) | constant | core.explain.constant | 16 | 1 |
| `cookie._ga` | ✓ | `req:POST /accountservice/ws/AccountCreateRequest#0:cookie._ga` (+30 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_56EMNRF2S2` | ⚠ explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay | `cookieJar:_ga_56EMNRF2S2` — cookie set by page JavaScript (document.cookie) | derived | core.explain.cookiejar | 16 | 8 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:POST /accountservice/ws/AccountCreateRequest#0:cookie._ga_TBPYED8WSW` (+30 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._gat` | ✓ | `"1"` (+36 alt) | constant | core.explain.constant | 16 | 1 |
| `cookie._gid` | ✓ | `req:POST /accountservice/ws/AccountCreateRequest#0:cookie._gid` (+30 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie.userCart` | ✓ | `"%7B%22userId%22%3A-1%2C%22productsInCart%22%3A%5B%5D%7D"` (+39 alt) | constant | core.explain.constant | 16 | 1 |
| `body` | ⚠ no heuristic explains it (unexplained) — note: in 16/16 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 16 | 8 |

### `GET /order/api/v1/carts/{}#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"order"` | constant | core.explain.constant | 16 | 1 |
| `path[1]` | ✓ | `"api"` (+3 alt) | constant | core.explain.constant | 16 | 1 |
| `path[2]` | ✓ | `"v1"` (+7 alt) | constant | core.explain.constant | 16 | 1 |
| `path[3]` | ✓ | `"carts"` | constant | core.explain.constant | 16 | 1 |
| `path[4]` | ✓ | `between(resp:POST /accountservice/ws/AccountLoginRequest#0:raw; {"before":"<ns2:userId>","after":"<"})` — embedded value (+1 alt) | correlated | core.explain.correlate | 16 | 8 |
| `header.authorization` | ⚠ no heuristic explains it (unexplained) — note: in 16/16 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 16 | 8 |
| `cookie._ga` | ✓ | `req:POST /accountservice/ws/AccountLoginRequest#0:cookie._ga` (+31 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:POST /accountservice/ws/AccountLoginRequest#0:cookie._ga_56EMNRF2S2` (+1 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:POST /accountservice/ws/AccountLoginRequest#0:cookie._ga_TBPYED8WSW` (+31 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._gat` | ✓ | `"1"` (+37 alt) | constant | core.explain.constant | 16 | 1 |
| `cookie._gid` | ✓ | `req:POST /accountservice/ws/AccountLoginRequest#0:cookie._gid` (+31 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie.userCart` | ✓ | `"%7B%22userId%22%3A-1%2C%22productsInCart%22%3A%5B%5D%7D"` (+40 alt) | constant | core.explain.constant | 16 | 1 |

### `GET /catalog/api/v1/categories/all_data#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"catalog"` (+11 alt) | constant | core.explain.constant | 16 | 1 |
| `path[1]` | ✓ | `"api"` (+4 alt) | constant | core.explain.constant | 16 | 1 |
| `path[2]` | ✓ | `"v1"` (+8 alt) | constant | core.explain.constant | 16 | 1 |
| `path[3]` | ✓ | `"categories"` (+2 alt) | constant | core.explain.constant | 16 | 1 |
| `path[4]` | ✓ | `"all_data"` | constant | core.explain.constant | 16 | 1 |
| `cookie._ga` | ✓ | `req:GET /order/api/v1/carts/{}#0:cookie._ga` (+32 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:GET /order/api/v1/carts/{}#0:cookie._ga_56EMNRF2S2` (+2 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:GET /order/api/v1/carts/{}#0:cookie._ga_TBPYED8WSW` (+32 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._gat` | ✓ | `"1"` (+38 alt) | constant | core.explain.constant | 16 | 1 |
| `cookie._gid` | ✓ | `req:GET /order/api/v1/carts/{}#0:cookie._gid` (+32 alt) | correlated | core.explain.correlate | 16 | 8 |

### `GET /catalog/api/v1/products/search#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"catalog"` (+12 alt) | constant | core.explain.constant | 16 | 1 |
| `path[1]` | ✓ | `"api"` (+5 alt) | constant | core.explain.constant | 16 | 1 |
| `path[2]` | ✓ | `"v1"` (+43 alt) | constant | core.explain.constant | 16 | 1 |
| `path[3]` | ✓ | `"products"` (+46 alt) | constant | core.explain.constant | 16 | 1 |
| `path[4]` | ✓ | `"search"` (+2 alt) | constant | core.explain.constant | 16 | 1 |
| `query.name` | ✓ | `input.searchTerm` | input | core.explain.input | 16 | 6 |
| `cookie._ga` | ✓ | `req:GET /catalog/api/v1/categories/all_data#0:cookie._ga` (+33 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:GET /catalog/api/v1/categories/all_data#0:cookie._ga_56EMNRF2S2` (+3 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:GET /catalog/api/v1/categories/all_data#0:cookie._ga_TBPYED8WSW` (+33 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._gat` | ✓ | `"1"` (+73 alt) | constant | core.explain.constant | 16 | 1 |
| `cookie._gid` | ✓ | `req:GET /catalog/api/v1/categories/all_data#0:cookie._gid` (+33 alt) | correlated | core.explain.correlate | 16 | 8 |

### `GET /app/views/search-page.html#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"app"` (+3 alt) | constant | core.explain.constant | 16 | 1 |
| `path[1]` | ✓ | `"views"` (+2 alt) | constant | core.explain.constant | 16 | 1 |
| `path[2]` | ✓ | `"search-page.html"` (+2 alt) | constant | core.explain.constant | 16 | 1 |
| `cookie._ga` | ✓ | `req:GET /catalog/api/v1/products/search#0:cookie._ga` (+34 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:GET /catalog/api/v1/products/search#0:cookie._ga_56EMNRF2S2` (+4 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:GET /catalog/api/v1/products/search#0:cookie._ga_TBPYED8WSW` (+34 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._gat` | ✓ | `"1"` (+75 alt) | constant | core.explain.constant | 16 | 1 |
| `cookie._gid` | ✓ | `req:GET /catalog/api/v1/products/search#0:cookie._gid` (+34 alt) | correlated | core.explain.correlate | 16 | 8 |

### `GET /catalog/api/v1/categories/all_data#1`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"catalog"` (+16 alt) | constant | core.explain.constant | 12 | 1 |
| `path[1]` | ✓ | `"api"` (+6 alt) | constant | core.explain.constant | 12 | 1 |
| `path[2]` | ✓ | `"v1"` (+45 alt) | constant | core.explain.constant | 12 | 1 |
| `path[3]` | ✓ | `"categories"` (+3 alt) | constant | core.explain.constant | 12 | 1 |
| `path[4]` | ✓ | `"all_data"` (+1 alt) | constant | core.explain.constant | 12 | 1 |
| `cookie._ga` | ✓ | `req:GET /catalog/fetchImage#7:cookie._ga` (+39 alt) | correlated | core.explain.correlate | 12 | 6 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:GET /catalog/fetchImage#7:cookie._ga_56EMNRF2S2` (+4 alt) | correlated | core.explain.correlate | 12 | 6 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:GET /catalog/fetchImage#7:cookie._ga_TBPYED8WSW` (+39 alt) | correlated | core.explain.correlate | 12 | 6 |
| `cookie._gat` | ✓ | `"1"` (+80 alt) | constant | core.explain.constant | 12 | 1 |
| `cookie._gid` | ✓ | `req:GET /catalog/fetchImage#7:cookie._gid` (+39 alt) | correlated | core.explain.correlate | 12 | 6 |

### `GET /catalog/api/v1/products/{}#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"catalog"` (+17 alt) | constant | core.explain.constant | 12 | 1 |
| `path[1]` | ✓ | `"api"` (+7 alt) | constant | core.explain.constant | 12 | 1 |
| `path[2]` | ✓ | `"v1"` (+80 alt) | constant | core.explain.constant | 12 | 1 |
| `path[3]` | ✓ | `"products"` (+48 alt) | constant | core.explain.constant | 12 | 1 |
| `path[4]` | ✓ | `pickJson(resp:GET /catalog/api/v1/products/search#0:json, input.productName; {"arr":"$[0].products","key":"$.productName","field":"$.productId"})` — record looked up by key | correlated | learned.explain.keyed-lookup | 12 | 6 |
| `cookie._ga` | ✓ | `req:GET /catalog/api/v1/categories/all_data#1:cookie._ga` (+40 alt) | correlated | core.explain.correlate | 12 | 6 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:GET /catalog/api/v1/categories/all_data#1:cookie._ga_56EMNRF2S2` (+5 alt) | correlated | core.explain.correlate | 12 | 6 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:GET /catalog/api/v1/categories/all_data#1:cookie._ga_TBPYED8WSW` (+40 alt) | correlated | core.explain.correlate | 12 | 6 |
| `cookie._gat` | ✓ | `"1"` (+115 alt) | constant | core.explain.constant | 12 | 1 |
| `cookie._gid` | ✓ | `req:GET /catalog/api/v1/categories/all_data#1:cookie._gid` (+40 alt) | correlated | core.explain.correlate | 12 | 6 |

### `GET /catalog/api/v1/categories/{}/products#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"catalog"` (+21 alt) | constant | core.explain.constant | 10 | 1 |
| `path[1]` | ✓ | `"api"` (+8 alt) | constant | core.explain.constant | 10 | 1 |
| `path[2]` | ✓ | `"v1"` (+81 alt) | constant | core.explain.constant | 10 | 1 |
| `path[3]` | ✓ | `"categories"` (+4 alt) | constant | core.explain.constant | 10 | 1 |
| `path[4]` | ✓ | `resp:GET /catalog/api/v1/products/{}#0:body$.categoryId` (+8 alt) | correlated | core.explain.correlate | 10 | 3 |
| `path[5]` | ✓ | `"products"` (+49 alt) | constant | core.explain.constant | 10 | 1 |
| `cookie._ga` | ✓ | `req:GET /catalog/api/v1/products/{}#0:cookie._ga` (+44 alt) | correlated | core.explain.correlate | 10 | 5 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:GET /catalog/api/v1/products/{}#0:cookie._ga_56EMNRF2S2` (+9 alt) | correlated | core.explain.correlate | 10 | 5 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:GET /catalog/api/v1/products/{}#0:cookie._ga_TBPYED8WSW` (+44 alt) | correlated | core.explain.correlate | 10 | 5 |
| `cookie._gat` | ✓ | `"1"` (+119 alt) | constant | core.explain.constant | 10 | 1 |
| `cookie._gid` | ✓ | `req:GET /catalog/api/v1/products/{}#0:cookie._gid` (+44 alt) | correlated | core.explain.correlate | 10 | 5 |

### `GET /app/views/product-page.html#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"app"` (+4 alt) | constant | core.explain.constant | 16 | 1 |
| `path[1]` | ✓ | `"views"` (+3 alt) | constant | core.explain.constant | 16 | 1 |
| `path[2]` | ✓ | `"product-page.html"` | constant | core.explain.constant | 16 | 1 |
| `cookie._ga` | ✓ | `req:GET /catalog/fetchImage#6:cookie._ga` (+38 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:GET /catalog/fetchImage#6:cookie._ga_56EMNRF2S2` (+3 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:GET /catalog/fetchImage#6:cookie._ga_TBPYED8WSW` (+38 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._gat` | ✓ | `"1"` (+79 alt) | constant | core.explain.constant | 16 | 1 |
| `cookie._gid` | ✓ | `req:GET /catalog/fetchImage#6:cookie._gid` (+38 alt) | correlated | core.explain.correlate | 16 | 8 |

### `GET /catalog/api/v1/MostPopularComments#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "catalog") |  |  |  | 2 | 1 |
| `path[1]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "api") |  |  |  | 2 | 1 |
| `path[2]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "v1") |  |  |  | 2 | 1 |
| `path[3]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "MostPopularComments") |  |  |  | 2 | 1 |
| `cookie._ga` | ✓ | `"GA1.2.994389179." + clock:epochS` — time embedded in constant text (+40 alt) | clock | learned.explain.embedded-clock | 2 | 1 |
| `cookie._ga_56EMNRF2S2` | ✓ | `"GS2.2.s" + clock:epochS + "$o1$g1$t1795623659$j52$l0$h0"` — time embedded in constant text (+2 alt) | clock | learned.explain.embedded-clock | 2 | 1 |
| `cookie._ga_TBPYED8WSW` | ✓ | `"GS2.1.s" + clock:epochS + "$o1$g0$t1795623651$j60$l0$h0"` — time embedded in constant text (+42 alt) | clock | learned.explain.embedded-clock | 2 | 1 |
| `cookie._gat` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "1") |  |  |  | 2 | 1 |
| `cookie._gid` | ✓ | `"GA1.2.1004587394." + clock:epochS` — time embedded in constant text (+40 alt) | clock | learned.explain.embedded-clock | 2 | 1 |

### `POST /order/api/v1/carts/{}/product/{}/color/DD3A5B#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "order") |  |  |  | 2 | 1 |
| `path[1]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "api") |  |  |  | 2 | 1 |
| `path[2]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "v1") |  |  |  | 2 | 1 |
| `path[3]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "carts") |  |  |  | 2 | 1 |
| `path[4]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "740041371") |  |  |  | 2 | 1 |
| `path[5]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "product") |  |  |  | 2 | 1 |
| `path[6]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "24") |  |  |  | 2 | 1 |
| `path[7]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "color") |  |  |  | 2 | 1 |
| `path[8]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "DD3A5B") |  |  |  | 2 | 1 |
| `query.quantity` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "2") |  |  |  | 2 | 1 |
| `header.authorization` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "Basic «redacted:credentials»") |  |  |  | 2 | 1 |
| `header.content-type` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "application/x-www-form-urlencoded") |  |  |  | 2 | 1 |
| `header.origin` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess {baseUrl}) |  |  |  | 2 | 1 |
| `cookie._ga` | ✓ | `"GA1.2.915277301." + clock:epochS` — time embedded in constant text (+48 alt) | clock | learned.explain.embedded-clock | 2 | 1 |
| `cookie._ga_56EMNRF2S2` | ✓ | `"GS2.2.s" + clock:epochS + "$o1$g1$t1795623226$j52$l0$h0"` — time embedded in constant text (+14 alt) | clock | learned.explain.embedded-clock | 2 | 1 |
| `cookie._ga_TBPYED8WSW` | ✓ | `"GS2.1.s" + clock:epochS + "$o1$g0$t1795623218$j60$l0$h0"` — time embedded in constant text (+49 alt) | clock | learned.explain.embedded-clock | 2 | 1 |
| `cookie._gat` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "1") |  |  |  | 2 | 1 |
| `cookie._gid` | ✓ | `"GA1.2.819419098." + clock:epochS` — time embedded in constant text (+48 alt) | clock | learned.explain.embedded-clock | 2 | 1 |
| `cookie.JSESSIONID` | ✓ | `cookieJar:JSESSIONID` (+2 alt) | cookie | core.explain.cookiejar | 2 | 1 |
| `form.sessionId` | ✓ | `resp:GET /order/api/v1/carts/{}#0:setcookie.JSESSIONID` (+1 alt) | correlated | core.explain.correlate | 2 | 1 |

### `POST /order/api/v1/carts/{}/product/{}/color/55CDD5#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "order") |  |  |  | 2 | 1 |
| `path[1]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "api") |  |  |  | 2 | 1 |
| `path[2]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "v1") |  |  |  | 2 | 1 |
| `path[3]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "carts") |  |  |  | 2 | 1 |
| `path[4]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "865835633") |  |  |  | 2 | 1 |
| `path[5]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "product") |  |  |  | 2 | 1 |
| `path[6]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "12") |  |  |  | 2 | 1 |
| `path[7]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "color") |  |  |  | 2 | 1 |
| `path[8]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "55CDD5") |  |  |  | 2 | 1 |
| `query.quantity` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "4") |  |  |  | 2 | 1 |
| `header.authorization` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "Basic «redacted:credentials»") |  |  |  | 2 | 1 |
| `header.content-type` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "application/x-www-form-urlencoded") |  |  |  | 2 | 1 |
| `header.origin` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess {baseUrl}) |  |  |  | 2 | 1 |
| `cookie._ga` | ✓ | `"GA1.2.994389179." + clock:epochS` — time embedded in constant text (+44 alt) | clock | learned.explain.embedded-clock | 2 | 1 |
| `cookie._ga_56EMNRF2S2` | ✓ | `"GS2.2.s" + clock:epochS + "$o1$g1$t1795623659$j52$l0$h0"` — time embedded in constant text (+6 alt) | clock | learned.explain.embedded-clock | 2 | 1 |
| `cookie._ga_TBPYED8WSW` | ✓ | `"GS2.1.s" + clock:epochS + "$o1$g0$t1795623651$j60$l0$h0"` — time embedded in constant text (+46 alt) | clock | learned.explain.embedded-clock | 2 | 1 |
| `cookie._gat` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "1") |  |  |  | 2 | 1 |
| `cookie._gid` | ✓ | `"GA1.2.1004587394." + clock:epochS` — time embedded in constant text (+44 alt) | clock | learned.explain.embedded-clock | 2 | 1 |
| `cookie.JSESSIONID` | ✓ | `cookieJar:JSESSIONID` (+2 alt) | cookie | core.explain.cookiejar | 2 | 1 |
| `form.sessionId` | ✓ | `resp:GET /order/api/v1/carts/{}#0:setcookie.JSESSIONID` (+1 alt) | correlated | core.explain.correlate | 2 | 1 |

### `POST /order/api/v1/carts/{}/product/{}/color/C3C3C3#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "order") |  |  |  | 2 | 1 |
| `path[1]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "api") |  |  |  | 2 | 1 |
| `path[2]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "v1") |  |  |  | 2 | 1 |
| `path[3]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "carts") |  |  |  | 2 | 1 |
| `path[4]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "776817796") |  |  |  | 2 | 1 |
| `path[5]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "product") |  |  |  | 2 | 1 |
| `path[6]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "18") |  |  |  | 2 | 1 |
| `path[7]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "color") |  |  |  | 2 | 1 |
| `path[8]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "C3C3C3") |  |  |  | 2 | 1 |
| `query.quantity` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "1") |  |  |  | 2 | 1 |
| `header.authorization` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "Basic «redacted:credentials»") |  |  |  | 2 | 1 |
| `header.content-type` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "application/x-www-form-urlencoded") |  |  |  | 2 | 1 |
| `header.origin` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess {baseUrl}) |  |  |  | 2 | 1 |
| `cookie._ga` | ✓ | `"GA1.2.1621451226." + clock:epochS` — time embedded in constant text (+49 alt) | clock | learned.explain.embedded-clock | 2 | 1 |
| `cookie._ga_56EMNRF2S2` | ✓ | `"GS2.2.s" + clock:epochS + "$o1$g1$t1795623442$j52$l0$h0"` — time embedded in constant text (+8 alt) | clock | learned.explain.embedded-clock | 2 | 1 |
| `cookie._ga_TBPYED8WSW` | ✓ | `"GS2.1.s" + clock:epochS + "$o1$g0$t1795623434$j60$l0$h0"` — time embedded in constant text (+51 alt) | clock | learned.explain.embedded-clock | 2 | 1 |
| `cookie._gat` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "1") |  |  |  | 2 | 1 |
| `cookie._gid` | ✓ | `"GA1.2.1809700420." + clock:epochS` — time embedded in constant text (+49 alt) | clock | learned.explain.embedded-clock | 2 | 1 |
| `cookie.JSESSIONID` | ✓ | `cookieJar:JSESSIONID` (+2 alt) | cookie | core.explain.cookiejar | 2 | 1 |
| `form.sessionId` | ✓ | `resp:GET /order/api/v1/carts/{}#0:setcookie.JSESSIONID` (+1 alt) | correlated | core.explain.correlate | 2 | 1 |

### `POST /order/api/v1/carts/{}/product/{}/color/3683D1#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "order") |  |  |  | 2 | 1 |
| `path[1]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "api") |  |  |  | 2 | 1 |
| `path[2]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "v1") |  |  |  | 2 | 1 |
| `path[3]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "carts") |  |  |  | 2 | 1 |
| `path[4]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "200422907") |  |  |  | 2 | 1 |
| `path[5]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "product") |  |  |  | 2 | 1 |
| `path[6]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "21") |  |  |  | 2 | 1 |
| `path[7]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "color") |  |  |  | 2 | 1 |
| `path[8]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "3683D1") |  |  |  | 2 | 1 |
| `query.quantity` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "1") |  |  |  | 2 | 1 |
| `header.authorization` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "Basic «redacted:credentials»") |  |  |  | 2 | 1 |
| `header.content-type` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "application/x-www-form-urlencoded") |  |  |  | 2 | 1 |
| `header.origin` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess {baseUrl}) |  |  |  | 2 | 1 |
| `cookie._ga` | ✓ | `"GA1.2.235646889." + clock:epochS` — time embedded in constant text (+52 alt) | clock | learned.explain.embedded-clock | 2 | 1 |
| `cookie._ga_56EMNRF2S2` | ✓ | `"GS2.2.s" + clock:epochS + "$o1$g1$t1795623550$j52$l0$h0"` — time embedded in constant text (+6 alt) | clock | learned.explain.embedded-clock | 2 | 1 |
| `cookie._ga_TBPYED8WSW` | ✓ | `"GS2.1.s" + clock:epochS + "$o1$g0$t1795623542$j60$l0$h0"` — time embedded in constant text (+54 alt) | clock | learned.explain.embedded-clock | 2 | 1 |
| `cookie._gat` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "1") |  |  |  | 2 | 1 |
| `cookie._gid` | ✓ | `"GA1.2.744472606." + clock:epochS` — time embedded in constant text (+52 alt) | clock | learned.explain.embedded-clock | 2 | 1 |
| `cookie.JSESSIONID` | ✓ | `cookieJar:JSESSIONID` (+8 alt) | cookie | core.explain.cookiejar | 2 | 1 |
| `form.sessionId` | ✓ | `resp:GET /order/api/v1/carts/{}#0:setcookie.JSESSIONID` (+7 alt) | correlated | core.explain.correlate | 2 | 1 |

### `POST /order/api/v1/carts/{}/product/{}/color/FFFFFF#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "order") |  |  |  | 2 | 1 |
| `path[1]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "api") |  |  |  | 2 | 1 |
| `path[2]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "v1") |  |  |  | 2 | 1 |
| `path[3]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "carts") |  |  |  | 2 | 1 |
| `path[4]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "257880437") |  |  |  | 2 | 1 |
| `path[5]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "product") |  |  |  | 2 | 1 |
| `path[6]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "28") |  |  |  | 2 | 1 |
| `path[7]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "color") |  |  |  | 2 | 1 |
| `path[8]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "FFFFFF") |  |  |  | 2 | 1 |
| `query.quantity` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "2") |  |  |  | 2 | 1 |
| `header.authorization` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "Basic «redacted:credentials»") |  |  |  | 2 | 1 |
| `header.content-type` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "application/x-www-form-urlencoded") |  |  |  | 2 | 1 |
| `header.origin` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess {baseUrl}) |  |  |  | 2 | 1 |
| `cookie._ga` | ✓ | `"GA1.2.708599408." + clock:epochS` — time embedded in constant text (+52 alt) | clock | learned.explain.embedded-clock | 2 | 1 |
| `cookie._ga_56EMNRF2S2` | ✓ | `"GS2.2.s" + clock:epochS + "$o1$g1$t1795623767$j52$l0$h0"` — time embedded in constant text (+7 alt) | clock | learned.explain.embedded-clock | 2 | 1 |
| `cookie._ga_TBPYED8WSW` | ✓ | `"GS2.1.s" + clock:epochS + "$o1$g0$t1795623759$j60$l0$h0"` — time embedded in constant text (+54 alt) | clock | learned.explain.embedded-clock | 2 | 1 |
| `cookie._gat` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "1") |  |  |  | 2 | 1 |
| `cookie._gid` | ✓ | `"GA1.2.146324425." + clock:epochS` — time embedded in constant text (+52 alt) | clock | learned.explain.embedded-clock | 2 | 1 |
| `cookie.JSESSIONID` | ✓ | `cookieJar:JSESSIONID` (+2 alt) | cookie | core.explain.cookiejar | 2 | 1 |
| `form.sessionId` | ✓ | `resp:GET /order/api/v1/carts/{}#0:setcookie.JSESSIONID` (+1 alt) | correlated | core.explain.correlate | 2 | 1 |

### `POST /order/api/v1/carts/{}/product/{}/color/FCC23D#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"order"` (+1 alt) | constant | core.explain.constant | 4 | 1 |
| `path[1]` | ✓ | `"api"` (+9 alt) | constant | core.explain.constant | 4 | 1 |
| `path[2]` | ✓ | `"v1"` (+83 alt) | constant | core.explain.constant | 4 | 1 |
| `path[3]` | ✓ | `"carts"` (+1 alt) | constant | core.explain.constant | 4 | 1 |
| `path[4]` | ✓ | `resp:GET /order/api/v1/carts/{}#0:body$.userId` (+3 alt) | correlated | core.explain.correlate | 4 | 2 |
| `path[5]` | ✓ | `"product"` (+70 alt) | constant | core.explain.constant | 4 | 1 |
| `path[6]` | ⚠ low-entropy value with 5 competing explanations (resp:GET /catalog/api/v1/products/{}#0:body$.productId \| req:GET /catalog/api/v1/products/{}#0:path[4] \| resp:GET /catalog/api/v1/products/search#0:body$[0].products[2].productId \| pickJson(resp:GET /catalog/api/v1/categories/{}/products#0:json, input.productName; {"arr":"$.products","key":"$.productName","field":"$.productId"})) — add more varied rows, or choose one in decisions.json |  |  |  | 4 | 2 |
| `path[7]` | ✓ | `"color"` (+3 alt) | constant | core.explain.constant | 4 | 1 |
| `path[8]` | ✓ | `"FCC23D"` (+33 alt) | constant | core.explain.constant | 4 | 1 |
| `query.quantity` | ⚠ low-entropy value with 2 competing explanations (input.quantity \| resp:GET /catalog/api/v1/categories/{}/products#0:len:body$.products[3].colors) — add more varied rows, or choose one in decisions.json |  |  |  | 4 | 2 |
| `header.authorization` | ✓ | `req:GET /order/api/v1/carts/{}#0:header.authorization` | correlated | core.explain.correlate | 4 | 2 |
| `header.content-type` | ✓ | `"application/x-www-form-urlencoded"` | constant | core.explain.constant | 4 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+9 alt) | constant | core.explain.baseurl | 4 | 1 |
| `cookie._ga` | ✓ | `req:GET /css/images/review_Left_disabled.png#0:cookie._ga` (+50 alt) | correlated | core.explain.correlate | 4 | 2 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:GET /css/images/review_Left_disabled.png#0:cookie._ga_56EMNRF2S2` (+15 alt) | correlated | core.explain.correlate | 4 | 2 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:GET /css/images/review_Left_disabled.png#0:cookie._ga_TBPYED8WSW` (+50 alt) | correlated | core.explain.correlate | 4 | 2 |
| `cookie._gat` | ✓ | `"1"` (+126 alt) | constant | core.explain.constant | 4 | 1 |
| `cookie._gid` | ✓ | `req:GET /css/images/review_Left_disabled.png#0:cookie._gid` (+50 alt) | correlated | core.explain.correlate | 4 | 2 |
| `cookie.JSESSIONID` | ✓ | `cookieJar:JSESSIONID` (+2 alt) | cookie | core.explain.cookiejar | 4 | 2 |
| `form.sessionId` | ✓ | `resp:GET /order/api/v1/carts/{}#0:body$.sessionId` (+1 alt) | correlated | core.explain.correlate | 4 | 2 |

### `POST /order/api/v1/carts/{}/product/{}/color/{}#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "order") |  |  |  | 2 | 1 |
| `path[1]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "api") |  |  |  | 2 | 1 |
| `path[2]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "v1") |  |  |  | 2 | 1 |
| `path[3]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "carts") |  |  |  | 2 | 1 |
| `path[4]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "101059530") |  |  |  | 2 | 1 |
| `path[5]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "product") |  |  |  | 2 | 1 |
| `path[6]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "30") |  |  |  | 2 | 1 |
| `path[7]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "color") |  |  |  | 2 | 1 |
| `path[8]` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "545195") |  |  |  | 2 | 1 |
| `query.quantity` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "3") |  |  |  | 2 | 1 |
| `header.authorization` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "Basic «redacted:credentials»") |  |  |  | 2 | 1 |
| `header.content-type` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "application/x-www-form-urlencoded") |  |  |  | 2 | 1 |
| `header.origin` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess {baseUrl}) |  |  |  | 2 | 1 |
| `cookie._ga` | ✓ | `"GA1.2.454592122." + clock:epochS` — time embedded in constant text (+52 alt) | clock | learned.explain.embedded-clock | 2 | 1 |
| `cookie._ga_56EMNRF2S2` | ✓ | `"GS2.2.s" + clock:epochS + "$o1$g1$t1795623334$j52$l0$h0"` — time embedded in constant text (+7 alt) | clock | learned.explain.embedded-clock | 2 | 1 |
| `cookie._ga_TBPYED8WSW` | ✓ | `"GS2.1.s" + clock:epochS + "$o1$g0$t1795623326$j60$l0$h0"` — time embedded in constant text (+53 alt) | clock | learned.explain.embedded-clock | 2 | 1 |
| `cookie._gat` | ⚠ seen in only one grid row — cannot tell a constant from a row-specific value (best guess "1") |  |  |  | 2 | 1 |
| `cookie._gid` | ✓ | `"GA1.2.1508802504." + clock:epochS` — time embedded in constant text (+52 alt) | clock | learned.explain.embedded-clock | 2 | 1 |
| `cookie.JSESSIONID` | ✓ | `cookieJar:JSESSIONID` (+2 alt) | cookie | core.explain.cookiejar | 2 | 1 |
| `form.sessionId` | ✓ | `resp:GET /order/api/v1/carts/{}#0:setcookie.JSESSIONID` (+1 alt) | correlated | core.explain.correlate | 2 | 1 |

### `GET /order/api/v1/carts/{}#1`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"order"` (+1 alt) | constant | core.explain.constant | 16 | 1 |
| `path[1]` | ✓ | `"api"` (+6 alt) | constant | core.explain.constant | 16 | 1 |
| `path[2]` | ✓ | `"v1"` (+45 alt) | constant | core.explain.constant | 16 | 1 |
| `path[3]` | ✓ | `"carts"` (+1 alt) | constant | core.explain.constant | 16 | 1 |
| `path[4]` | ✓ | `resp:GET /order/api/v1/carts/{}#0:body$.userId` (+3 alt) | correlated | core.explain.correlate | 16 | 8 |
| `header.authorization` | ✓ | `req:GET /order/api/v1/carts/{}#0:header.authorization` | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga` | ✓ | `req:GET /css/images/review_Left_disabled.png#0:cookie._ga` (+42 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:GET /css/images/review_Left_disabled.png#0:cookie._ga_56EMNRF2S2` (+3 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:GET /css/images/review_Left_disabled.png#0:cookie._ga_TBPYED8WSW` (+42 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._gat` | ✓ | `"1"` (+83 alt) | constant | core.explain.constant | 16 | 1 |
| `cookie._gid` | ✓ | `req:GET /css/images/review_Left_disabled.png#0:cookie._gid` (+42 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie.JSESSIONID` | ✓ | `cookieJar:JSESSIONID` | cookie | core.explain.cookiejar | 16 | 8 |

### `GET /app/views/shoppingCart.html#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"app"` (+5 alt) | constant | core.explain.constant | 16 | 1 |
| `path[1]` | ✓ | `"views"` (+4 alt) | constant | core.explain.constant | 16 | 1 |
| `path[2]` | ✓ | `"shoppingCart.html"` | constant | core.explain.constant | 16 | 1 |
| `cookie._ga` | ✓ | `req:GET /order/api/v1/carts/{}#1:cookie._ga` (+43 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:GET /order/api/v1/carts/{}#1:cookie._ga_56EMNRF2S2` (+4 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:GET /order/api/v1/carts/{}#1:cookie._ga_TBPYED8WSW` (+43 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._gat` | ✓ | `"1"` (+85 alt) | constant | core.explain.constant | 16 | 1 |
| `cookie._gid` | ✓ | `req:GET /order/api/v1/carts/{}#1:cookie._gid` (+43 alt) | correlated | core.explain.correlate | 16 | 8 |

### `POST /accountservice/ws/GetAccountByIdRequest#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"accountservice"` (+20 alt) | constant | core.explain.constant | 16 | 1 |
| `path[1]` | ✓ | `"ws"` (+4 alt) | constant | core.explain.constant | 16 | 1 |
| `path[2]` | ✓ | `"GetAccountByIdRequest"` | constant | core.explain.constant | 16 | 1 |
| `header.content-type` | ✓ | `"text/xml; charset=UTF-8"` (+9 alt) | constant | core.explain.constant | 16 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+9 alt) | constant | core.explain.baseurl | 16 | 1 |
| `header.soapaction` | ✓ | `"com.advantage.online.store.accountserviceGetAccountByIdRe..."` (+4 alt) | constant | core.explain.constant | 16 | 1 |
| `header.x-requested-with` | ✓ | `"XMLHttpRequest"` (+4 alt) | constant | core.explain.constant | 16 | 1 |
| `cookie._ga` | ✓ | `req:GET /css/images/SafePay.png#0:cookie._ga` (+46 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:GET /css/images/SafePay.png#0:cookie._ga_56EMNRF2S2` (+2 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:GET /css/images/SafePay.png#0:cookie._ga_TBPYED8WSW` (+46 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._gat` | ✓ | `"1"` (+88 alt) | constant | core.explain.constant | 16 | 1 |
| `cookie._gid` | ✓ | `req:GET /css/images/SafePay.png#0:cookie._gid` (+46 alt) | correlated | core.explain.correlate | 16 | 8 |
| `body` | ⚠ no heuristic explains it (unexplained) — note: in 16/16 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 16 | 8 |

### `POST /accountservice/ws/GetAccountByIdNewRequest#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"accountservice"` (+24 alt) | constant | core.explain.constant | 16 | 1 |
| `path[1]` | ✓ | `"ws"` (+5 alt) | constant | core.explain.constant | 16 | 1 |
| `path[2]` | ✓ | `"GetAccountByIdNewRequest"` | constant | core.explain.constant | 16 | 1 |
| `header.content-type` | ✓ | `"text/xml; charset=UTF-8"` (+10 alt) | constant | core.explain.constant | 16 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+10 alt) | constant | core.explain.baseurl | 16 | 1 |
| `header.soapaction` | ✓ | `"com.advantage.online.store.accountserviceGetAccountByIdNe..."` (+5 alt) | constant | core.explain.constant | 16 | 1 |
| `header.x-requested-with` | ✓ | `"XMLHttpRequest"` (+5 alt) | constant | core.explain.constant | 16 | 1 |
| `cookie._ga` | ✓ | `req:POST /accountservice/ws/GetAccountByIdRequest#0:cookie._ga` (+47 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:POST /accountservice/ws/GetAccountByIdRequest#0:cookie._ga_56EMNRF2S2` (+3 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:POST /accountservice/ws/GetAccountByIdRequest#0:cookie._ga_TBPYED8WSW` (+47 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._gat` | ✓ | `"1"` (+89 alt) | constant | core.explain.constant | 16 | 1 |
| `cookie._gid` | ✓ | `req:POST /accountservice/ws/GetAccountByIdRequest#0:cookie._gid` (+47 alt) | correlated | core.explain.correlate | 16 | 8 |
| `body` | ⚠ no heuristic explains it (unexplained) — note: in 16/16 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 16 | 8 |

### `GET /order/api/v1/carts/{}#2`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"order"` (+2 alt) | constant | core.explain.constant | 16 | 1 |
| `path[1]` | ✓ | `"api"` (+7 alt) | constant | core.explain.constant | 16 | 1 |
| `path[2]` | ✓ | `"v1"` (+47 alt) | constant | core.explain.constant | 16 | 1 |
| `path[3]` | ✓ | `"carts"` (+2 alt) | constant | core.explain.constant | 16 | 1 |
| `path[4]` | ✓ | `resp:GET /order/api/v1/carts/{}#1:body$.userId` (+9 alt) | correlated | core.explain.correlate | 16 | 8 |
| `header.authorization` | ✓ | `req:GET /order/api/v1/carts/{}#1:header.authorization` (+3 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga` | ✓ | `req:POST /accountservice/ws/GetAccountByIdNewRequest#0:cookie._ga` (+48 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:POST /accountservice/ws/GetAccountByIdNewRequest#0:cookie._ga_56EMNRF2S2` (+4 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:POST /accountservice/ws/GetAccountByIdNewRequest#0:cookie._ga_TBPYED8WSW` (+48 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._gat` | ✓ | `"1"` (+90 alt) | constant | core.explain.constant | 16 | 1 |
| `cookie._gid` | ✓ | `req:POST /accountservice/ws/GetAccountByIdNewRequest#0:cookie._gid` (+48 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie.JSESSIONID` | ✓ | `cookieJar:JSESSIONID` (+2 alt) | cookie | core.explain.cookiejar | 16 | 8 |

### `POST /order/api/v1/shippingcost/#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"order"` (+3 alt) | constant | core.explain.constant | 16 | 1 |
| `path[1]` | ✓ | `"api"` (+8 alt) | constant | core.explain.constant | 16 | 1 |
| `path[2]` | ✓ | `"v1"` (+49 alt) | constant | core.explain.constant | 16 | 1 |
| `path[3]` | ✓ | `"shippingcost"` | constant | core.explain.constant | 16 | 1 |
| `path[4]` | ✓ | `""` | constant | core.explain.constant | 16 | 1 |
| `header.content-type` | ✓ | `"application/json;charset=UTF-8"` (+14 alt) | constant | core.explain.constant | 16 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+11 alt) | constant | core.explain.baseurl | 16 | 1 |
| `cookie._ga` | ✓ | `req:GET /order/api/v1/carts/{}#2:cookie._ga` (+49 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:GET /order/api/v1/carts/{}#2:cookie._ga_56EMNRF2S2` (+5 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:GET /order/api/v1/carts/{}#2:cookie._ga_TBPYED8WSW` (+49 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._gat` | ✓ | `"1"` (+92 alt) | constant | core.explain.constant | 16 | 1 |
| `cookie._gid` | ✓ | `req:GET /order/api/v1/carts/{}#2:cookie._gid` (+49 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie.JSESSIONID` | ✓ | `cookieJar:JSESSIONID` (+1 alt) | cookie | core.explain.cookiejar | 16 | 8 |
| `body$.seaddress.addressLine1` | ✓ | `input.address` (+3 alt) | input | core.explain.input | 16 | 8 |
| `body$.seaddress.addressLine2` | ✓ | `""` | constant | core.explain.constant | 16 | 1 |
| `body$.seaddress.city` | ✓ | `input.city` (+3 alt) | input | core.explain.input | 16 | 8 |
| `body$.seaddress.country` | ⚠ no heuristic explains it (unexplained) — note: in 16/16 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 16 | 7 |
| `body$.seaddress.postalCode` | ✓ | `input.postalCode` | input | core.explain.input | 16 | 8 |
| `body$.seaddress.state` | ✓ | `input.state` | input | core.explain.input | 16 | 6 |
| `body$.secustomerName` | ⚠ no heuristic explains it (unexplained) — note: in 16/16 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 16 | 8 |
| `body$.secustomerPhone` | ✓ | `input.phone` (+1 alt) | input | core.explain.input | 16 | 8 |
| `body$.senumberOfProducts` | ✓ | `input.quantity` (+2 alt) | input | core.explain.input | 16 | 4 |
| `body$.sessionId` | ✓ | `resp:GET /order/api/v1/carts/{}#0:body$.sessionId` (+1 alt) | correlated | core.explain.correlate | 16 | 8 |
| `body$.setransactionType` | ✓ | `"SHIPPING_COST"` | constant | core.explain.constant | 16 | 1 |

### `POST /accountservice/ws/GetAccountPaymentPreferencesRequest#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"accountservice"` (+28 alt) | constant | core.explain.constant | 16 | 1 |
| `path[1]` | ✓ | `"ws"` (+6 alt) | constant | core.explain.constant | 16 | 1 |
| `path[2]` | ✓ | `"GetAccountPaymentPreferencesRequest"` | constant | core.explain.constant | 16 | 1 |
| `header.content-type` | ✓ | `"text/xml; charset=UTF-8"` (+11 alt) | constant | core.explain.constant | 16 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+13 alt) | constant | core.explain.baseurl | 16 | 1 |
| `header.soapaction` | ✓ | `"com.advantage.online.store.accountserviceGetAccountPaymen..."` (+6 alt) | constant | core.explain.constant | 16 | 1 |
| `header.x-requested-with` | ✓ | `"XMLHttpRequest"` (+6 alt) | constant | core.explain.constant | 16 | 1 |
| `cookie._ga` | ✓ | `req:POST /order/api/v1/shippingcost/#0:cookie._ga` (+50 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:POST /order/api/v1/shippingcost/#0:cookie._ga_56EMNRF2S2` (+6 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:POST /order/api/v1/shippingcost/#0:cookie._ga_TBPYED8WSW` (+50 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._gat` | ✓ | `"1"` (+93 alt) | constant | core.explain.constant | 16 | 1 |
| `cookie._gid` | ✓ | `req:POST /order/api/v1/shippingcost/#0:cookie._gid` (+50 alt) | correlated | core.explain.correlate | 16 | 8 |
| `body` | ⚠ no heuristic explains it (unexplained) — note: in 16/16 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 16 | 8 |

### `GET /app/order/views/orderPayment-page.html#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"app"` (+6 alt) | constant | core.explain.constant | 16 | 1 |
| `path[1]` | ✓ | `"order"` (+4 alt) | constant | core.explain.constant | 16 | 1 |
| `path[2]` | ✓ | `"views"` (+5 alt) | constant | core.explain.constant | 16 | 1 |
| `path[3]` | ✓ | `"orderPayment-page.html"` (+4 alt) | constant | core.explain.constant | 16 | 1 |
| `cookie._ga` | ✓ | `req:POST /accountservice/ws/GetAccountPaymentPreferencesRequest#0:cookie._ga` (+51 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:POST /accountservice/ws/GetAccountPaymentPreferencesRequest#0:cookie._ga_56EMNRF2S2` (+7 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:POST /accountservice/ws/GetAccountPaymentPreferencesRequest#0:cookie._ga_TBPYED8WSW` (+51 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._gat` | ✓ | `"1"` (+94 alt) | constant | core.explain.constant | 16 | 1 |
| `cookie._gid` | ✓ | `req:POST /accountservice/ws/GetAccountPaymentPreferencesRequest#0:cookie._gid` (+51 alt) | correlated | core.explain.correlate | 16 | 8 |

### `POST /accountservice/ws/AddSafePayMethodRequest#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"accountservice"` (+32 alt) | constant | core.explain.constant | 4 | 1 |
| `path[1]` | ✓ | `"ws"` (+7 alt) | constant | core.explain.constant | 4 | 1 |
| `path[2]` | ✓ | `"AddSafePayMethodRequest"` | constant | core.explain.constant | 4 | 1 |
| `header.content-type` | ✓ | `"text/xml; charset=UTF-8"` (+12 alt) | constant | core.explain.constant | 4 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+14 alt) | constant | core.explain.baseurl | 4 | 1 |
| `header.soapaction` | ✓ | `"com.advantage.online.store.accountserviceAddSafePayMethod..."` (+7 alt) | constant | core.explain.constant | 4 | 1 |
| `header.x-requested-with` | ✓ | `"XMLHttpRequest"` (+7 alt) | constant | core.explain.constant | 4 | 1 |
| `cookie._ga` | ✓ | `req:GET /css/images/Shipex.png#0:cookie._ga` (+54 alt) | correlated | core.explain.correlate | 4 | 2 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:GET /css/images/Shipex.png#0:cookie._ga_56EMNRF2S2` (+2 alt) | correlated | core.explain.correlate | 4 | 2 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:GET /css/images/Shipex.png#0:cookie._ga_TBPYED8WSW` (+54 alt) | correlated | core.explain.correlate | 4 | 2 |
| `cookie._gat` | ✓ | `"1"` (+126 alt) | constant | core.explain.constant | 4 | 1 |
| `cookie._gid` | ✓ | `req:GET /css/images/Shipex.png#0:cookie._gid` (+54 alt) | correlated | core.explain.correlate | 4 | 2 |
| `body` | ⚠ no heuristic explains it (unexplained) — note: in 4/4 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 4 | 2 |

### `POST /accountservice/ws/AddMasterCreditMethodRequest#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"accountservice"` (+32 alt) | constant | core.explain.constant | 8 | 1 |
| `path[1]` | ✓ | `"ws"` (+7 alt) | constant | core.explain.constant | 8 | 1 |
| `path[2]` | ✓ | `"AddMasterCreditMethodRequest"` | constant | core.explain.constant | 8 | 1 |
| `header.content-type` | ✓ | `"text/xml; charset=UTF-8"` (+17 alt) | constant | core.explain.constant | 8 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+14 alt) | constant | core.explain.baseurl | 8 | 1 |
| `header.soapaction` | ✓ | `"com.advantage.online.store.accountserviceAddMasterCreditM..."` (+7 alt) | constant | core.explain.constant | 8 | 1 |
| `header.x-requested-with` | ✓ | `"XMLHttpRequest"` (+7 alt) | constant | core.explain.constant | 8 | 1 |
| `cookie._ga` | ✓ | `req:GET /css/images/Shipex.png#0:cookie._ga` (+60 alt) | correlated | core.explain.correlate | 8 | 4 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:GET /css/images/Shipex.png#0:cookie._ga_56EMNRF2S2` (+2 alt) | correlated | core.explain.correlate | 8 | 4 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:GET /css/images/Shipex.png#0:cookie._ga_TBPYED8WSW` (+60 alt) | correlated | core.explain.correlate | 8 | 4 |
| `cookie._gat` | ✓ | `"1"` (+137 alt) | constant | core.explain.constant | 8 | 1 |
| `cookie._gid` | ✓ | `req:GET /css/images/Shipex.png#0:cookie._gid` (+60 alt) | correlated | core.explain.correlate | 8 | 4 |
| `body` | ⚠ no heuristic explains it (unexplained) — note: in 8/8 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 8 | 4 |

### `POST /order/api/v1/orders/users/{}#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"order"` (+6 alt) | constant | core.explain.constant | 16 | 1 |
| `path[1]` | ✓ | `"api"` (+9 alt) | constant | core.explain.constant | 16 | 1 |
| `path[2]` | ✓ | `"v1"` (+50 alt) | constant | core.explain.constant | 16 | 1 |
| `path[3]` | ✓ | `"orders"` (+6 alt) | constant | core.explain.constant | 16 | 1 |
| `path[4]` | ✓ | `"users"` | constant | core.explain.constant | 16 | 1 |
| `path[5]` | ✓ | `resp:GET /order/api/v1/carts/{}#2:body$.userId` (+12 alt) | correlated | core.explain.correlate | 16 | 8 |
| `header.authorization` | ✓ | `req:GET /order/api/v1/carts/{}#2:header.authorization` (+5 alt) | correlated | core.explain.correlate | 16 | 8 |
| `header.content-type` | ✓ | `"application/json"` (+10 alt) | constant | core.explain.constant | 16 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+14 alt) | constant | core.explain.baseurl | 16 | 1 |
| `cookie._ga` | ✓ | `req:GET /css/images/Shipex.png#0:cookie._ga` (+54 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:GET /css/images/Shipex.png#0:cookie._ga_56EMNRF2S2` (+2 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:GET /css/images/Shipex.png#0:cookie._ga_TBPYED8WSW` (+54 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._gat` | ✓ | `"1"` (+97 alt) | constant | core.explain.constant | 16 | 1 |
| `cookie._gid` | ✓ | `req:GET /css/images/Shipex.png#0:cookie._gid` (+54 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie.JSESSIONID` | ✓ | `cookieJar:JSESSIONID` (+2 alt) | cookie | core.explain.cookiejar | 16 | 8 |
| `body$.orderPaymentInformation.Transaction_AccountNumber` | ⚠ no heuristic explains it (unexplained) — note: in 16/16 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 16 | 2 |
| `body$.orderPaymentInformation.Transaction_Currency` | ✓ | `"USD"` (+1 alt) | constant | core.explain.constant | 16 | 1 |
| `body$.orderPaymentInformation.Transaction_CustomerPhone` | ✓ | `input.phone` (+2 alt) | input | core.explain.input | 16 | 8 |
| `body$.orderPaymentInformation.Transaction_MasterCredit_CardNumber` | ⚠ value is only found in traffic that is not replayed or not modelled (GET https://advantageonlineshopping.com/css/main.min.css) in 8/16 runs — decision: allow that origin/step (--allow-origin) or accept it as flagged |  |  |  | 16 | 5 |
| `body$.orderPaymentInformation.Transaction_MasterCredit_CustomerName` | ✓ | `input.cardholder` | input | core.explain.input | 16 | 5 |
| `body$.orderPaymentInformation.Transaction_MasterCredit_CVVNumber` | ✓ | `input.cvv` — secret | input | core.explain.input | 16 | 5 |
| `body$.orderPaymentInformation.Transaction_MasterCredit_ExpirationDate` | ⚠ no heuristic explains it (unexplained) — note: in 16/16 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 16 | 5 |
| `body$.orderPaymentInformation.Transaction_PaymentMethod` | ✓ | `input.paymentMethod` (+8 alt) | input | core.explain.input | 16 | 2 |
| `body$.orderPaymentInformation.Transaction_ReferenceNumber` | ✓ | `"0"` (+14 alt) | constant | core.explain.constant | 16 | 1 |
| `body$.orderPaymentInformation.Transaction_SafePay_Password` | ✓ | `input.safepayPassword` — secret | input | core.explain.input | 16 | 5 |
| `body$.orderPaymentInformation.Transaction_SafePay_UserName` | ✓ | `input.safepayUsername` | input | core.explain.input | 16 | 5 |
| `body$.orderPaymentInformation.Transaction_TransactionDate` | ✓ | `"25112026"` (+1 alt) | constant | core.explain.constant | 16 | 1 |
| `body$.orderPaymentInformation.Transaction_Type` | ✓ | `"PAYMENT"` (+6 alt) | constant | core.explain.constant | 16 | 1 |
| `body$.orderShippingInformation.Shipping_Address_Address` | ✓ | `input.address` (+4 alt) | input | core.explain.input | 16 | 8 |
| `body$.orderShippingInformation.Shipping_Address_City` | ✓ | `input.city` (+4 alt) | input | core.explain.input | 16 | 8 |
| `body$.orderShippingInformation.Shipping_Address_CountryCode` | ⚠ no heuristic explains it (unexplained) — note: in 16/16 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 16 | 7 |
| `body$.orderShippingInformation.Shipping_Address_CustomerName` | ✓ | `req:POST /order/api/v1/shippingcost/#0:body$.secustomerName` | correlated | core.explain.correlate | 16 | 8 |
| `body$.orderShippingInformation.Shipping_Address_CustomerPhone` | ✓ | `input.phone` (+2 alt) | input | core.explain.input | 16 | 8 |
| `body$.orderShippingInformation.Shipping_Address_PostalCode` | ✓ | `input.postalCode` (+1 alt) | input | core.explain.input | 16 | 8 |
| `body$.orderShippingInformation.Shipping_Address_State` | ✓ | `input.state` (+1 alt) | input | core.explain.input | 16 | 6 |
| `body$.orderShippingInformation.Shipping_Cost` | ⚠ value is only found in traffic that is not replayed or not modelled (GET https://advantageonlineshopping.com/order/api/{}/orders/history/lines/users/{}) in 5/16 runs — decision: allow that origin/step (--allow-origin) or accept it as flagged |  |  |  | 16 | 8 |
| `body$.orderShippingInformation.Shipping_NumberOfProducts` | ✓ | `input.quantity` (+3 alt) | input | core.explain.input | 16 | 4 |
| `body$.orderShippingInformation.Shipping_TrackingNumber` | ✓ | `"0"` (+14 alt) | constant | core.explain.constant | 16 | 1 |
| `body$.purchasedProducts[0].hasWarranty` | ✓ | `"false"` (+214 alt) | constant | core.explain.constant | 16 | 1 |
| `body$.purchasedProducts[0].hexColor` | ✓ | `resp:GET /order/api/v1/carts/{}#2:body$.productsInCart[0].color.code` (+2 alt) | correlated | core.explain.correlate | 16 | 7 |
| `body$.purchasedProducts[0].productId` | ✓ | `resp:GET /order/api/v1/carts/{}#2:body$.productsInCart[0].productId` (+2 alt) | correlated | core.explain.correlate | 16 | 8 |
| `body$.purchasedProducts[0].quantity` | ✓ | `input.quantity` (+3 alt) | input | core.explain.input | 16 | 4 |

### `DELETE /order/api/v1/carts/{}#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"order"` (+7 alt) | constant | core.explain.constant | 16 | 1 |
| `path[1]` | ✓ | `"api"` (+10 alt) | constant | core.explain.constant | 16 | 1 |
| `path[2]` | ✓ | `"v1"` (+51 alt) | constant | core.explain.constant | 16 | 1 |
| `path[3]` | ✓ | `"carts"` (+3 alt) | constant | core.explain.constant | 16 | 1 |
| `path[4]` | ✓ | `req:POST /order/api/v1/orders/users/{}#0:path[5]` (+13 alt) | correlated | core.explain.correlate | 16 | 8 |
| `header.authorization` | ✓ | `req:POST /order/api/v1/orders/users/{}#0:header.authorization` (+6 alt) | correlated | core.explain.correlate | 16 | 8 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+16 alt) | constant | core.explain.baseurl | 16 | 1 |
| `cookie._ga` | ✓ | `req:POST /order/api/v1/orders/users/{}#0:cookie._ga` (+55 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_56EMNRF2S2` | ⚠ explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay | `cookieJar:_ga_56EMNRF2S2` — cookie set by page JavaScript (document.cookie) | derived | core.explain.cookiejar | 16 | 8 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:POST /order/api/v1/orders/users/{}#0:cookie._ga_TBPYED8WSW` (+55 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._gat` | ✓ | `"1"` (+98 alt) | constant | core.explain.constant | 16 | 1 |
| `cookie._gid` | ✓ | `req:POST /order/api/v1/orders/users/{}#0:cookie._gid` (+55 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie.JSESSIONID` | ✓ | `cookieJar:JSESSIONID` (+3 alt) | cookie | core.explain.cookiejar | 16 | 8 |

### `GET /order/api/v1/orders/history/lines/users/{}#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"order"` (+8 alt) | constant | core.explain.constant | 16 | 1 |
| `path[1]` | ✓ | `"api"` (+11 alt) | constant | core.explain.constant | 16 | 1 |
| `path[2]` | ✓ | `"v1"` (+52 alt) | constant | core.explain.constant | 16 | 1 |
| `path[3]` | ✓ | `"orders"` (+9 alt) | constant | core.explain.constant | 16 | 1 |
| `path[4]` | ✓ | `"history"` (+2 alt) | constant | core.explain.constant | 16 | 1 |
| `path[5]` | ✓ | `"lines"` | constant | core.explain.constant | 16 | 1 |
| `path[6]` | ✓ | `"users"` (+1 alt) | constant | core.explain.constant | 16 | 1 |
| `path[7]` | ✓ | `resp:DELETE /order/api/v1/carts/{}#0:body$.userId` (+15 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga` | ✓ | `req:DELETE /order/api/v1/carts/{}#0:cookie._ga` (+56 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:DELETE /order/api/v1/carts/{}#0:cookie._ga_56EMNRF2S2` (+1 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:DELETE /order/api/v1/carts/{}#0:cookie._ga_TBPYED8WSW` (+56 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._gat` | ✓ | `"1"` (+99 alt) | constant | core.explain.constant | 16 | 1 |
| `cookie._gid` | ✓ | `req:DELETE /order/api/v1/carts/{}#0:cookie._gid` (+56 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie.JSESSIONID` | ✓ | `cookieJar:JSESSIONID` (+4 alt) | cookie | core.explain.cookiejar | 16 | 8 |

### `GET /app/account/views/MyOrders-page.html#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"app"` (+7 alt) | constant | core.explain.constant | 16 | 1 |
| `path[1]` | ✓ | `"account"` (+28 alt) | constant | core.explain.constant | 16 | 1 |
| `path[2]` | ✓ | `"views"` (+6 alt) | constant | core.explain.constant | 16 | 1 |
| `path[3]` | ✓ | `"MyOrders-page.html"` | constant | core.explain.constant | 16 | 1 |
| `cookie._ga` | ✓ | `req:GET /order/api/v1/orders/history/lines/users/{}#0:cookie._ga` (+57 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_56EMNRF2S2` | ✓ | `req:GET /order/api/v1/orders/history/lines/users/{}#0:cookie._ga_56EMNRF2S2` (+2 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:GET /order/api/v1/orders/history/lines/users/{}#0:cookie._ga_TBPYED8WSW` (+57 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._gat` | ✓ | `"1"` (+101 alt) | constant | core.explain.constant | 16 | 1 |
| `cookie._gid` | ✓ | `req:GET /order/api/v1/orders/history/lines/users/{}#0:cookie._gid` (+57 alt) | correlated | core.explain.correlate | 16 | 8 |

### `POST /accountservice/ws/AccountLogoutRequest#0`

| Field | Status | Explanation | Class | By | Runs | Distinct |
|---|---|---|---|---|---|---|
| `path[0]` | ✓ | `"accountservice"` (+33 alt) | constant | core.explain.constant | 16 | 1 |
| `path[1]` | ✓ | `"ws"` (+7 alt) | constant | core.explain.constant | 16 | 1 |
| `path[2]` | ✓ | `"AccountLogoutRequest"` | constant | core.explain.constant | 16 | 1 |
| `header.content-type` | ✓ | `"text/xml; charset=UTF-8"` (+12 alt) | constant | core.explain.constant | 16 | 1 |
| `header.origin` | ✓ | `{baseUrl}` — app origin substituted (+19 alt) | constant | core.explain.baseurl | 16 | 1 |
| `header.soapaction` | ✓ | `"com.advantage.online.store.accountserviceAccountLogoutReq..."` (+8 alt) | constant | core.explain.constant | 16 | 1 |
| `header.x-requested-with` | ✓ | `"XMLHttpRequest"` (+7 alt) | constant | core.explain.constant | 16 | 1 |
| `cookie._ga` | ✓ | `req:GET /app/account/views/MyOrders-page.html#0:cookie._ga` (+58 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._ga_56EMNRF2S2` | ⚠ explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay | `cookieJar:_ga_56EMNRF2S2` — cookie set by page JavaScript (document.cookie) | derived | core.explain.cookiejar | 16 | 8 |
| `cookie._ga_TBPYED8WSW` | ✓ | `req:GET /app/account/views/MyOrders-page.html#0:cookie._ga_TBPYED8WSW` (+58 alt) | correlated | core.explain.correlate | 16 | 8 |
| `cookie._gat` | ✓ | `"1"` (+102 alt) | constant | core.explain.constant | 16 | 1 |
| `cookie._gid` | ✓ | `req:GET /app/account/views/MyOrders-page.html#0:cookie._gid` (+58 alt) | correlated | core.explain.correlate | 16 | 8 |
| `body` | ⚠ no heuristic explains it (unexplained) — note: in 16/16 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) |  |  |  | 16 | 8 |

### Outcomes (UI assertions → API assertions)

| Outcome | Status | Source |
|---|---|---|
| cartLineQuantity | flagged | matches only the test's own input or request (input.quantity) — not traced to any response; the app keeps client-side state (localStorage/sessionStorage writes captured), so this result may never reach the server |
| checkoutButton | flagged | no heuristic explains it (unexplained) · the app keeps client-side state (storage writes captured): this result may be computed in the browser only |
| historyOrderNumber | flagged | no heuristic explains it (unexplained) · the app keeps client-side state (storage writes captured): this result may be computed in the browser only |
| historyProduct | flagged | matches only the test's own input or request (input.productName) — not traced to any response; the app keeps client-side state (localStorage/sessionStorage writes captured), so this result may never reach the server |
| loggedInUser | flagged | matches only the test's own input or request (gen:pattern:{"pre":"aospw","suf":"","cls":"lower","min":7,"max":7}) — not traced to any response; the app keeps client-side state (localStorage/sessionStorage writes captured), so this result may never reach the server |
| orderNumber | flagged | no heuristic explains it (unexplained) · the app keeps client-side state (storage writes captured): this result may be computed in the browser only |
| orderShipping | flagged | no heuristic explains it (unexplained) · the app keeps client-side state (storage writes captured): this result may be computed in the browser only |
| orderSubtotal | flagged | no heuristic explains it (unexplained) · the app keeps client-side state (storage writes captured): this result may be computed in the browser only |
| orderTotal | flagged | no heuristic explains it (unexplained) · the app keeps client-side state (storage writes captured): this result may be computed in the browser only |
| paidWith | flagged | no heuristic explains it (unexplained) · the app keeps client-side state (storage writes captured): this result may be computed in the browser only |
| productPrice | flagged | no heuristic explains it (unexplained) · the app keeps client-side state (storage writes captured): this result may be computed in the browser only |
| productTitle | flagged | matches only the test's own input or request (upper(input.productName)) — not traced to any response; the app keeps client-side state (localStorage/sessionStorage writes captured), so this result may never reach the server |
| shippingCost | flagged | no heuristic explains it (unexplained) · the app keeps client-side state (storage writes captured): this result may be computed in the browser only |
| trackingNumber | flagged | no heuristic explains it (unexplained) · the app keeps client-side state (storage writes captured): this result may be computed in the browser only |

### Not replayed

| Request | Reason | Count |
|---|---|---|
| `GET /css/main.min.css#0` | static asset (stylesheet) [core.request.static] | 16 |
| `GET https://www.googletagmanager.com/gtag/js#0` | static asset (script) [core.request.static] | 16 |
| `GET /css/images/Down_arrow.svg#0` | static asset (image) [core.request.static] | 16 |
| `GET /vendor/requirejs/require.js#0` | static asset (script) [core.request.static] | 16 |
| `GET /main.min.js#0` | static asset (script) [core.request.static] | 16 |
| `GET https://www.google-analytics.com/analytics.js#0` | static asset (script) [core.request.static] | 16 |
| `GET /css/fonts/roboto_regular_macroman/Roboto-Regular-webfont.woff#0` | static asset (font) [core.request.static] | 16 |
| `GET /css/fonts/roboto_medium_macroman/Roboto-Medium-webfont.woff#0` | static asset (font) [core.request.static] | 16 |
| `GET /css/fonts/roboto_light_macroman/Roboto-Light-webfont.woff#0` | static asset (font) [core.request.static] | 16 |
| `GET /css/images/logo.png#0` | static asset (image) [core.request.static] | 16 |
| `GET /css/images/closeDark.png#0` | static asset (image) [core.request.static] | 16 |
| `POST https://www.google-analytics.com/g/collect#0` | telemetry (known vendor host) [core.request.telemetry] | 16 |
| `POST https://www.google-analytics.com/j/collect#0` | telemetry (known vendor host) [core.request.telemetry] | 16 |
| `GET https://www.googletagmanager.com/gtag/js#1` | static asset (script) [core.request.static] | 16 |
| `POST https://analytics.google.com/g/collect#0` | telemetry (known vendor host) [core.request.telemetry] | 16 |
| `POST https://stats.g.doubleclick.net/g/collect#0` | telemetry (beacon/ping) [core.request.telemetry] | 16 |
| `GET /css/images/arrow_right.png#0` | static asset (image) [core.request.static] | 16 |
| `GET /css/fonts/roboto_bold_macroman/Roboto-Bold-webfont.woff#0` | static asset (font) [core.request.static] | 16 |
| `GET /css/fonts/roboto_thin_macroman/Roboto-Thin-webfont.woff#0` | static asset (font) [core.request.static] | 16 |
| `GET /catalog/fetchImage#0` | static asset (image) [core.request.static] | 16 |
| `GET /catalog/fetchImage#1` | static asset (image) [core.request.static] | 16 |
| `GET /catalog/fetchImage#2` | static asset (image) [core.request.static] | 16 |
| `GET /catalog/fetchImage#3` | static asset (image) [core.request.static] | 16 |
| `GET /catalog/fetchImage#4` | static asset (image) [core.request.static] | 16 |
| `GET /css/images/Special-offer.jpg#0` | static asset (image) [core.request.static] | 16 |
| `GET /css/images/chat_logo.png#0` | static asset (image) [core.request.static] | 16 |
| `GET /css/images/GoUp.png#0` | static asset (image) [core.request.static] | 16 |
| `GET /css/images/facebook.png#0` | static asset (image) [core.request.static] | 16 |
| `GET /css/images/twitter.png#0` | static asset (image) [core.request.static] | 16 |
| `GET /css/images/linkedin.png#0` | static asset (image) [core.request.static] | 16 |
| `GET /css/images/Banner1.jpg#0` | static asset (image) [core.request.static] | 16 |
| `GET /css/images/Banner2.jpg#0` | static asset (image) [core.request.static] | 16 |
| `GET /css/images/Banner3.jpg#0` | static asset (image) [core.request.static] | 16 |
| `GET /css/images/Popular-item3.jpg#0` | static asset (image) [core.request.static] | 16 |
| `GET /css/images/Popular-item2.jpg#0` | static asset (image) [core.request.static] | 16 |
| `GET /css/images/Popular-item1.jpg#0` | static asset (image) [core.request.static] | 16 |
| `GET /css/images/FacebookLogo.png#0` | static asset (image) [core.request.static] | 16 |
| `POST https://analytics.google.com/g/collect#1` | telemetry (known vendor host) [core.request.telemetry] | 16 |
| `POST https://analytics.google.com/g/collect#2` | telemetry (known vendor host) [core.request.telemetry] | 16 |
| `POST https://analytics.google.com/g/collect#3` | telemetry (known vendor host) [core.request.telemetry] | 16 |
| `GET /css/images/Bell.png#0` | static asset (image) [core.request.static] | 16 |
| `GET /css/images/Check.png#0` | static asset (image) [core.request.static] | 16 |
| `POST https://www.google-analytics.com/g/collect#1` | telemetry (known vendor host) [core.request.telemetry] | 16 |
| `GET /css/images/Filter.png#0` | static asset (image) [core.request.static] | 16 |
| `GET /catalog/fetchImage#5` | static asset (image) [core.request.static] | 16 |
| `GET /catalog/fetchImage#6` | static asset (image) [core.request.static] | 16 |
| `GET /catalog/fetchImage#7` | static asset (image) [core.request.static] | 14 |
| `GET /catalog/fetchImage#8` | static asset (image) [core.request.static] | 14 |
| `GET /catalog/fetchImage#9` | static asset (image) [core.request.static] | 14 |
| `GET /catalog/fetchImage#10` | static asset (image) [core.request.static] | 14 |
| `GET /catalog/fetchImage#11` | static asset (image) [core.request.static] | 12 |
| `GET /css/images/review_right.png#0` | static asset (image) [core.request.static] | 16 |
| `GET /css/images/reviewUser.png#0` | static asset (image) [core.request.static] | 16 |
| `GET /css/images/review_Left_disabled.png#0` | static asset (image) [core.request.static] | 16 |
| `GET /css/images/Master_credit.png#0` | static asset (image) [core.request.static] | 16 |
| `GET /css/images/SafePay.png#0` | static asset (image) [core.request.static] | 16 |
| `POST https://analytics.google.com/g/collect#4` | telemetry (known vendor host) [core.request.telemetry] | 16 |
| `POST https://analytics.google.com/g/collect#5` | telemetry (known vendor host) [core.request.telemetry] | 16 |
| `POST https://analytics.google.com/g/collect#6` | telemetry (known vendor host) [core.request.telemetry] | 16 |
| `GET /css/images/User.jpg#0` | static asset (image) [core.request.static] | 16 |
| `GET /css/images/Shipex.png#0` | static asset (image) [core.request.static] | 16 |
| `GET /catalog/fetchImage#12` | static asset (image) [core.request.static] | 8 |
| `GET /css/videos/13543361_299823923688824_1410005144_n.mp4#0` | static asset (media) [core.request.static] | 2 |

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
- **field** `account {row}|POST /accountservice/ws/GetAccountConfigurationRequest#0|cookie._ga` — explained only by client-side state (cookieJar:_ga); not reproducible in API replay · samples: `GA1.1.409152585.1795552391`, `GA1.1.1590253983.1795552821`, `GA1.1.565245889.1795552834`, `GA1.1.130489611.1795552416`
- **field** `account {row}|POST /accountservice/ws/GetAccountConfigurationRequest#0|cookie._ga_TBPYED8WSW` — explained only by client-side state (cookieJar:_ga_TBPYED8WSW); not reproducible in API replay · samples: `GS2.1.s1795552391$o1$g0$t1795552391$j60$l0$h0`, `GS2.1.s1795552820$o1$g0$t1795552820$j60$l0$h0`, `GS2.1.s1795552833$o1$g0$t1795552833$j60$l0$h0`, `GS2.1.s1795552416$o1$g0$t1795552416$j60$l0$h0`
- **field** `account {row}|GET /catalog/api/v1/categories#0|cookie._ga` — explained only by client-side state (cookieJar:_ga); not reproducible in API replay · samples: `GA1.2.409152585.1795552391`, `GA1.2.1590253983.1795552821`, `GA1.2.37220242.1795552404`, `GA1.2.565245889.1795552834`
- **field** `account {row}|GET /catalog/api/v1/categories#0|cookie._ga_TBPYED8WSW` — explained only by client-side state (cookieJar:_ga_TBPYED8WSW); not reproducible in API replay · samples: `GS2.1.s1795552391$o1$g0$t1795552391$j60$l0$h0`, `GS2.1.s1795552820$o1$g0$t1795552820$j60$l0$h0`, `GS2.1.s1795552404$o1$g0$t1795552404$j60$l0$h0`, `GS2.1.s1795552833$o1$g0$t1795552833$j60$l0$h0`
- **field** `account {row}|GET /catalog/api/v1/categories#0|cookie._gid` — explained only by client-side state (cookieJar:_gid); not reproducible in API replay · samples: `GA1.2.1008987946.1795552391`, `GA1.2.1207455417.1795552821`, `GA1.2.53788439.1795552404`, `GA1.2.1413009051.1795552834`
- **field** `account {row}|GET /catalog/api/v1/deals/search#0|cookie._ga_56EMNRF2S2` — explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay · samples: `GS2.2.s1795552391$o1$g0$t1795552391$j60$l0$h0`, `GS2.2.s1795552820$o1$g0$t1795552820$j60$l0$h0`, `GS2.2.s1795552404$o1$g0$t1795552404$j60$l0$h0`, `GS2.2.s1795552834$o1$g0$t1795552834$j60$l0$h0`
- **field** `account {row}|POST /accountservice/ws/GetCountriesRequest#0|cookie._ga_56EMNRF2S2` — explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay · samples: `GS2.2.s1795552391$o1$g1$t1795552394$j57$l0$h0`, `GS2.2.s1795552820$o1$g1$t1795552824$j56$l0$h0`, `GS2.2.s1795552404$o1$g1$t1795552407$j57$l0$h0`, `GS2.2.s1795552834$o1$g1$t1795552837$j57$l0$h0`
- **field** `account {row}|POST /accountservice/ws/AccountCreateRequest#0|body` — no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`
- **field** `account {row}|POST /accountservice/ws/AccountLoginRequest#0|cookie._ga_56EMNRF2S2` — explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay · samples: `GS2.2.s1795552391$o1$g1$t1795552396$j55$l0$h0`, `GS2.2.s1795552820$o1$g1$t1795552825$j55$l0$h0`, `GS2.2.s1795552404$o1$g1$t1795552409$j55$l0$h0`, `GS2.2.s1795552834$o1$g1$t1795552838$j56$l0$h0`
- **field** `account {row}|POST /accountservice/ws/AccountLoginRequest#0|body` — no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`
- **field** `account {row}|GET /order/api/v1/carts/{}#0|header.authorization` — no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `Basic «redacted:credentials»`, `Basic «redacted:credentials»`, `Basic «redacted:credentials»`, `Basic «redacted:credentials»`
- **field** `account {row}|GET /order/api/v1/carts/{}#0|cookie._ga_56EMNRF2S2` — explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay · samples: `GS2.2.s1795552391$o1$g1$t1795552396$j55$l0$h0`, `GS2.2.s1795552820$o1$g1$t1795552826$j54$l0$h0`, `GS2.2.s1795552404$o1$g1$t1795552409$j55$l0$h0`, `GS2.2.s1795552834$o1$g1$t1795552838$j56$l0$h0`
- **field** `account {row}|POST /accountservice/ws/AccountLogoutRequest#0|body` — no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`
- **field** `account {row}|POST /accountservice/ws/AccountLoginRequest#1|body` — no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`
- **field** `account {row}|POST /accountservice/ws/AccountLoginRequest#2|body` — no heuristic explains it (unexplained) — note: in 5/5 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`
- **branch** `account {row}|POST /accountservice/ws/AccountLoginRequest#2|<branch>` — 2 different conditions fit equally (input.allowOffers == "no" \| input.loginMode == "wrongFirst") — add grid rows that separate them, or choose one in decisions.json
- **field** `account {row}|GET /order/api/v1/carts/{}#1|cookie._ga_56EMNRF2S2` — explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay · samples: `GS2.2.s1795552391$o1$g1$t1795552399$j52$l0$h0`, `GS2.2.s1795552820$o1$g1$t1795552829$j51$l0$h0`, `GS2.2.s1795552404$o1$g1$t1795552412$j52$l0$h0`, `GS2.2.s1795552834$o1$g1$t1795552842$j52$l0$h0`
- **field** `account {row}|POST /accountservice/ws/GetAccountByIdNewRequest#0|body` — no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`
- **field** `account {row}|POST /accountservice/ws/GetAddressesByAccountIdRequest#0|body` — no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`
- **field** `account {row}|POST /accountservice/ws/GetAccountPaymentPreferencesRequest#0|body` — no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`
- **field** `account {row}|POST /accountservice/ws/AccountUpdateRequest#0|cookie._ga_56EMNRF2S2` — explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay · samples: `GS2.2.s1795552391$o1$g1$t1795552401$j50$l0$h0`, `GS2.2.s1795552820$o1$g1$t1795552831$j49$l0$h0`, `GS2.2.s1795552404$o1$g1$t1795552414$j50$l0$h0`, `GS2.2.s1795552834$o1$g1$t1795552843$j51$l0$h0`
- **field** `account {row}|POST /accountservice/ws/AccountUpdateRequest#0|body` — no heuristic explains it (unexplained) — note: in 11/11 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`
- **field** `account {row}|POST /accountservice/ws/AccountLogoutRequest#1|cookie._ga_56EMNRF2S2` — explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay · samples: `GS2.2.s1795552391$o1$g1$t1795552402$j49$l0$h0`, `GS2.2.s1795552820$o1$g1$t1795552832$j48$l0$h0`, `GS2.2.s1795552404$o1$g1$t1795552415$j49$l0$h0`, `GS2.2.s1795552834$o1$g1$t1795552845$j49$l0$h0`
- **outcome** `account {row}|<outcome>|accountName` — no heuristic explains it (unexplained) · the app keeps client-side state (storage writes captured): this result may be computed in the browser only · samples: `Ivy Chen`, `Jonas Becker`, `Karin Levi`, `Lakshmi Iyer`
- **outcome** `account {row}|<outcome>|loggedInUser` — matches only the test's own input or request (gen:pattern:{"pre":"aosav5","suf":"","cls":"lower","min":6,"max":6}) — not traced to any response; the app keeps client-side state (localStorage/sessionStorage writes captured), so this result may never reach the server · samples: `aosav5j7j81k`, `aosav5sexvwp`, `aosav5jhti40`, `aosav5spb8vu`
- **outcome** `account {row}|<outcome>|registeredUser` — matches only the test's own input or request (gen:pattern:{"pre":"aosav5","suf":"","cls":"lower","min":6,"max":6}) — not traced to any response; the app keeps client-side state (localStorage/sessionStorage writes captured), so this result may never reach the server · samples: `aosav5j7j81k`, `aosav5sexvwp`, `aosav5jhti40`, `aosav5spb8vu`
- **outcome** `account {row}|<outcome>|updatedName` — no heuristic explains it (unexplained) · the app keeps client-side state (storage writes captured): this result may be computed in the browser only · samples: `Ivy Chen`, `Jonas Becker`, `Karina Levi`, `Lakshmi Iyer`
- **field** `purchase {row}|POST /accountservice/ws/GetAccountConfigurationRequest#0|cookie._ga` — explained only by client-side state (cookieJar:_ga); not reproducible in API replay · samples: `GA1.1.1621451226.1795623434`, `GA1.1.235646889.1795623543`, `GA1.1.994389179.1795623651`, `GA1.1.708599408.1795623759`
- **field** `purchase {row}|POST /accountservice/ws/GetAccountConfigurationRequest#0|cookie._ga_TBPYED8WSW` — explained only by client-side state (cookieJar:_ga_TBPYED8WSW); not reproducible in API replay · samples: `GS2.1.s1795623434$o1$g0$t1795623434$j60$l0$h0`, `GS2.1.s1795623542$o1$g0$t1795623542$j60$l0$h0`, `GS2.1.s1795623651$o1$g0$t1795623651$j60$l0$h0`, `GS2.1.s1795623759$o1$g0$t1795623759$j60$l0$h0`
- **field** `purchase {row}|GET /catalog/api/v1/categories#0|cookie._ga` — explained only by client-side state (cookieJar:_ga); not reproducible in API replay · samples: `GA1.2.915277301.1795623218`, `GA1.2.454592122.1795623327`, `GA1.2.1621451226.1795623434`, `GA1.2.235646889.1795623543`
- **field** `purchase {row}|GET /catalog/api/v1/categories#0|cookie._ga_TBPYED8WSW` — explained only by client-side state (cookieJar:_ga_TBPYED8WSW); not reproducible in API replay · samples: `GS2.1.s1795623218$o1$g0$t1795623218$j60$l0$h0`, `GS2.1.s1795623326$o1$g0$t1795623326$j60$l0$h0`, `GS2.1.s1795623434$o1$g0$t1795623434$j60$l0$h0`, `GS2.1.s1795623542$o1$g0$t1795623542$j60$l0$h0`
- **field** `purchase {row}|GET /catalog/api/v1/categories#0|cookie._gid` — explained only by client-side state (cookieJar:_gid); not reproducible in API replay · samples: `GA1.2.819419098.1795623218`, `GA1.2.1508802504.1795623327`, `GA1.2.1809700420.1795623434`, `GA1.2.744472606.1795623543`
- **field** `purchase {row}|GET /catalog/api/v1/deals/search#0|cookie._ga_56EMNRF2S2` — explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay · samples: `GS2.2.s1795623218$o1$g0$t1795623218$j60$l0$h0`, `GS2.2.s1795623326$o1$g0$t1795623326$j60$l0$h0`, `GS2.2.s1795623434$o1$g0$t1795623434$j60$l0$h0`, `GS2.2.s1795623542$o1$g0$t1795623542$j60$l0$h0`
- **field** `purchase {row}|POST /accountservice/ws/GetCountriesRequest#0|cookie._ga_56EMNRF2S2` — explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay · samples: `GS2.2.s1795623218$o1$g1$t1795623222$j56$l0$h0`, `GS2.2.s1795623326$o1$g1$t1795623330$j56$l0$h0`, `GS2.2.s1795623434$o1$g1$t1795623438$j56$l0$h0`, `GS2.2.s1795623542$o1$g1$t1795623546$j56$l0$h0`
- **field** `purchase {row}|POST /accountservice/ws/AccountCreateRequest#0|body` — no heuristic explains it (unexplained) — note: in 16/16 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`
- **field** `purchase {row}|POST /accountservice/ws/AccountLoginRequest#0|cookie._ga_56EMNRF2S2` — explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay · samples: `GS2.2.s1795623218$o1$g1$t1795623223$j55$l0$h0`, `GS2.2.s1795623326$o1$g1$t1795623331$j55$l0$h0`, `GS2.2.s1795623434$o1$g1$t1795623439$j55$l0$h0`, `GS2.2.s1795623542$o1$g1$t1795623547$j55$l0$h0`
- **field** `purchase {row}|POST /accountservice/ws/AccountLoginRequest#0|body` — no heuristic explains it (unexplained) — note: in 16/16 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`
- **field** `purchase {row}|GET /order/api/v1/carts/{}#0|header.authorization` — no heuristic explains it (unexplained) — note: in 16/16 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `Basic «redacted:credentials»`, `Basic «redacted:credentials»`, `Basic «redacted:credentials»`, `Basic «redacted:credentials»`
- **branch** `purchase {row}|GET /catalog/api/v1/categories/all_data#1|<branch>` — 39 different conditions fit equally (resp:GET /catalog/api/v1/categories/all_data#0:body$[0].products[0].attributes[5].attributeName in ["DISPLAY","DISPLAY SIZE","WEIGHT"] \| resp:GET /catalog/api/v1/categories/all_data#0:body$[0].products[0].attributes[5].attributeValue in ["14","14-diagonal HD WLED Brightview flat SVA (1366 x 768)","2.3 lb"] \| resp:GET /catalog/api/v1/categories/all_data#0:body$[0].products[0].colors[0].code == "C3C3C3" \| resp:GET /catalog/api/v1/categories/all_data#0:body$[0].products[0].colors[0].name == "GRAY" \| …) — add grid rows that separate them, or choose one in decisions.json
- **branch** `purchase {row}|GET /catalog/api/v1/products/{}#0|<branch>` — 40 different conditions fit equally (resp:GET /catalog/api/v1/categories/all_data#1:status == "200" \| resp:GET /catalog/api/v1/categories/all_data#0:body$[0].products[0].attributes[5].attributeName in ["DISPLAY","DISPLAY SIZE","WEIGHT"] \| resp:GET /catalog/api/v1/categories/all_data#0:body$[0].products[0].attributes[5].attributeValue in ["14","14-diagonal HD WLED Brightview flat SVA (1366 x 768)","2.3 lb"] \| resp:GET /catalog/api/v1/categories/all_data#0:body$[0].products[0].colors[0].code == "C3C3C3" \| …) — add grid rows that separate them, or choose one in decisions.json
- **branch** `purchase {row}|GET /catalog/api/v1/categories/{}/products#0|<branch>` — 35 different conditions fit equally (resp:GET /catalog/api/v1/categories/all_data#0:body$[0].products[10].colors[0].code == "414141" \| resp:GET /catalog/api/v1/categories/all_data#0:body$[0].products[10].colors[0].name == "BLACK" \| resp:GET /catalog/api/v1/categories/all_data#0:body$[0].products[10].colors[1].code == "C3C3C3" \| resp:GET /catalog/api/v1/categories/all_data#0:body$[0].products[10].colors[1].name == "GRAY" \| …) — add grid rows that separate them, or choose one in decisions.json
- **field** `purchase {row}|GET /catalog/api/v1/MostPopularComments#0|path[0]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "catalog") · samples: `catalog`
- **field** `purchase {row}|GET /catalog/api/v1/MostPopularComments#0|path[1]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "api") · samples: `api`
- **field** `purchase {row}|GET /catalog/api/v1/MostPopularComments#0|path[2]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "v1") · samples: `v1`
- **field** `purchase {row}|GET /catalog/api/v1/MostPopularComments#0|path[3]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "MostPopularComments") · samples: `MostPopularComments`
- **field** `purchase {row}|GET /catalog/api/v1/MostPopularComments#0|cookie._gat` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "1") · samples: `1`
- **branch** `purchase {row}|GET /catalog/api/v1/MostPopularComments#0|<branch>` — conditional step seen in 1 row(s), absent in 7 row(s) — need ≥2 rows on each side to infer the condition
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/DD3A5B#0|path[0]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "order") · samples: `order`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/DD3A5B#0|path[1]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "api") · samples: `api`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/DD3A5B#0|path[2]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "v1") · samples: `v1`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/DD3A5B#0|path[3]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "carts") · samples: `carts`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/DD3A5B#0|path[4]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "740041371") · samples: `740041371`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/DD3A5B#0|path[5]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "product") · samples: `product`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/DD3A5B#0|path[6]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "24") · samples: `24`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/DD3A5B#0|path[7]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "color") · samples: `color`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/DD3A5B#0|path[8]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "DD3A5B") · samples: `DD3A5B`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/DD3A5B#0|query.quantity` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "2") · samples: `2`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/DD3A5B#0|header.authorization` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "Basic «redacted:credentials»") · samples: `Basic «redacted:credentials»`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/DD3A5B#0|header.content-type` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "application/x-www-form-urlencoded") · samples: `application/x-www-form-urlencoded`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/DD3A5B#0|header.origin` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess {baseUrl}) · samples: `https://advantageonlineshopping.com`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/DD3A5B#0|cookie._gat` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "1") · samples: `1`
- **branch** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/DD3A5B#0|<branch>` — conditional step seen in 1 row(s), absent in 7 row(s) — need ≥2 rows on each side to infer the condition
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/55CDD5#0|path[0]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "order") · samples: `order`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/55CDD5#0|path[1]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "api") · samples: `api`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/55CDD5#0|path[2]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "v1") · samples: `v1`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/55CDD5#0|path[3]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "carts") · samples: `carts`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/55CDD5#0|path[4]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "865835633") · samples: `865835633`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/55CDD5#0|path[5]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "product") · samples: `product`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/55CDD5#0|path[6]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "12") · samples: `12`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/55CDD5#0|path[7]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "color") · samples: `color`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/55CDD5#0|path[8]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "55CDD5") · samples: `55CDD5`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/55CDD5#0|query.quantity` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "4") · samples: `4`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/55CDD5#0|header.authorization` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "Basic «redacted:credentials»") · samples: `Basic «redacted:credentials»`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/55CDD5#0|header.content-type` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "application/x-www-form-urlencoded") · samples: `application/x-www-form-urlencoded`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/55CDD5#0|header.origin` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess {baseUrl}) · samples: `https://advantageonlineshopping.com`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/55CDD5#0|cookie._gat` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "1") · samples: `1`
- **branch** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/55CDD5#0|<branch>` — conditional step seen in 1 row(s), absent in 7 row(s) — need ≥2 rows on each side to infer the condition
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/C3C3C3#0|path[0]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "order") · samples: `order`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/C3C3C3#0|path[1]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "api") · samples: `api`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/C3C3C3#0|path[2]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "v1") · samples: `v1`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/C3C3C3#0|path[3]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "carts") · samples: `carts`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/C3C3C3#0|path[4]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "776817796") · samples: `776817796`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/C3C3C3#0|path[5]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "product") · samples: `product`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/C3C3C3#0|path[6]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "18") · samples: `18`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/C3C3C3#0|path[7]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "color") · samples: `color`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/C3C3C3#0|path[8]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "C3C3C3") · samples: `C3C3C3`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/C3C3C3#0|query.quantity` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "1") · samples: `1`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/C3C3C3#0|header.authorization` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "Basic «redacted:credentials»") · samples: `Basic «redacted:credentials»`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/C3C3C3#0|header.content-type` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "application/x-www-form-urlencoded") · samples: `application/x-www-form-urlencoded`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/C3C3C3#0|header.origin` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess {baseUrl}) · samples: `https://advantageonlineshopping.com`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/C3C3C3#0|cookie._gat` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "1") · samples: `1`
- **branch** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/C3C3C3#0|<branch>` — conditional step seen in 1 row(s), absent in 7 row(s) — need ≥2 rows on each side to infer the condition
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/3683D1#0|path[0]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "order") · samples: `order`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/3683D1#0|path[1]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "api") · samples: `api`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/3683D1#0|path[2]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "v1") · samples: `v1`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/3683D1#0|path[3]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "carts") · samples: `carts`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/3683D1#0|path[4]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "200422907") · samples: `200422907`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/3683D1#0|path[5]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "product") · samples: `product`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/3683D1#0|path[6]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "21") · samples: `21`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/3683D1#0|path[7]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "color") · samples: `color`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/3683D1#0|path[8]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "3683D1") · samples: `3683D1`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/3683D1#0|query.quantity` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "1") · samples: `1`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/3683D1#0|header.authorization` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "Basic «redacted:credentials»") · samples: `Basic «redacted:credentials»`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/3683D1#0|header.content-type` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "application/x-www-form-urlencoded") · samples: `application/x-www-form-urlencoded`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/3683D1#0|header.origin` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess {baseUrl}) · samples: `https://advantageonlineshopping.com`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/3683D1#0|cookie._gat` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "1") · samples: `1`
- **branch** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/3683D1#0|<branch>` — conditional step seen in 1 row(s), absent in 7 row(s) — need ≥2 rows on each side to infer the condition
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/FFFFFF#0|path[0]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "order") · samples: `order`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/FFFFFF#0|path[1]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "api") · samples: `api`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/FFFFFF#0|path[2]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "v1") · samples: `v1`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/FFFFFF#0|path[3]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "carts") · samples: `carts`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/FFFFFF#0|path[4]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "257880437") · samples: `257880437`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/FFFFFF#0|path[5]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "product") · samples: `product`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/FFFFFF#0|path[6]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "28") · samples: `28`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/FFFFFF#0|path[7]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "color") · samples: `color`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/FFFFFF#0|path[8]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "FFFFFF") · samples: `FFFFFF`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/FFFFFF#0|query.quantity` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "2") · samples: `2`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/FFFFFF#0|header.authorization` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "Basic «redacted:credentials»") · samples: `Basic «redacted:credentials»`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/FFFFFF#0|header.content-type` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "application/x-www-form-urlencoded") · samples: `application/x-www-form-urlencoded`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/FFFFFF#0|header.origin` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess {baseUrl}) · samples: `https://advantageonlineshopping.com`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/FFFFFF#0|cookie._gat` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "1") · samples: `1`
- **branch** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/FFFFFF#0|<branch>` — conditional step seen in 1 row(s), absent in 7 row(s) — need ≥2 rows on each side to infer the condition
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/FCC23D#0|path[6]` — low-entropy value with 5 competing explanations (resp:GET /catalog/api/v1/products/{}#0:body$.productId \| req:GET /catalog/api/v1/products/{}#0:path[4] \| resp:GET /catalog/api/v1/products/search#0:body$[0].products[2].productId \| pickJson(resp:GET /catalog/api/v1/categories/{}/products#0:json, input.productName; {"arr":"$.products","key":"$.productName","field":"$.productId"})) — add more varied rows, or choose one in decisions.json · samples: `3`, `22`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/FCC23D#0|query.quantity` — low-entropy value with 2 competing explanations (input.quantity \| resp:GET /catalog/api/v1/categories/{}/products#0:len:body$.products[3].colors) — add more varied rows, or choose one in decisions.json · samples: `1`, `3`
- **branch** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/FCC23D#0|<branch>` — 38 different conditions fit equally (resp:GET /catalog/api/v1/categories/all_data#0:body$[0].products[5].colors[0].code == "DD3A5B" \| resp:GET /catalog/api/v1/categories/all_data#0:body$[0].products[5].colors[0].name == "RED" \| resp:GET /catalog/api/v1/categories/all_data#0:body$[0].products[5].colors[3].code in ["3683D1","414141"] \| resp:GET /catalog/api/v1/categories/all_data#0:body$[0].products[5].colors[3].name in ["BLACK","BLUE"] \| …) — add grid rows that separate them, or choose one in decisions.json
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/{}#0|path[0]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "order") · samples: `order`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/{}#0|path[1]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "api") · samples: `api`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/{}#0|path[2]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "v1") · samples: `v1`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/{}#0|path[3]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "carts") · samples: `carts`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/{}#0|path[4]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "101059530") · samples: `101059530`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/{}#0|path[5]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "product") · samples: `product`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/{}#0|path[6]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "30") · samples: `30`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/{}#0|path[7]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "color") · samples: `color`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/{}#0|path[8]` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "545195") · samples: `545195`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/{}#0|query.quantity` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "3") · samples: `3`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/{}#0|header.authorization` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "Basic «redacted:credentials»") · samples: `Basic «redacted:credentials»`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/{}#0|header.content-type` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "application/x-www-form-urlencoded") · samples: `application/x-www-form-urlencoded`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/{}#0|header.origin` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess {baseUrl}) · samples: `https://advantageonlineshopping.com`
- **field** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/{}#0|cookie._gat` — seen in only one grid row — cannot tell a constant from a row-specific value (best guess "1") · samples: `1`
- **branch** `purchase {row}|POST /order/api/v1/carts/{}/product/{}/color/{}#0|<branch>` — conditional step seen in 1 row(s), absent in 7 row(s) — need ≥2 rows on each side to infer the condition
- **field** `purchase {row}|POST /accountservice/ws/GetAccountByIdRequest#0|body` — no heuristic explains it (unexplained) — note: in 16/16 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`
- **field** `purchase {row}|POST /accountservice/ws/GetAccountByIdNewRequest#0|body` — no heuristic explains it (unexplained) — note: in 16/16 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`
- **field** `purchase {row}|POST /order/api/v1/shippingcost/#0|body$.seaddress.country` — no heuristic explains it (unexplained) — note: in 16/16 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `us`, `de`, `uk`, `kg`
- **field** `purchase {row}|POST /order/api/v1/shippingcost/#0|body$.secustomerName` — no heuristic explains it (unexplained) — note: in 16/16 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `Alice Walker`, `Bernd Keller`, `Clara Hughes`, `Dmitri Novak`
- **field** `purchase {row}|POST /accountservice/ws/GetAccountPaymentPreferencesRequest#0|body` — no heuristic explains it (unexplained) — note: in 16/16 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`
- **field** `purchase {row}|POST /accountservice/ws/AddSafePayMethodRequest#0|body` — no heuristic explains it (unexplained) — note: in 4/4 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`
- **branch** `purchase {row}|POST /accountservice/ws/AddSafePayMethodRequest#0|<branch>` — 42 different conditions fit equally (resp:GET /catalog/api/v1/categories/all_data#1:status == "∅" \| resp:GET /catalog/api/v1/products/{}#0:status == "∅" \| resp:GET /catalog/api/v1/categories/all_data#0:body$[0].products[0].attributes[5].attributeName == "OPERATING SYSTEM" \| resp:GET /catalog/api/v1/categories/all_data#0:body$[0].products[0].attributes[5].attributeValue == "Chrome OS" \| …) — add grid rows that separate them, or choose one in decisions.json
- **field** `purchase {row}|POST /accountservice/ws/AddMasterCreditMethodRequest#0|body` — no heuristic explains it (unexplained) — note: in 8/8 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`
- **branch** `purchase {row}|POST /accountservice/ws/AddMasterCreditMethodRequest#0|<branch>` — 37 different conditions fit equally (resp:GET /catalog/api/v1/categories/all_data#0:body$[0].products[3].attributes[4].attributeName in ["MEMORY","PROCESSOR"] \| resp:GET /catalog/api/v1/categories/all_data#0:body$[0].products[3].attributes[4].attributeValue in ["8GB DDR3L - 1 DIMM","intel(R) Core(TM) i5-6300HQ"] \| resp:GET /catalog/api/v1/categories/all_data#0:body$[1].products[100].attributes[0].attributeName == "DISPLAY SIZE" \| resp:GET /catalog/api/v1/categories/all_data#0:body$[1].products[100].attributes[0].attributeValue == "11.6" \| …) — add grid rows that separate them, or choose one in decisions.json
- **field** `purchase {row}|POST /order/api/v1/orders/users/{}#0|body$.orderPaymentInformation.Transaction_AccountNumber` — no heuristic explains it (unexplained) — note: in 16/16 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `843200971`, `112987298763`
- **field** `purchase {row}|POST /order/api/v1/orders/users/{}#0|body$.orderPaymentInformation.Transaction_MasterCredit_CardNumber` — value is only found in traffic that is not replayed or not modelled (GET https://advantageonlineshopping.com/css/main.min.css) in 8/16 runs — decision: allow that origin/step (--allow-origin) or accept it as flagged · samples: `4886`, `4886«redacted:cardNumber»`, `4886«redacted:cardNumber»`, `4886«redacted:cardNumber»`
- **field** `purchase {row}|POST /order/api/v1/orders/users/{}#0|body$.orderPaymentInformation.Transaction_MasterCredit_ExpirationDate` — no heuristic explains it (unexplained) — note: in 16/16 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `122027`, `042029`, `112031`, `012028`
- **field** `purchase {row}|POST /order/api/v1/orders/users/{}#0|body$.orderShippingInformation.Shipping_Address_CountryCode` — no heuristic explains it (unexplained) — note: in 16/16 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `40`, `78`, `98`, `227`
- **field** `purchase {row}|POST /order/api/v1/orders/users/{}#0|body$.orderShippingInformation.Shipping_Cost` — value is only found in traffic that is not replayed or not modelled (GET https://advantageonlineshopping.com/order/api/{}/orders/history/lines/users/{}) in 5/16 runs — decision: allow that origin/step (--allow-origin) or accept it as flagged · samples: `89.98`, `29.97`, `479`, `169.99`
- **field** `purchase {row}|DELETE /order/api/v1/carts/{}#0|cookie._ga_56EMNRF2S2` — explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay · samples: `GS2.2.s1795623218$o1$g1$t1795623231$j47$l0$h0`, `GS2.2.s1795623326$o1$g1$t1795623339$j47$l0$h0`, `GS2.2.s1795623434$o1$g1$t1795623447$j47$l0$h0`, `GS2.2.s1795623542$o1$g1$t1795623556$j46$l0$h0`
- **field** `purchase {row}|POST /accountservice/ws/AccountLogoutRequest#0|cookie._ga_56EMNRF2S2` — explained only by client-side state (cookieJar:_ga_56EMNRF2S2); not reproducible in API replay · samples: `GS2.2.s1795623218$o1$g1$t1795623231$j47$l0$h0`, `GS2.2.s1795623326$o1$g1$t1795623340$j46$l0$h0`, `GS2.2.s1795623434$o1$g1$t1795623448$j46$l0$h0`, `GS2.2.s1795623542$o1$g1$t1795623557$j45$l0$h0`
- **field** `purchase {row}|POST /accountservice/ws/AccountLogoutRequest#0|body` — no heuristic explains it (unexplained) — note: in 16/16 runs the trace did not record some earlier response bodies (evidence gap: the value may come from one of them; rerun, or capture bodies) · samples: `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`, `<?xml version="1.0" encoding="UTF-8"?><soap:Env…`
- **outcome** `purchase {row}|<outcome>|cartLineQuantity` — matches only the test's own input or request (input.quantity) — not traced to any response; the app keeps client-side state (localStorage/sessionStorage writes captured), so this result may never reach the server · samples: `2`, `3`, `1`, `4`
- **outcome** `purchase {row}|<outcome>|checkoutButton` — no heuristic explains it (unexplained) · the app keeps client-side state (storage writes captured): this result may be computed in the browser only · samples: `CHECKOUT ($89.98)`, `CHECKOUT ($29.97)`, `CHECKOUT ($479.00)`, `CHECKOUT ($169.99)`
- **outcome** `purchase {row}|<outcome>|historyOrderNumber` — no heuristic explains it (unexplained) · the app keeps client-side state (storage writes captured): this result may be computed in the browser only · samples: `5892241577`, `5892241590`, `5892225172`, `5892241593`
- **outcome** `purchase {row}|<outcome>|historyProduct` — matches only the test's own input or request (input.productName) — not traced to any response; the app keeps client-side state (localStorage/sessionStorage writes captured), so this result may never reach the server · samples: `HP Roar Mini Wireless Speaker`, `HP Z4000 Wireless Mouse`, `HP Pro Tablet 608 G1`, `HP Roar Plus Wireless Speaker`
- **outcome** `purchase {row}|<outcome>|loggedInUser` — matches only the test's own input or request (gen:pattern:{"pre":"aospw","suf":"","cls":"lower","min":7,"max":7}) — not traced to any response; the app keeps client-side state (localStorage/sessionStorage writes captured), so this result may never reach the server · samples: `aospwb6rtzob`, `aospwbpa41k2`, `aospwb93ocue`, `aospwbrlurgq`
- **outcome** `purchase {row}|<outcome>|orderNumber` — no heuristic explains it (unexplained) · the app keeps client-side state (storage writes captured): this result may be computed in the browser only · samples: `5892241577`, `5892241590`, `5892225172`, `5892241593`
- **outcome** `purchase {row}|<outcome>|orderShipping` — no heuristic explains it (unexplained) · the app keeps client-side state (storage writes captured): this result may be computed in the browser only · samples: `$180.00`, `$50.00`, `$0.00`, `$7.00`
- **outcome** `purchase {row}|<outcome>|orderSubtotal` — no heuristic explains it (unexplained) · the app keeps client-side state (storage writes captured): this result may be computed in the browser only · samples: `$89.98`, `$29.97`, `$479.00`, `$169.99`
- **outcome** `purchase {row}|<outcome>|orderTotal` — no heuristic explains it (unexplained) · the app keeps client-side state (storage writes captured): this result may be computed in the browser only · samples: `$269.98`, `$79.97`, `$479.00`, `$169.99`
- **outcome** `purchase {row}|<outcome>|paidWith` — no heuristic explains it (unexplained) · the app keeps client-side state (storage writes captured): this result may be computed in the browser only · samples: `SafePay`, `MasterCredit
************1111`, `MasterCredit
************3333`, `MasterCredit
************9999`
- **outcome** `purchase {row}|<outcome>|productPrice` — no heuristic explains it (unexplained) · the app keeps client-side state (storage writes captured): this result may be computed in the browser only · samples: `$44.99`, `$9.99`, `$479.00`, `$169.99`
- **outcome** `purchase {row}|<outcome>|productTitle` — matches only the test's own input or request (upper(input.productName)) — not traced to any response; the app keeps client-side state (localStorage/sessionStorage writes captured), so this result may never reach the server · samples: `HP ROAR MINI WIRELESS SPEAKER`, `HP Z4000 WIRELESS MOUSE`, `HP PRO TABLET 608 G1`, `HP ROAR PLUS WIRELESS SPEAKER`
- **outcome** `purchase {row}|<outcome>|shippingCost` — no heuristic explains it (unexplained) · the app keeps client-side state (storage writes captured): this result may be computed in the browser only · samples: `$180.00`, `$50.00`, `$0.00`, `$7.00`
- **outcome** `purchase {row}|<outcome>|trackingNumber` — no heuristic explains it (unexplained) · the app keeps client-side state (storage writes captured): this result may be computed in the browser only · samples: `5891967591`, `5891967598`, `5891972959`, `5891967602`
