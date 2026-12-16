# GROUND TRUTH — pub-aos (Advantage Online Shopping, https://advantageonlineshopping.com)

Black-box answer key, written from network observation (Playwright request/response logging) plus reading
the site's own client bundle (`/main.min.js`, AngularJS 1.x + jQuery SOAP plugin, readable / not minified).
Anything not directly observed is marked **unconfirmed**.

Suite: `holdout/apps/pub-aos` — `tests/purchase.spec.ts` (flow 1, grid `purchase`, 8 rows) and
`tests/account.spec.ts` (flow 2, grid `account`, 6 rows). Every run self-registers a brand-new account (and signs out
at the end), so every run starts from an empty server-side cart and no saved payment preferences.
(An earlier version deleted the account at the end via `AccountPermanentDeleteRequest`; removed because the public
server repeatedly went down shortly after delete-heavy runs — causality unconfirmed. The delete call is documented
in §2.10 for reference only; it is NOT in the final traces.)

### Status of live verification / test-results on disk (read first)
* The site went down repeatedly (connection refused ~02:04–03:04, ~03:20–04:18, ~04:20–10:48, ~10:50–end).
* `test-results/` holds the 10:48 run (`--repeat-each=2`): ONLY the first iteration of A01–A06 passed, and those
  traces come from the PREVIOUS spec version whose last step was "delete account" (My account →
  GetAccountByIdNew/GetAddressesByAccountId/GetAccountPaymentPreferences → AccountPermanentDeleteRequest → reload),
  not the current "sign out (end)" step. All purchase rows and all `-repeat1` runs in that folder failed with
  ERR_CONNECTION_REFUSED (partial traces, unusable).
* Confirmed live (earlier passing runs, traces since overwritten): all 8 purchase rows passed once each (SafePay and MasterCredit
  paths, P01–P07 individually, P08 never completed because of an outage); all 6 account rows passed once.
* The final spec edit (delete → sign out) was never executed live: the AccountLogoutRequest shape is confirmed from the
  account flow's mid-flow sign-out, but the end-of-flow step is unverified.
* Request details below marked "confirmed" come from live traces; the rest come from reading main.min.js.

---------------------------------------------------------------------------------------------------------
## 0. Architecture / hosts

All first-party traffic goes to ONE origin, `https://advantageonlineshopping.com`, behind a reverse proxy
(`/services.properties` says `reverse.proxy=true`; it also leaks internal IPs 172.31.x.x — not used by the
browser). Behind that origin there are several back-end services with DIFFERENT API styles:

| Path prefix | Service | Style |
|---|---|---|
| `/catalog/api/v1/...` | catalog | REST/JSON, GET, no auth |
| `/catalog/fetchImage?image_id=...` | catalog images | GET binary |
| `/order/api/v1/...` | order (cart, shipping cost, orders, history) | REST/JSON (+ one form-urlencoded POST); `Authorization: Basic ...`; sets `JSESSIONID` cookie with `Path=/order` |
| `/accountservice/ws/<Operation>` | account service | **SOAP 1.1** over HTTP POST, `Content-Type: text/xml; charset=UTF-8`, `SOAPAction: com.advantage.online.store.accountservice<Operation>`; body `<soap:Envelope><soap:Body><Operation xmlns="com.advantage.online.store.accountservice">…fields…</Operation>`. The URL path segment == SOAP operation name. Auth (when required) is a body field `<base64Token>Basic …</base64Token>`, NOT a header. |
| `/app/...html`, `/app/tempFiles/popularProducts.json`, `/services.properties` | static | GET |

`/MasterCredit/api/v1`, `/SafePay/api/v1`, `/ShipEx` exist in services.properties but the browser never calls
them directly; payment and shipping are proxied through the order service (server-to-server; unconfirmed).

Third-party (not business, ignore for API tests): `www.googletagmanager.com/gtag/js`, `www.google-analytics.com/analytics.js`,
`www.google-analytics.com/g/collect`, `www.google-analytics.com/j/collect`, `analytics.google.com/g/collect`,
`stats.g.doubleclick.net/g/collect` (GA4 page_view + custom events `registration`, `register`, `signIn`,
`paymentCompleted`, …). Fonts/CSS/images are first-party static.

A Voltage encryption call (`https://voltage-pp-0000.dataprotection.voltage.com/...`) exists in the code but is
only used when config `Enable_Voltage_Encryption == yes`; it was never observed (config said no) — unconfirmed for other configs.

