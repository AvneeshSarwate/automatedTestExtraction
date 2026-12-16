# Writing a learned heuristic (agent guide)

You are closing a gap the deterministic library could not settle. Your output is **a new deterministic heuristic**,
not a one-off answer. The gate decides whether it joins the library; the operator approves conflicts.

## 0. Before you start

- Read the residue item's evidence: `t2a explain <results-dir> --item "<flow>|<step>|<field>" --out ev.json`.
- If you built the app or wrote its tests in this session, hand this analysis to a **fresh subagent** given only the
  evidence file and this guide — otherwise you will encode what you *know* instead of what the traces *show*.
- Decide the category first (see the triage table in SKILL.md). Many items need **more grid rows** or a
  **human decision**, not a heuristic. Do not write heuristics for those.

## 1. Find the general pattern

Ask: *what recurring web-app mechanism produced this value?* Good answers name a mechanism found in many apps:
"amount sent in minor units = displayed price × 100", "array element selected by a sibling field that equals an input",
"HMAC over method+path+body with a key from an earlier response". Bad answers mention this app's field names or paths.

Check it explains **every** run in the evidence (the engine will verify anyway), and think of a near-miss case where
the pattern should *not* fire — that becomes your negative fixture.

## 2. Pick the smallest kind

| Need | Kind | Example |
|---|---|---|
| a new computation over known sources | `library` (register a fn) **plus** an `explainer` that proposes it — or extend an existing explainer's search by registering a 1-arg fn (the core explainers already try every 1-arg fn) | `minorUnits(x) = round(x*100)` |
| a new way to *find* the source | `explainer` | element selected by sibling key |
| when a step happens | `branch` | condition on a response list being empty |
| when polling stops | `poll` | status reaches any terminal value |
| what to exclude/replay | `request` | a vendor's telemetry host |

Registering a **1-argument fn** is the cheapest heuristic: `core.explain.input` and `core.explain.correlate`
automatically try every registered 1-arg fn against inputs and sources.

## 3. Write it

Copy `heuristics/learned/_TEMPLATE.ts`. Expression language (verified by `engine/expr.ts`):

```
{op:'const',value} {op:'input',name} {op:'ref',ref:{kind:'resp',step,loc}|{kind:'req',step,field}|{kind:'event',event,key}}
{op:'fn',fn,args:[Expr],params?} {op:'concat',parts:[Expr]} {op:'gen',kind} {op:'clock',format,offsetMs?} {op:'cookieJar',name}
```

Source refs come from `obs.sources` (newest first). Response locations look like `body$.a.b[0]`, `header.x`,
`setcookie.name`, `location.query.k`, `html.input.name`, `html.meta.name`, `html.data.k`, `len:body$.items`,
plus whole documents for record lookups: `json` (entire JSON body) and `raw` (entire HTML). Read the existing learned
heuristics in `heuristics/learned/` first — e.g. `keyed-lookup.ts` (record chosen by label), `number-format.ts`,
`relative-date.ts` — they are worked examples and may already cover your case with a small extension.
Capture events (taps) are on `obs.run.events` (`gen.uuid`, `crypto.sign`, `crypto.importKey`, `storage.set`, …).

Fixture format: each run is `{ value, inputs?, sources?: { "<refStr>": value }, events?, t? }`; `expect` is the
`exprStr` of the chosen explanation or `null` (must stay flagged). Fixtures run through the **whole** library, so they also
test precedence.

## 4. Gate, then ask the operator

```bash
t2a selftest                                     # all fixtures, quick
t2a corpus add <results-dir> --case <app-name>   # if the motivating runs are not in the corpus yet
t2a gate --candidate heuristics/learned/<file>.ts --export heuristic [--before <heuristic-id>]
```

Read `heuristics/gate-reports/<id>.gate.md`. Then tell the operator, in plain words:
- what pattern it adds and how many items it newly settles (GAIN),
- any CONFLICT (a previously settled field would change) — show before/after; **never approve conflicts yourself**,
- whether mispredictions went up (gate fails if so).

Only on the operator's yes: `t2a accept --candidate ... --export heuristic --rationale "..." [--approve <ids|all>]`.

## 5. Placement (`--before`)

Precedence decides between several *verified* explanations. Default to LOW precedence — `--before core.explain.generated`
(right after the core correlator) — so your heuristic only settles what nothing simpler explains. Only a narrow,
high-evidence heuristic that should *replace* existing answers goes earlier, and then every CONFLICT must be shown to
the operator. The SHADOW section of the gate report shows where your heuristic competes with existing ones.

## 6. Lessons already learned (do not repeat them)

- **Coincidences verify too.** A value can match on every run by accident (one-element lists, a key that happens to
  equal an input in all rows). Require evidence that the mechanism mattered (e.g. a choice among ≥2 records) and add a
  negative fixture for the coincidence.
- **Propose from the data you were given, not from one run.** The engine also calls `propose()` with other distinct
  runs first, but your proposer should not assume `obs[0]` is informative.
- **Make computations explicit.** A registered 1-arg fn is also tried by the core explainers with empty params; if your
  fn only makes sense with params, return `undefined` when they are missing.
- **Never encode the answer.** Maps learned from data (e.g. a rule per category) are fine *only* if unseen keys yield
  no value (→ flagged / unknown), never a default.
- **Request heuristics exclude traffic.** The gate lists every step that stops being replayed (EXCLUDED); make sure none
  of them is a business call.
