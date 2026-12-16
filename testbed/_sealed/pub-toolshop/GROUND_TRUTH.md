# GROUND TRUTH — pub-toolshop (practicesoftwaretesting.com, "Toolshop" v2.5, Angular 20)

Black-box answer key. Sources: Playwright network traces of the suite in
`testbed/apps/pub-toolshop` (2 full `--repeat-each=2` runs, 2026-11-24), ad-hoc exploration scripts,
and reading the site's minified Angular bundles (`main-GAD5H2ZL.js` + lazy chunks). Anything not
directly observed is marked **unconfirmed**.

## Hosts

| Host | Party | Role |
|---|---|---|
| `practicesoftwaretesting.com` | first-party (SPA host) | HTML, JS chunks, `/assets/i18n/en.json`, Cloudflare `/cdn-cgi/rum` + `/cdn-cgi/challenge-platform/...` (bot-management, not business) |
| `api.practicesoftwaretesting.com` | **first-party business REST API** (Laravel-style JSON; CORS from the SPA) | every business call below |
| `static.cloudflareinsights.com` | third-party | beacon script |
| `www.googletagmanager.com`, `www.google-analytics.com/g/collect` | third-party | GA4 (`tid=G-0BJFXRKTYC`); page views + a `purchase` event after the invoice is created. Sets JS cookies `_ga`, `_ga_0BJFXRKTYC`. Not business-relevant. |

Auth: JWT bearer. `POST /users/login` returns `{access_token, ...}` (other keys such as token_type/expires_in **unconfirmed**);
the SPA stores it in **localStorage `auth-token`** and sends `Authorization: Bearer <auth-token>` on every subsequent API call
(including GETs of public resources). JWT `exp - iat = 300 s` (token lifetime 5 min; the SPA probably refreshes via
`/users/refresh` — **unconfirmed**, never observed within a test). Cookie `cf_clearance` (Cloudflare, httpOnly) is present but
is not needed by the API (plain curl works against the API without it).