### Authentication model (important)
* There is NO session token used for authorization. `AccountLoginRequest` returns `userId`, a JWT `token`,
  a `sessionId` and **`t_authorization` = base64("<loginName>:<password>")** (plain Basic credentials).
* All authenticated calls use `Authorization: Basic <t_authorization>` (order REST) or
  `<base64Token>Basic <t_authorization></base64Token>` (SOAP). The JWT `token` and SOAP `sessionId` returned by
  login are never sent back by the UI.
* Hence the auth value is **computable** from grid/test inputs: `base64(username + ":" + password)`, and it is
  also echoed in the login response (`t_authorization`). It is stable across runs of the same credentials.
* `userId` (path parameter of almost every order call and `accountId` in SOAP bodies) is server-generated at
  registration (random 9-digit-ish number, e.g. 297224313) and returned in `AccountCreateResponse.userId` and
  `AccountLoginResponse.userId`.
* Logged-in state lives ONLY in browser memory (`$rootScope.userCookie`) because "remember me" is never
  ticked: no cookie/localStorage holds it (with remember-me it would go to cookie + `localStorage.rememberMe`).
  A page reload logs the user out client-side.
* Test accounts are NOT deleted (server keeps them; one new account per run).
* Order-service `sessionId` (a JSESSIONID-like hex string) is returned in `GET /order/api/v1/carts/{userId}`
  (`sessionId` field) and is echoed by the client in the add-to-cart form body and in the shipping-cost JSON
  (`$rootScope.orderSessionId`). Also a `JSESSIONID` cookie with `Path=/order`, HttpOnly, same value.

### Client-side-only state
* Guest cart: cookie `userCart` (set by JS via ipCookie, JSON `{"userId":-1,"productsInCart":[]}`), merged into
  the user's server cart on login (`joinCartProducts`) and then removed. In our runs it is always empty so the
  merge `PUT /order/api/v1/carts/{userId}` is NOT sent (only sent when merged cart has ≥1 item).
* Failed-login counter cookie `loginsCounter` / blocked-user cookie `<username>` (only when server says "blocked",
  after 3 failures — never reached: rows fail at most once).
* Selected colour, quantity, payment-method radio, "save" checkboxes, search box text.
* Order date shown on confirmation = browser `new Date()` (D/M/YYYY) — client-generated.
* Confirmation subtotal/total are computed client-side from the cart (price*qty sums) + shipping amount.

### Server-side-only state
* Account record, shipping address list (each AccountUpdate appends a new address row), payment preferences,
  server cart, orders, stock.

---------------------------------------------------------------------------------------------------------
## 1. Page-load / ambient requests (both flows, every time the SPA (re)loads)

1. `GET /` (document), `/vendor/requirejs/require.js`, `/main.min.js`, CSS, images.
2. `GET /services.properties` — text config (hosts/ports). Client uses it to build base URLs (all resolve to same origin).
3. `GET /catalog/api/v1/DemoAppConfig/parameters/by_tool/ALL` — JSON feature flags (Email_in_login, Show_slow_pages,
   Sum_added_to_cart (cartIncrement, adds to every cart sum!), Price_diffs_UI_vs_API, Enable_Warranty, Enable_Voltage_Encryption…). All "off"/0 observed.
4. `POST /accountservice/ws/GetAccountConfigurationRequest` (SOAP, empty body) → numberOfFailedLoginAttemptsBeforeBlocking=3,
   loginBlockingIntervalInSeconds=300, userLoginTimeout=60 (minutes → client auto-logout timer), productInStockDefaultValue=10.
5. `GET /catalog/api/v1/categories` — category list with products (home tiles).
6. `GET /catalog/api/v1/deals/search?dealOfTheDay=true`, `GET /app/tempFiles/popularProducts.json`,
   `GET /catalog/fetchImage?image_id=<categoryImageId|imageUrl>` (many).
7. Any time the header search directive / category pages are built: `GET /catalog/api/v1/categories/all_data` (large; repeated).

None of these depend on grid inputs. No auth.

---------------------------------------------------------------------------------------------------------
## 2. FLOW 1 — purchase (tests/purchase.spec.ts, grid key `purchase`)

