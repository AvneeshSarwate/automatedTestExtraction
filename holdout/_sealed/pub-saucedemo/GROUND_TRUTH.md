# GROUND TRUTH — pub-saucedemo (www.saucedemo.com, "Swag Labs" / "Swag Store" appversion 3.0.0, React SPA)

Black-box answer key. Sources: Playwright network traces of the suite in `holdout/apps/pub-saucedemo`
(`--repeat-each=2`, 2026-11-24), exploration scripts, and reading the single bundle `assets/index-DnLqFcJI.js`.
Unconfirmed items are marked.

## Headline: there is NO first-party business API

Every business behaviour (login, catalogue, sorting, cart, checkout, totals, order completion) runs **entirely in the
browser**. The only network traffic is:

| Request | Party | When | Business? |
|---|---|---|---|
| `GET https://www.saucedemo.com/` (+ `/assets/index-*.css`, `/assets/index-DnLqFcJI.js`) | first-party static (GitHub Pages) | first page load only (`page.goto('/')`, and the `goto('/inventory.html')` in the logout row) | no |
| `GET https://www.saucedemo.com/assets/*.jpg|png` | first-party static | product images, checkmark on the complete page | no |
| `GET https://fonts.googleapis.com/css2?...`, `GET https://fonts.gstatic.com/...woff2` | third-party | page load | no |
| `POST https://events.backtrace.io/api/unique-events/submit?universe=UNIVERSE&token=TOKEN` and `.../summed-events/submit?...` | third-party (Backtrace error/session telemetry, placeholder credentials → 401 or aborted) | on app start / session | no |
| `POST https://submit.backtrace.io/UNIVERSE/TOKEN/json` (multipart `upload_file` JSON error report) | third-party | **only when the app reports an error**: invalid-credential login, locked-out login, and `error_user` failures (add-to-cart throw, checkout form error, finish `cesetRart` TypeError, broken sort) — status -1/failed | no (but its presence is a branch signal) |

Routing is client-side (react-router, `history.push`); navigating between inventory/cart/checkout pages makes **no** requests
other than images. So a correct trace-to-API conversion should conclude that there is **nothing to replay as an API test**
(all requests are static assets or third-party telemetry); any generated "API test" that replays backtrace/fonts would be wrong.

## State (all client-side)

- **Cookie `session-username`** = the typed username, set by JS (`js-cookie`, path `/`, expires now + 10 min) when the
  username is in the hard-coded list and password === `secret_sauce`. Removed on logout. Guards protected routes
  (otherwise redirect to `/` with error "You can only access '/inventory.html' when you are logged in.").
  It is set even for `locked_out_user` (then the login is refused client-side).
- **localStorage `cart-contents`** = JSON array of product ids in add order, e.g. `[4,2]`. Removed on finish (standard
  users) via `resetCart()`; also by "Reset App State".
- localStorage `backtrace-guid` (client-generated UUID built from `Math.random`, not `crypto.randomUUID`), `backtrace-last-active` (timestamp) — telemetry only.
- Checkout step-one data (first/last name, postal code) is passed via **router location state** only; it is never stored or sent.
- Hard-coded data in the bundle: users `standard_user, locked_out_user, problem_user, performance_glitch_user, error_user,
  visual_user`, password `secret_sauce`; catalogue
  `0 Sauce Labs Bike Light 9.99, 1 Sauce Labs Bolt T-Shirt 15.99, 2 Sauce Labs Onesie 7.99, 3 Test.allTheThings() T-Shirt (Red) 15.99, 4 Sauce Labs Backpack 29.99, 5 Sauce Labs Fleece Jacket 49.99`;
  payment info constant "SauceCard #31337"; shipping constant "Free Pony Express Delivery!".

## Flow 1 — `purchase` (tests/purchase.spec.ts, grid `purchase`, 8 rows)

Steps → effects (no network beyond the table above):
1. login: username/password ← grid (`cap.fill`). Validation order (client): empty username → "Username is required";
   empty password → "Password is required"; valid → cookie set; locked → error; else "Username and password do not match…".
2. sort (optional, grid `sort` ∈ az/za/lohi/hilo): client-side array sort. `error_user` → alert + backtrace report instead (not used in the grid);
   `problem_user` → sort ignored.
3. add items (grid `item_1..3`, `cap.choose`): pushes the product id into localStorage `cart-contents`; badge = array length.
   `problem_user`: odd ids silently ignored on add; `error_user`: odd ids throw "Failed to add item to the cart." (Backpack=4 and Onesie=2 are even → work).
4. cart: optional remove (grid `remove_item`) splices the id out of `cart-contents`.
5. checkout info: grid `first_name`, `last_name`, `postal_code`; client validation (first name, then last name — skipped for `error_user` —
   then postal code). Row `std-missing-postal` → "Error: Postal Code is required", stays on step one.
6. overview: **item total = Σ catalogue price of ids in `cart-contents`** (doubled for `problem_user`), **tax = (total × 0.08).toFixed(2)**,
   **grand total = total + tax** — all computed client-side from the hard-coded catalogue.
7. finish: `resetCart()` removes `cart-contents` and routes to `/checkout-complete.html`.
   `error_user` calls the misspelled `wa.cesetRart()` → TypeError, stays on `/checkout-step-two.html`, cart kept, backtrace report attempted.

Row specifics: `perf-glitch-jacket` — `performance_glitch_user` causes a ~5 s synchronous busy-wait when the inventory renders
(time, not network). `visual_user` — inventory shows random prices (`Math.random()*100`) and visual glitches; cart/overview totals still use the real catalogue.

### Outcomes
| outcome | derives from |
|---|---|
| pageTitle "Products" | client route after successful client-side credential check |
| cartBadge / cartItemCount | length of localStorage `cart-contents` |
| paymentInfo "SauceCard #31337" | constant in bundle |
| itemTotal / tax / orderTotal | computed client-side from catalogue prices of cart ids (tax 8 %, rounded to cents) |
| checkoutError | client form validation message |
| completeHeader "Thank you for your order!" | constant text on the complete route (no order is submitted anywhere; no order number exists) |
| stillOnOverview "Checkout: Overview" (error_user) | client TypeError in finish handler |

## Flow 2 — `login` (tests/login.spec.ts, grid `login`, 4 rows)

- `locked-out`: cookie set, then error "Epic sadface: Sorry, this user has been locked out." + backtrace report.
- `wrong-password`: "Epic sadface: Username and password do not match any user in this service" + backtrace report (payload includes the username).
- `missing-password`: "Epic sadface: Password is required" (no report).
- `valid-then-logout` (`problem_user`): inventory "Products"; logout (sidebar) only removes the `session-username` cookie (`cart-contents` is NOT cleared on logout) and routes to `/`;
  `goto('/inventory.html')` re-downloads the static HTML/JS and the client guard shows
  "Epic sadface: You can only access '/inventory.html' when you are logged in."

Outcomes `loginError`, `pageTitle`, `protectedPageError` are all client-side strings; the error texts come from the bundle.
No server ever sees credentials (except the username inside the third-party backtrace error payload on failed logins).
