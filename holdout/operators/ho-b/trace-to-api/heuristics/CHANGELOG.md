# Heuristic library changelog

## core change — 2026-11-24

Core engine fixes from dev-set traces: sub-ms monotonic timing; causal start-order availability; per-actor (browser context) cookie jars; httpOnly cookies treated as server-set when Set-Cookie is missing from the trace; referer browser-managed; raw HTML as a source; ETag header kept as a source; >=2 grid rows required for constants/inputs; unseen categorical values evaluate to unknown; novel-path runs excluded from prediction scoring; branch heuristics use precedence (first with a unique verified predicate wins); 'agree' predicate.

## core change — 2026-11-24

Constants prefer a traced source only when they look like opaque tokens (was: any value >= 16 chars, which mis-explained MIME types); an echo of an earlier request's value never beats a constant.

## v2 — learned.request.edge-infrastructure (2026-11-24)

CDN/edge infrastructure endpoints served on the app origin (e.g. /cdn-cgi/* RUM beacons and bot-challenge posts, edge analytics paths) are infrastructure traffic, not business API calls: excluded from replay, kept as sources.

- Rationale: pub-toolshop: same-origin Cloudflare /cdn-cgi RUM beacons and bot-challenge posts were 73 residue items (browser timings, challenge payloads) and would have been replayed/load-tested. Generalizes to edge/CDN infra paths on any first-party origin.
- Position: before core.request.telemetry
- Gains: 0 settled, 73 resolved by exclusion (pub-toolshop)
- Excluded (acknowledged): 288
- Approved conflicts: 0
- Shadow overlaps: 0

## core change — 2026-11-24

Proposals are requested with each of the first 3 distinct observed values in front (an uninformative first run hid transforms such as upper(input)); JSON response bodies are exposed whole as loc 'json' for record lookups (not used by correlate).

## v3 — learned.explain.relative-date (2026-11-24)

A YYYY-MM-DD field is computed from the request date: today plus a numeric grid input (days), today plus a fixed offset, the first of a later month, or one such rule per value of a categorical grid input. Unseen categories evaluate to unknown.

- Rationale: Client-computed dates relative to today (input day offsets, presets per categorical input such as today / first of next month / +30 days) were unexplained in dev-a and dev-b; recomputed at replay time so they never go stale.
- Position: before core.explain.generated
- Gains: 5 settled, 0 resolved by exclusion (dev-a, dev-b)
- Excluded (acknowledged): 0
- Approved conflicts: 0
- Shadow overlaps: 0

## v4 — learned.explain.keyed-lookup (2026-11-24)

A field equals an attribute of the record (JSON array element, or HTML <select> option) whose key/label equals a grid input — the record is looked up by that key at replay instead of by a fixed position.

- Rationale: Record chosen by a human-readable key (JSON array element or <select> option label = grid input) — the classic 'pick ID by label' correlation; 5 fields unexplained in dev-a/dev-b/toolshop. Low precedence (after correlate) because high precedence produced coincidental lookups (invoice by billing country) on single-record lists.
- Position: before core.explain.generated
- Gains: 5 settled, 0 resolved by exclusion (dev-a, dev-b, pub-toolshop)
- Excluded (acknowledged): 0
- Approved conflicts: 0
- Shadow overlaps: 8

## v5 — learned.explain.number-format (2026-11-24)

A numeric field equals a grid input or earlier value re-formatted: grouping separators added/removed and/or a fixed number of decimals (e.g. "1250" → "1,250.00", "150,000" → 150000). Formatting is inferred from the sent value and verified on every run.

- Rationale: UI re-formats numbers before sending (grouping separators, fixed decimals, EU/US styles): amount and revenue fields unexplained in dev-a/dev-b. Format inferred from the sent value and must be explicit in params.
- Position: before core.explain.generated
- Gains: 3 settled, 0 resolved by exclusion (dev-a, dev-b)
- Excluded (acknowledged): 0
- Approved conflicts: 0
- Shadow overlaps: 4

## core change — 2026-11-24

Constants observed only alongside one value of a secret input are flagged (possible secret-derived values such as TOTP codes; derivation cannot be checked offline). Fixed false confidence on dev-b OTP.

## v6 — learned.explain.labelled-choice (2026-11-24)

A field equals the value of the HTML choice (submit button or radio sharing one name) whose visible label contains a grid input as a whole token, among >= 2 choices — the choice is looked up by that key at replay.

- Rationale: ho-b: account chosen on a multi-button 'choose account' page by the code shown in the button label; form posts the button's opaque value. General pattern: choice (button/radio group, >=2 options) picked by a label token equal to a grid input. Gate: +2 GAIN, 0 conflicts, 0 shadow, mispredictions unchanged.
- Position: before core.explain.generated
- Gains: 2 settled, 0 resolved by exclusion (ho-b-20261124)
- Excluded (acknowledged): 0
- Approved conflicts: 0
- Shadow overlaps: 0

## v7 — learned.explain.category-map (2026-11-24)

A field is a many-to-one lookup of a categorical grid input (table learned from the runs; every key seen in >= 3 rows; never for values equal to a secret input; >= 2 distinct outputs; not the identity). Unseen keys produce no value. Not used for outcomes, secrets or empty inputs.

- Rationale: ho-b: search scope derived client-side from a categorical input (3 transport modes -> 2 kinds). Table learned from runs, >=3 rows per key, unseen keys -> no value; excluded for outcomes, secrets, empty inputs after gate v1/v2 showed coincidental tables (username->password, billingMethod->quoteStatus). Gate v3: +1 GAIN, 0 conflicts, mispredictions unchanged; 2 SHADOW in dev-a (agency->username) lose to input.username at low precedence.
- Position: before core.explain.generated
- Gains: 1 settled, 0 resolved by exclusion (ho-b-20261124)
- Excluded (acknowledged): 0
- Approved conflicts: 0
- Shadow overlaps: 2

## v8 — learned.explain.canonical-prefix (2026-11-24)

A field equals a grid input with a fixed prefix added unless the input already carries it (canonical identifier form). Requires runs of both kinds.

- Rationale: ho-b: identifier typed with or without its scheme prefix ('1263' / 'UN3481') always sent canonical ('UN1263'). Proposed only when runs show both cases. Gate: +1 GAIN, 0 conflicts, 0 shadow, mispredictions unchanged.
- Position: before core.explain.generated
- Gains: 1 settled, 0 resolved by exclusion (ho-b-20261124)
- Excluded (acknowledged): 0
- Approved conflicts: 0
- Shadow overlaps: 0