Steps: open store → register → search → open product → choose colour + quantity → add to cart → cart →
checkout (shipping details) → pay (SafePay | MasterCredit) → confirmation → My orders → sign out.

Grid columns: id, usernamePrefix, password(secret), emailDomain, firstName, lastName, phone, country, city,
address, state, postalCode, searchTerm, productName, color, quantity, paymentMethod, safepayUsername,
safepayPassword(secret), saveSafePay(yes|no), cardNumber(secret), cvv(secret), expMonth, expYear, cardholder.

Test-generated (NOT grid, NOT app): `username = usernamePrefix + last-8-chars(base36(Date.now()) + base36(random))`
(≤15 chars), `email = username + "@" + emailDomain`. Recorded in `cap.note('generated')` and in `input.fill` events
for `username` / `email`. Different on every run.

### 2.1 register (SOAP)
`POST /accountservice/ws/GetCountriesRequest` (on opening register page; empty body) → list of
`Country{id,name,isoName,phonePrefix}` (e.g. United States id 40 iso us; Germany id 78 iso de).

`POST /accountservice/ws/AccountCreateRequest` body fields (order as sent):
| field | origin |
|---|---|
| accountType | constant `USER` |
| address | grid `address` |
| allowOffersPromotion | checkbox, default checked → constant `true` in flow 1 (flow 2: grid `allowOffers` yes→`true`, no→`false`) |
| cityName | grid `city` |
| countryId | **computed** from grid `country` + GetCountries response: `"<country.name>,<country.isoName>"` e.g. `United States,us`, `Germany,de` (default `United States,us` if none chosen) |
| email | test-generated email |
| firstName / lastName | grid |
| loginName | test-generated username |
| password | grid `password` (secret, plain text in body!) |
| phoneNumber | grid `phone` (may be empty) |
| stateProvince | grid `state` (may be empty) |
| zipcode | grid `postalCode` |
Response: `StatusMessage{success:true, userId:<new id>, reason:"New user created successfully."}`.
Note GetAccountById (not -New) responses also leak `loginPassword` as a 40-hex hash (server-side derived; unused by client).
Branch: `success=false` (e.g. reason "User name already exists", userId -1) → UI shows reason, no login. Not exercised.

Immediately after success the client auto-logs-in (no user action):
`POST /accountservice/ws/AccountLoginRequest` body `<email>` = test email, `<loginPassword>` = grid password,
`<loginUser>` = username. (Note: on the manual login popup `<email>` is sent EMPTY.)
Response: `success, userId, reason "Login Successful", token (JWT, HS256, payload {iss, userId, sub=username, role USER}),
sessionId (e.g. `1a20c501290@7EAB1863017^i%297224313`, server-generated), t_authorization (= base64(username:password)), accountType 20`.
Then `GET /order/api/v1/carts/{userId}` with `Authorization: Basic <t_authorization>` → `{"userId":…,"productsInCart":[],"sessionId":"<32 hex>"}`.
(Request ordering: the cart GET may appear on the wire before the login response is fully logged — it is issued from the login success handler.)
Page then does `history.back()` → home. Outcome `loggedInUser` = header `.hi-user` text = username (from client state, i.e. the loginName typed).

### 2.2 search
`GET /catalog/api/v1/products/search?name=<searchTerm>` (no `quantityPerEachCategory` because the full search
page passes -1). searchTerm is NOT url-encoded by the app (browser encodes spaces as `%20`; row P08 "wireless speaker").
Typing via `fill` does not trigger the autocomplete; the test then clicks the magnifier → route `#/search/?viewAll=<term>`.
Response: array of `{categoryId, categoryName, categoryImageId, products:[{productId, categoryId, productName, price, imageUrl}]}`.
(With real keystrokes the UI would fire `…/products/search?name=<prefix>&quantityPerEachCategory=10` per keystroke + `categories/all_data` — not in our traces.)

### 2.3 open product
Choice `productName` (grid) → its `productId` comes from the search response (productName → productId).
`GET /catalog/api/v1/products/{productId}` → full product incl. `colors:[{code,name,inStock}]`, `price`, attributes, images.
`GET /catalog/api/v1/categories/{categoryId}/products` (categoryId from the product response) — for breadcrumbs/related.
Outcomes: `productTitle` = productName uppercased (DOM, from product response); `productPrice` = `$<price>` from product response.