Important server-side facts:
- **The database is re-seeded periodically** (observed: all seeded product IDs changed between two runs ~15 min apart; seeded
  users' `created_at` = 06:00 the same day; invoice numbers restart, e.g. `INV-2026000012` appeared twice on different users).
  ⇒ Product IDs must be **correlated from the search response**, never hard-coded. Self-registered accounts vanish at a reset.
- The documented demo accounts (`customer@…`, `customer3@…` / `welcome01`) were locked/changed by other users on the day,
  which is why each checkout run self-registers a fresh account.
- The backend occasionally returns transient 500 on `/users/register` and 422 "selected product id is invalid" on add-to-cart
  (the latter coincided with a DB re-seed). The tests retry those clicks (recorded as `cap.note('retry', …)`; no retries
  happened in the final run).
- `GET /users/me` is called ~2× on every SPA page load / route change (header component + page); responses 401 when logged out.
  Some get cancelled (status -1). Pure noise for the business flow.

---

## Flow 1 — `checkout` (register → login → search → product → cart → checkout → invoice)

Test: `tests/checkout.spec.ts`, rows in `grid.json → checkout` (7 rows).

### Request sequence (business calls only, in order)

1. `GET /users/me` ×2 → 401 (register page load, logged out).
2. `GET /postcode-lookup?country={country}&postcode={postal_code}&house_number={house_number}` → 200, **usually twice**
   (identical). Triggered client-side when country, postal_code and house_number are all non-empty (each of
   postal_code/house_number has a 300 ms debounced `valueChanges` listener + country listener; both fire ⇒ duplicate call).
   Response `{street, house_number, city, state, country, postcode}` — a deterministic fake generator (same input → same
   output, e.g. NL/1012AB/5 → `Lesingel`, `Steensel`, `Noord-Holland`; GB and FR return `state: ""`). The SPA patches the
   form's street/city/state with it.
3. `POST /users/register` → 201 (empty body).
4. `GET /users/me` ×2 → 401 (login page).
5. `POST /users/login` body `{email, password}` → 200 `{access_token, …}`.
6. `GET /users/me` (×3–4) → 200 profile `{id, first_name, last_name, phone, dob, email, totp_enabled, created_at, address:{street, house_number:null, city, state, country, postal_code}}`.
7. Home page: `QUERY /products` body `{"page":"1","between":"price,1,100","is_rental":"false"}` (constant defaults; HTTP method
   is literally `QUERY`), plus `GET /brands`, `GET /categories/tree`, `GET /product-specs/names` (filters sidebar; constant).
8. `QUERY /products/search` body `{"q": search_query}` → paginated `{current_page, data:[{id, name, price, in_stock, is_rental, co2_rating, is_eco_friendly, …}], total…}`.
9. Click on product: `GET /products/{productId}` and `GET /products/{productId}/related`.
   *Branch `expect=out_of_stock`* (row `nl-out-of-stock`, product "Long Nose Pliers", `in_stock:false`): flow ends here; no cart call.
10. Add to cart:
    - `POST /carts` body `{}` → 201 `{id: cartId}` (only when sessionStorage has no `cart_id`; always the case for a fresh browser).
    - `POST /carts/{cartId}` body `{"product_id": productId, "quantity": <int quantity>}` → 200 `{"result":"item added or updated"}`.
11. Cart page: `GET /carts/{cartId}` (×2) → `{id, additional_discount_percentage, lat, lng, cart_items:[{id, quantity, discount_percentage, cart_id, product_id, product:{…}}]}`; `GET /users/me` ×2.
12. Billing-address step: form pre-filled from `GET /users/me` (`address` object). Typing `billing_house_number` triggers
    `GET /postcode-lookup?country={profile.country}&postcode={profile.postal_code}&house_number={billing_house_number}` (once),
    which **overwrites street/city/state** in the billing form.
13. Payment step, first click on "Confirm" (`finish`): `POST /payment/check` body `{payment_method, payment_details}` → 200 `{"message":"Payment was successful"}`.
    (Endpoint URL can be overridden by localStorage `PAYMENT_ENDPOINT`; not set in these runs.)
14. Second click on "Confirm": `POST /invoices` body
    `{billing_street, billing_city, billing_state, billing_country, billing_postal_code, payment_method, payment_details, cart_id}`
    → 201 `{…, user_id, invoice_date, invoice_number:"INV-YYYYnnnnnn", id, created_at, subtotal, total, …}`;
    then `DELETE /carts/{cartId}` → 204 (client empties cart, clears sessionStorage cart keys). GA `purchase` event (third-party).
    *Branch `expect=invoice_rejected`* (row `be-city-mismatch-rejected`): `POST /invoices` → **422**
    `{"billing_country":["The billing_country does not match the entered address. The city does not belong to the selected country."]}`;
    the SPA swallows the error (no message, no DELETE, stays on the payment step).
15. My invoices: `GET /invoices?page=1` → list (`{id, invoice_number, status:"AWAITING_FULFILLMENT", total, subtotal, …}`);
    details: `GET /invoices/{invoiceId}` → `{…, eco_discount_percentage, eco_discount_amount, additional_discount_*, invoicelines…}`;
    `GET /invoices/{invoice_number}/download-pdf-status` (polled for the "Download PDF" button; cancelled at test end).

### Field origins

**`GET /postcode-lookup` (registration):** `country` ← grid `country` (select option value = ISO code); `postcode` ← grid `postal_code`; `house_number` ← grid `house_number`.

**`POST /users/register`:**
| field | origin |
|---|---|
| first_name, last_name, dob, phone | grid columns of the same name |
| email | **test-generated**: `t2a.<first_name>.<last_name>.<Date.now()>@example.com` lower-cased, spaces removed (recorded via `cap.note('generated', …)` + `cap.fill('email')`) |
| password | grid `password` (secret) |
| address.country, address.postal_code | grid `country`, `postal_code` |
| address.street / city / state | **grid value if non-empty, else the postcode-lookup response** field (`street`,`city`,`state`). Rows with empty grid street/city/state rely on the lookup (NL, BE, GB street/city). GB row types only `state` because lookup gives `state:""`. |
| (house_number) | **not sent** — typed by the user but dropped by the SPA; profile has `house_number:null` |

**`POST /users/login`:** email ← same generated email; password ← grid `password`.

**`QUERY /products/search`:** `q` ← grid `search_query`.

**`GET /products/{id}` + `/related`:** `{id}` ← `id` of the search-response item whose `name` == grid `product` (the user clicks the card with that name; `cap.choose('product')`).

**`POST /carts`:** constant `{}`; response `id` = cartId → stored in **sessionStorage `cart_id`** (+ `cart_quantity` = grid quantity as string).

**`POST /carts/{cartId}`:** path ← `POST /carts` response `id` (via sessionStorage); `product_id` ← product id (from search/product response); `quantity` ← grid `quantity` (as integer).

**`GET /carts/{cartId}`:** cartId from sessionStorage.

**`GET /postcode-lookup` (billing):** country, postcode ← `GET /users/me` `address.country`/`address.postal_code` (which came from registration = grid); house_number ← grid `billing_house_number`.

**`POST /payment/check`:** `payment_method` ← grid `payment_method` (select value). `payment_details` depends on method (branch):
- `bank-transfer`: `{bank_name, account_name, account_number}` ← grid columns of same name.
- `credit-card`: `{credit_card_number, expiration_date, cvv, card_holder_name}` ← grid.
- `buy-now-pay-later`: `{monthly_installments}` ← grid (string, e.g. "6").
- `gift-card`: `{gift_card_number, validation_code}` ← grid.
- `cash-on-delivery`: `{}` (constant).

**`POST /invoices`:**
| field | origin |
|---|---|
| billing_country, billing_postal_code | profile (`GET /users/me` address) → originally grid `country`, `postal_code` |
| billing_street, billing_city, billing_state | **computed by precedence**: grid `billing_*` if non-empty (typed last) › billing postcode-lookup response (`street`/`city`/`state`, overwrote the profile pre-fill) › profile value. In the final rows: NL/DE/US use lookup values for all three; GB/FR use lookup street/city + grid `billing_state` (lookup state is empty); BE uses lookup street/state + grid `billing_city`="Amsterdam" (→ 422). |
| payment_method, payment_details | same as `/payment/check` |
| cart_id | sessionStorage `cart_id` (← `POST /carts` response) |
| (not sent) | billing house_number; no guest_* fields (those are only added when sessionStorage `guestCheckout` exists — guest checkout path, not exercised) |

**`DELETE /carts/{cartId}`**: cartId from sessionStorage. **`GET /invoices/{id}`**: id ← `/invoices?page=1` list item whose `invoice_number` matches (user clicks "Details" on that row). `download-pdf-status` path uses `invoice_number`.

### Branch conditions
- `row.expect == "out_of_stock"` → product response `in_stock:false`; UI shows "Out of stock", add-to-cart disabled; stop.
- `row.expect == "invoice_rejected"` → server-side city/country consistency check fails (422) — validation lives **only server-side**
  (mechanism unconfirmed; "Berlin"/DE was also rejected in an earlier exploratory run, while lookup-generated cities pass).
- Payment-method switch determines `payment_details` shape (client-side form + validators: bank_name `^[a-zA-Z ]+$`,
  account_number digits, gift card 16 alnum + 4 alnum code, card `dddd-dddd-dddd-dddd`, expiry `MM/YYYY` not in past, cvv 3–4 digits).
- Postcode lookup fires only when country + postcode + house_number are all non-empty (and postcode passes the per-country
  regex on the register form).
- Two-click confirm: the first click only validates payment (`/payment/check`), the second creates the invoice.

### Client-only vs server-only state
- localStorage: `auth-token` (JWT). (Optional `PAYMENT_ENDPOINT` override, unused.)
- sessionStorage: `cart_id`, `cart_quantity` (removed after the order), `guestCheckout` (unused here).
- Cookies: `_ga*` (GA, JS-set), `cf_clearance` (Cloudflare). None needed by the API.
- **Cart total shown in the UI is computed client-side**: Σ quantity × (discounted_price if discount_percentage else price), then
  an **eco discount of 5 %** if more than half of the units have `co2_rating` A or B. The server applies the same eco discount
  to the invoice (`subtotal`, `eco_discount_percentage: 5`, `eco_discount_amount`, `total`) — e.g. US row: 3 × 12.18 = 36.54 → total 34.71.
- Server-only: users, carts, invoices, invoice numbering, city/country validation, product catalogue (re-seeded IDs).

### Outcomes (what each `cap.outcome` derives from)
| outcome | UI element | derives from |
|---|---|---|
| accountHolder | nav menu text "First Last" | `GET /users/me` first_name + last_name (= grid) |
| stockStatus (out-of-stock row) | "Out of stock" label | `GET /products/{id}` `in_stock:false` |
| cartBadge | header cart badge | sessionStorage `cart_quantity` (= grid quantity), client-side |
| cartLineTotal | cart line total | client computed quantity × product price (from `GET /carts/{id}`) |
| cartTotal | cart total (regex only) | client computed (incl. eco discount), see above |
| paymentStatus | "Payment was successful" | `POST /payment/check` response `message` |
| orderConfirmation | "Thanks for your order! Your invoice number is INV-…" | `POST /invoices` response `invoice_number` |
| confirmButton (rejected row) | button still labelled "Confirm" | absence of a successful `POST /invoices` (422) |
| invoiceListRow | invoices table row (number … total) | `GET /invoices?page=1` item (`invoice_number`, `total`) |
| invoiceLine | invoice detail product row "qty product price lineTotal" | `GET /invoices/{id}` invoice lines (quantity, product name, unit price; line total = qty × price) |

---

## Flow 2 — `contact` (guest contact form)

Test: `tests/contact.spec.ts`, rows in `grid.json → contact` (4 rows). Not logged in.

Sequence: page load (`GET /users/me` ×2 → 401, `QUERY /products` + filter lookups from home), navigate to `/contact`, then on
"Send": `POST /messages` body `{"name", "subject", "message", "email"}` → 200
`{name, subject, message, email, status:"NEW", id, created_at}`. (Optional multipart attachment upload to
`/messages/{id}/attach-file` exists in the bundle — **unconfirmed**, not exercised.)

Field origins: `name` = **computed** `first_name + " " + last_name` (grid); `subject` ← grid `subject` (select value, e.g. `return`, `warranty`, `webmaster`, `payments`); `message` ← grid `message`; `email` ← grid `email`.

Branch: `expect == "too_short"` (message < 50 chars) → **client-side** validator (`minLength(50)`, `updateOn: blur`) blocks
the submit; **no `POST /messages` is sent**. Logged-in users would get first/last/email from the profile instead (not exercised).

Outcomes: `contactConfirmation` = static text "Thanks for your message! We will contact you shortly." shown after a 200 from
`POST /messages` (text itself is a client constant from i18n); `messageError` = client validation message (no network).
