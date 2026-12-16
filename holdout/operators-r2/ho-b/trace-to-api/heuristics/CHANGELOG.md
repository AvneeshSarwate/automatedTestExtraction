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

## core change — 2026-11-24

concat may contain one unpredictable part (clock/generated) and is verified as a pattern; a client-state ('derived') explanation loses to any verified explanation replay can produce (e.g. echo of a value already sent).

## v6 — learned.explain.embedded-clock (2026-11-24)

A value is constant text with the current time embedded (epoch ms/s or ISO-8601), e.g. "v2|all|1795503670250" — explained as const + clock + const; the time part is regenerated at replay.

- Rationale: Client-built strings embedding the current time (consent cookie 'v2|all|<epochMs>' in dev-b); generic for nonces/cache keys/composite client ids.
- Position: before core.explain.generated
- Gains: 2 settled, 0 resolved by exclusion (dev-b)
- Excluded (acknowledged): 0
- Approved conflicts: 0
- Shadow overlaps: 45

## core change — 2026-11-24

Outcomes that match only a grid input (the test's own expected value) are flagged, with a client-side-state note when storage writes were captured; replay skips outcomes the UI run never reached; grids grouped per flow are merged; explain accepts outcome residue ids (operator feedback, pub-saucedemo).

## v7 — learned.explain.display-format (2026-11-24)

A displayed value is a server value formatted for humans: currency (symbol + grouped decimals, via numfmt), enum → sentence/title case, or enum → label through a dictionary learned from the runs (every key seen ≥2 times, unseen keys give no value).

- Rationale: UI shows server values formatted for humans (currency, enum case, enum→label dictionary). Traces 5 outcomes in dev-a and the confirm-button action in dev-b to response fields. First version overfit (row-identifying keys; gate showed mispredictions 1→71); tightened to word labels, data-field keys and ≥2 rows per key.
- Position: before core.explain.generated
- Gains: 6 settled, 0 resolved by exclusion (dev-a, dev-b)
- Excluded (acknowledged): 0
- Approved conflicts: 0
- Shadow overlaps: 1

## core change — 2026-11-24

fns can be marked partial (learned dictionaries): no value outside the learned domain = unknown, scored as unpredicted rather than wrong; relative-date v2 marks dateRuleByKey partial. Gate reports now list new mispredictions.

## core change — 2026-11-24

Corpus sanitizer replaces secret plaintext only on token boundaries (a 3-digit CVC was being replaced inside a UUID, corrupting the case and causing a false misprediction). Corpus cases dev-a, dev-b, pub-toolshop rebuilt; all goldens show 0 mispredictions.

## v8 — learned.explain.totp (2026-11-24)

A 6–8 digit field is a TOTP one-time code (RFC 6238) of a secret grid input at the request time. Needs the secret in memory (`--grid`) to verify; replay computes it live.

- Rationale: RFC 6238 one-time codes from a secret seed (MFA step in dev-b, both users). Verified offline only when the team's grid supplies the seed in memory (--grid); replay computes the code live.
- Position: before core.explain.generated
- Gains: 2 settled, 0 resolved by exclusion (dev-b)
- Excluded (acknowledged): 0
- Approved conflicts: 0
- Shadow overlaps: 0

## core change — 2026-11-24

Operator feedback (held-out operators): body-shape variants with learned conditions; decisions.json (choose among verified explanations/conditions); unexplained fields diagnosed as non-replayed traffic or lost trace bodies; form-encoded secrets and Luhn-valid card numbers scrubbed from the corpus; number-format v2 lossless only; replay records each sent request.

## core change — 2026-11-24

Evaluator/operator feedback round 1: outcomes must trace to a response (input- or request-only = circular); PASS requires an asserted outcome; flow warnings for client-side-only flows; first(A|B) path-dependent sources (incl. empty when the source step did not run); positional list picks prefer keyed alternatives, else 'review' residue; branch conditions ignore assertion-only grid columns and may use the HTTP status of conditional earlier steps (missingAs ∅), chained status conditions combined with agree(); --allow-origin accepts path prefixes; secret-derived-constant guard limited to code-like values.

## v9 — learned.explain.value-coercion (2026-11-24)

A grid input coerced to its wire form: boolean words (yes/no, on/off, y/n) → true/false; digits with a separator mask ↔ digits only (e.g. "30-90-89" ↔ "309089"); empty optional value → null (otherwise the value itself or its number re-format).

- Rationale: Wire-type coercion of human-entered values: yes/no→boolean (dev-a certificate flags), digit masks (dev-b sort code), empty optional→null (dev-a building limit).
- Position: before core.explain.generated
- Gains: 5 settled, 0 resolved by exclusion (dev-a, dev-b)
- Excluded (acknowledged): 0
- Approved conflicts: 0
- Shadow overlaps: 1

## core change — 2026-11-24

Operator feedback (ho-a): prefixed / long mixed-case random path segments are ids even without digits; gate accepts a heuristic whose only effect is removing mispredictions; repeated CLI flags accumulate; replay records response snippets for FAIL reasons.

## core change — 2026-11-24

relative-date v3: explanations learned from runs recorded on a single calendar day are reported as review items (weekday/business-day rules indistinguishable); notes starting 'review:' become review residue.

## core change — 2026-11-24

Performance only (results verified identical with t2a corpus verify): indexed source lookups (hash + binary search), memoized per-request source lists, inverted value/transform indexes for correlation, transforms limited to values ≤2 KB, per-run alignment/index reused across prediction folds, goldens carry an engine+library fingerprint so the gate reuses them as its baseline and accept writes the gated results as new goldens.

## v10 — learned.explain.submit-choice (2026-11-24)

A field equals the value of one of several same-named HTML submit buttons; the chosen button is the only one whose visible label contains a grid input as a whole token — looked up by that key at replay instead of copied.

- Rationale: ho-b: account picker page renders one submit button per account (label 'Name (CODE)'); the posted accountId is the value of the button whose label contains the grid accountCode as a token. General pattern: record picked from a list of same-named submit buttons by a key in its label (tenant/account/plan pickers). Gate: 2 gains, 0 conflicts, 0 mispredictions.
- Position: before core.explain.generated
- Gains: 2 settled, 0 resolved by exclusion (ho-b-20261124)
- Excluded (acknowledged): 0
- Approved conflicts: 0
- Shadow overlaps: 0

## v11 — learned.explain.input-category-map (2026-11-24)

A short code-like field is a dictionary image of one categorical grid input (many-to-one allowed): learned map, every key backed by >= 2 grid rows, at least 2 distinct outputs and fewer outputs than keys (the map coarsens), value not itself a grid input; unseen keys give no value. Uses the `label` dictionary fn.

- Rationale: ho-b: transport mode FCL/LCL/AIR is sent to a location search as kind sea/sea/air. General pattern: a categorical grid input coarsened into a wire category code through a learned many-to-one dictionary (each key on >=2 rows; unseen key -> unknown). v1 gate showed 7 SHADOW coincidences (one-to-one key->id maps, agency->username); tightened to require coarsening and a value that is not itself an input; v2 gate: 1 gain, 0 conflicts, 0 shadow, 0 mispredictions.
- Position: before core.explain.generated
- Gains: 1 settled, 0 resolved by exclusion (ho-b-20261124)
- Excluded (acknowledged): 0
- Approved conflicts: 0
- Shadow overlaps: 0

## v12 — learned.explain.ensure-prefix (2026-11-24)

A field equals a grid input with a fixed alphabetic scheme prefix added only when the typed value does not already start with it (e.g. "1263" → "UN1263", "UN3481" → "UN3481"); proposed only when both forms occur in the runs.

- Rationale: ho-b: UN number typed as '1263' or 'UN3481' is always sent as 'UN<digits>'. General pattern: client normalizes an identifier to carry its scheme prefix only when missing; requires both forms in the evidence. Gate: 1 gain, 0 conflicts, 0 shadow, 0 mispredictions.
- Position: before core.explain.generated
- Gains: 1 settled, 0 resolved by exclusion (ho-b-20261124)
- Excluded (acknowledged): 0
- Approved conflicts: 0
- Shadow overlaps: 0

## v13 — learned.poll.leave-pending (2026-11-24)

Poll stops when a response field leaves the single pending value it had on every non-final attempt (final attempts carry >= 2 different terminal values, never the pending one).

- Rationale: ho-b: document scan polled while status SCANNING, ends ACCEPTED or REJECTED (2 terminal values, so core.poll.until cannot fire). General pattern: poll until the status leaves its single pending value; also settles 2 dev-b payment-status polls (PROCESSING). Gate: 3 gains, 0 conflicts, 0 mispredictions.
- Position: end of list
- Gains: 3 settled, 0 resolved by exclusion (dev-b, ho-b-20261124)
- Excluded (acknowledged): 0
- Approved conflicts: 0
- Shadow overlaps: 0