### 2.4 configure + add to cart
Colour choice (grid `color`, a colour NAME e.g. RED) → colour `code` from product response `colors[]` (RED→DD3A5B,
PURPLE→545195, GRAY→C3C3C3, BLUE→3683D1, WHITE→FFFFFF, YELLOW→FCC23D, TURQUOISE→55CDD5, BLACK→414141; note ElitePad maps BLUE→414141).
Quantity grid `quantity`. No request until ADD TO CART:
`POST /order/api/v1/carts/{userId}/product/{productId}/color/{colorCode}?quantity={quantity}`
 headers `Authorization: Basic <t_authorization>`, `Content-Type: application/x-www-form-urlencoded`;
 body `sessionId=<sessionId from GET carts response>`.
 (When warranty is enabled & product is a laptop, `&hasWarranty=…` would be added — unconfirmed, warranty off.)
→ 201 `{"userId","productsInCart":[{productId, productName, price, quantity, imageUrl, color{code,name,inStock}, exists, hasWarranty}]}`.
Client-side guard: if quantity > colors[0].inStock (10) UI caps / shows error (not exercised, max qty 4).

### 2.5 review cart
Navigating to `#/shoppingCart`: `GET /order/api/v1/carts/{userId}` (Basic auth).
Outcomes: `cartLineQuantity` = quantity (cart response), `checkoutButton` = `CHECKOUT ($<price*quantity>)` — computed client-side (productsCartSum + cartIncrement 0).

### 2.6 checkout — shipping details (route resolve, strictly sequential)
1. `POST /accountservice/ws/GetAccountByIdRequest` body `accountId`=userId, `base64Token`=`Basic <t_authorization>` →
   `AccountResponse{id, lastName, firstName, loginName, accountType, countryId (numeric, e.g. 40), countryName, countryIsoName,
   stateProvince, cityName, address, zipcode, phoneNumber, email, defaultPaymentMethodId, allowOffersPromotion, …}`.
2. `POST /accountservice/ws/GetAccountByIdNewRequest` (same body) → same data with `homeAddress`/`mobilePhone` naming.
3. `GET /order/api/v1/carts/{userId}` (getCart inside getShippingCost).
4. `POST /order/api/v1/shippingcost/` JSON (no auth header):
   ```
   {"seaddress":{"addressLine1":<GetAccountById.address>,"addressLine2":"","city":<.cityName>,"country":<.countryIsoName>,
     "postalCode":<.zipcode>,"state":<.stateProvince>},
    "secustomerName": <.firstName> + " " + <.lastName>,
    "secustomerPhone": <.phoneNumber>,
    "senumberOfProducts": <sum of quantities in cart>,
    "setransactionType":"SHIPPING_COST",
    "sessionId": <order sessionId>}
   ```
   `sessionId` here is the order sessionId captured from the FIRST `GET carts/{userId}` after login (the one issued by
   joinCartProducts) and kept in `$rootScope.orderSessionId`; later `GET carts` responses carry NEW sessionId values
   (observed different each call) which the client ignores. Same value is used in the add-to-cart form body.
   `country` = GetAccountById.countryIsoName — NOTE server quirk: registering with `Canada,ca` stores countryId 227 /
   Kyrgyzstan / `kg` (GetAddressesByAccountId still says CANADA_CA). So for row P04 the body has `"country":"kg"` and order
   `Shipping_Address_CountryCode: 227`. Similar remaps may affect other countries (observed also for AccountUpdate to Canada, row A03).
   Provenance chain: grid (registration) → server → GetAccountById response → this body. The XML→JSON conversion
   makes digit-only strings NUMBERS (`postalCode: 78701`, `secustomerPhone: 5125550101`; empty phone stays `""`;
   leading zeros are expected to be lost, e.g. phone `0291234567` → 291234567 — unconfirmed).
   If first+last name are blank the client substitutes the login name (not exercised).
   Response `{"code":"Ok","reason":"Ok","amount":"<x.xx>","currency":"USD","transactionDate":"DDMMYYYY","setransactionType":"SHIPPING_COST"}`.
   `amount` is computed server-side (observed: US 0.00 for 1 item, 180.00 for 2 items; Germany 3 items 50.00 — rule unknown, unconfirmed).
5. `POST /accountservice/ws/GetAccountPaymentPreferencesRequest` (accountId, base64Token) → empty `<PaymentPreferences/>` for a fresh account.
   Branch (not exercised because accounts are fresh): saved SafePay → prefilled username + server-hashed password; saved
   MasterCredit → collapsed card view, `defaultPaymentMethodId` 20 → MasterCredit pre-selected; and later Update* instead of Add* calls.
