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