Outcome `shippingCost` = `$` + response `amount`.
NEXT button: client only (no request).

### 2.7 pay
Branch on grid `paymentMethod`:

**SafePay** (`imgRadioButton=1`, grid safepayUsername/safepayPassword):
 * if `saveSafePay` = yes (checkbox default checked): `POST /accountservice/ws/AddSafePayMethodRequest`
   body `safePayUsername`=grid, `accountId`=userId, `safePayPassword`=grid (plain), `base64Token`. Fire-and-forget (payment does
   not wait for it) → `StatusMessage{success:true,id:0,reason:"SafePay data updated successfully"}`.
   (If the account already had SafePay saved → `UpdateSafePayMethodRequest` with constant `referenceId 1234567890` — not exercised.)
   `saveSafePay` = no → no preference call.
 * then the order POST (below) with `Transaction_PaymentMethod:"SafePay"`, `Transaction_AccountNumber:"843200971"` (constant).

**MasterCredit** (`imgRadioButton=2`, card form because no saved card):
 * The "save" checkbox is checked by default and the client ONLY pays if it is checked (bug): first
   `POST /accountservice/ws/AddMasterCreditMethodRequest` body (confirmed, in this order) `cardNumber` = `"4886" + grid cardNumber`
   (grid has 12 digits; UI field accepts exactly 12 digits, displayed as `4111 1111 1111`, spaces stripped), `expirationDate` =
   expMonth + expYear (e.g. `112031`), `cvvNumber` = grid cvv, `customerName` = grid cardholder, `accountId` = userId,
   `base64Token`; response `StatusMessage{success:true,id:0,reason:"Successful"}`; on success → order POST (sequential).
 * order POST with `Transaction_PaymentMethod:"MasterCredit"`, `Transaction_AccountNumber:"112987298763"` (constant).

**Order POST** `POST /order/api/v1/orders/users/{userId}` (`Authorization: Basic …`, JSON):
```
orderPaymentInformation:
  Transaction_AccountNumber      constant per method (SafePay "843200971", MasterCredit "112987298763")
  Transaction_Currency           shippingcost response .currency ("USD")
  Transaction_CustomerPhone      GetAccountById.phoneNumber (number-converted)
  Transaction_MasterCredit_CVVNumber      card.cvv  (SafePay: "" )
  Transaction_MasterCredit_CardNumber     "4886" + card.number   (SafePay: "4886" — prefix only)
  Transaction_MasterCredit_CustomerName   card.name (SafePay: "")
  Transaction_MasterCredit_ExpirationDate month+year; SafePay: client default "122027" (hard-coded "BUG 166001" defaults 12/2027)
  Transaction_PaymentMethod      "SafePay" | "MasterCredit"
  Transaction_ReferenceNumber    constant 0
  Transaction_SafePay_Password   grid safepayPassword (SafePay) / "" (MC)
  Transaction_SafePay_UserName   grid safepayUsername (SafePay) / "" (MC)
  Transaction_TransactionDate    shippingcost response .transactionDate (DDMMYYYY, server date)
  Transaction_Type               constant "PAYMENT"
orderShippingInformation:
  Shipping_Address_Address       GetAccountById.address
  Shipping_Address_City          .cityName
  Shipping_Address_CountryCode   .countryId (numeric country id, e.g. 40 US)
  Shipping_Address_CustomerName  firstName + " " + lastName
  Shipping_Address_CustomerPhone .phoneNumber
  Shipping_Address_PostalCode    .zipcode (number-converted)
  Shipping_Address_State         .stateProvince
  Shipping_Cost                  **computed** = cart subtotal Σ price*quantity (+cartIncrement) — NOT the shipping amount (mislabelled)
  Shipping_NumberOfProducts      Σ quantity
  Shipping_TrackingNumber        constant 0
purchasedProducts: [ {hexColor: cart color.code, productId, quantity, hasWarranty:false} ]   (from cart response)
```
Response `{"success":true,"code":"Ok","reason":"order completed successfully","orderNumber":<10 digits>,
"paymentConfirmationNumber":<10 digits>,"trackingNumber":<10 digits>,"hasWarranty":false}` (all server-generated).
Then (clearCartEvent) `DELETE /order/api/v1/carts/{userId}` (Basic) → `{"userId":…,"productsInCart":[]}`.
Branch: `success:false` / HTTP error → error text in `#payNowSPErrorLabel`, no confirmation (not exercised).

### 2.8 confirmation outcomes
* `orderNumber` (#orderNumberLabel) = order response `.orderNumber`.
* `trackingNumber` (#trackingNumberLabel) = order response **`.paymentConfirmationNumber`** (UI labels it "tracking number";
  the real `trackingNumber` field is not displayed).
* `paidWith` = client variable TransPaymentMethod (= branch constant "SafePay"/"MasterCredit").
* `orderSubtotal` = client Σ price*qty of cart (= order request Shipping_Cost).
* `orderShipping` = shippingcost response `amount`.
* `orderTotal` = subtotal + shipping amount (client computed).
* Cart badge returns to empty (after DELETE carts).

### 2.9 order history
User menu → My orders: `GET /order/api/v1/orders/history/lines/users/{userId}` (Basic) →
`{"UserId","OrderNumber","OrderTime"(epoch ms),"TotalOrderPrice","OrderLines":[{UserId,OrderNumber,orderTime,OrderDate "DD/MM/YYYY",
ProductID,ProductImageUrl,ProductName,ProductColorCode,ProductColorName,PricePerUnit,Quantity}]}`.
(When there are 2+ orders the shape is presumably a list — unconfirmed; our accounts have exactly one.)
Outcomes `historyOrderNumber` = OrderLines[].OrderNumber (== earlier orderNumber → cross-request correlation),
`historyProduct` = ProductName.

### 2.10 sign out (final step) — and (reference only) account deletion
Final step in the traces: user menu → Sign out → `POST /accountservice/ws/AccountLogoutRequest` body `<loginUser>` = userId
(numeric), `<base64Token>Basic <t_authorization></base64Token>` → `StatusMessage{success:true,userId,reason:"Logout Successful"}`.
No cart reload request (guest cart comes from the `userCart` cookie). Header user label becomes empty (client state).

Reference only (not in final traces): User menu → My account (route resolve): `POST …/GetAccountByIdNewRequest`, `POST …/GetAddressesByAccountIdRequest`
(accountId, base64Token → list of ShippingAddress{id, addressLine1, city, country "UNITED_STATES_US", state, postalCode, accountId}),
`POST …/GetAccountPaymentPreferencesRequest` (now containing SafePay pref with server-side hashed password
(40-hex SHA-1-looking) if saved, or MasterCredit pref).
Delete Account → yes: `POST /accountservice/ws/AccountPermanentDeleteRequest` body `accountId`, `base64Token` →
`StatusMessage{success:true,userId:0,reason:"Account(orders, address, payment, account) deleted completely and permanently "}`.
Then the client does `location.reload()` after 2 s → full page reload (ambient requests of §1 again), user logged out
(state was memory-only). The myAccount controller also re-checks login every 2 s client-side (no requests).

---------------------------------------------------------------------------------------------------------
## 3. FLOW 2 — account self-service (tests/account.spec.ts, grid key `account`)

Steps: open store → register → sign out → sign in (row `loginMode`: `direct` | `wrongFirst`) → view My account →
edit account details → verify → sign out.

Grid columns: id, usernamePrefix, password(secret), emailDomain, firstName, lastName, phone, country, city, address,
state, postalCode, allowOffers(yes|no), loginMode, wrongPassword(secret, empty when direct), newFirstName, newCity,
newPhone, newCountry. Username/email test-generated as in flow 1.

1. register: as §2.1, but `allowOffersPromotion` = grid allowOffers (`yes`→true, `no`→false; checkbox default checked, clicked only for `no`).
   Auto-login + `GET carts/{userId}` as before. Outcome `registeredUser` = username.
2. sign out: `POST /accountservice/ws/AccountLogoutRequest` body `<loginUser>` = **userId** (numeric, not the name!),
   `<base64Token>Basic <t_authorization></base64Token>` → `StatusMessage{success:true,userId,reason:"Logout Successful"}`.
   Client then clears memory state; guest cart reloaded from cookie (no request).
3. sign in:
   * `wrongFirst`: `POST …/AccountLoginRequest` `<email></email>` (empty), `<loginPassword>`=grid wrongPassword, `<loginUser>`=username →
     `success:false, userId:<the real id!>, reason:"Incorrect user name or password."` (no token). Outcome `loginError` = response `reason`
     (shown in `#signInResultMessage`). No further requests. Server-side failed-attempt counter increments (3 → blocked for 300 s; not reached).
   * then (both modes): `POST …/AccountLoginRequest` with grid `password` → success (as §2.1); then
     `GET /order/api/v1/carts/{userId}` (join guest cart; guest cart empty → no PUT). Outcome `loggedInUser` = username.
4. view My account: `GetAccountByIdNewRequest`, `GetAddressesByAccountIdRequest`, `GetAccountPaymentPreferencesRequest` (as §2.10).
   Outcomes `accountName` = firstName + " " + lastName, `accountCountry` = countryName, `accountCity` = cityName (all from GetAccountByIdNew response, i.e. registration grid values round-tripped).
5. edit account details: route `#/accountDetails` → `GetAccountByIdNewRequest` (+ `GetCountriesRequest` for the select).
   Save → (changeUserPassword is skipped client-side because the password fields are empty — no request) →
   `POST /accountservice/ws/AccountUpdateRequest` body:
   | field | origin |
   |---|---|
   | lastName | GetAccountByIdNew.lastName (unchanged) |
   | firstName | grid newFirstName |
   | accountId | userId |
   | countryId | computed from grid newCountry via GetCountries: `"<name>,<isoName>"` |
   | stateProvince | GetAccountByIdNew.stateProvince (unchanged) |
   | cityName | grid newCity |
   | address | GetAccountByIdNew.homeAddress (unchanged) |
   | zipcode | GetAccountByIdNew.zipcode (number-converted by XML→JSON) |
   | phoneNumber | grid newPhone |
   | email | GetAccountByIdNew.email (= generated email) |
   | accountType | GetAccountByIdNew.accountType (20) |
   | allowOffersPromotion | GetAccountByIdNew.allowOffersPromotion (= registration value) |
   | base64Token | `Basic <t_authorization>` |
   → `StatusMessage{success:true, userId, reason:"Account updated successfully"}`; client navigates to `#/myAccount`
   (again GetAccountByIdNew + GetAddressesByAccountId (now 2 addresses, newest first) + GetAccountPaymentPreferences).
   Observed oddity: after update the account's `accountType` comes back as 10 instead of 20 (server-side; unconfirmed why).
6. verify: outcomes `updatedName` (= newFirstName + " " + lastName), `updatedCountry` (= countryName in the post-update
   GetAccountByIdNew response; recorded but NOT asserted, because the server may store a different country than requested —
   A03 newCountry Canada → stored/displayed `Kyrgyzstan`), `updatedCity`, `updatedPhone`
   — from the GetAccountByIdNew response after update.
7. sign out (end): `AccountLogoutRequest` as in step 2 / §2.10.

---------------------------------------------------------------------------------------------------------
## 4. Things a converter must get right (summary)
* SOAP vs REST mix on the same host; SOAP operation name is both the URL path tail and the SOAPAction suffix.
* userId correlation: from AccountCreate/AccountLogin response → order URLs and SOAP `accountId` and logout `loginUser`.
* Auth = Basic base64(username:password) — derivable from inputs or from login response `t_authorization`; JWT/sessionId from login unused.
* order `sessionId` correlation: GET carts response → add-to-cart form body and shippingcost JSON.
* productId and colour code: lookup by name in search / product responses.
* countryId string: lookup in GetCountries response by grid country name → "name,iso".
* Shipping/order address fields come from GetAccountById (server round-trip of registration inputs), with numeric coercion.
* Order `Shipping_Cost` = computed subtotal; `Shipping_NumberOfProducts` = computed Σ qty; transactionDate/currency from shippingcost response.
* Constants: account numbers per payment method, `4886` card prefix, SafePay default expiration `122027`, Transaction_Type PAYMENT, ReferenceNumber 0.
* "trackingNumber" outcome = paymentConfirmationNumber.
* Branches: paymentMethod (SafePay vs MasterCredit → different SOAP pre-call + order body), saveSafePay (AddSafePayMethod or nothing),
  loginMode (extra failed login call), allowOffers (body value only). Server-state branches avoided by fresh accounts (Add vs Update payment methods; saved prefs UI).
* Username/email are test-generated per run (not grid values).
