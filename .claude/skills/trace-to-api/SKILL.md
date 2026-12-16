---
name: trace-to-api
description: Convert Playwright UI tests into browser-free API tests (and k6-ready scenarios) deterministically, from many instrumented runs of a test grid. Settles parameterization (grid inputs), correlation (values from earlier responses), client-generated values, branches and polling; proves the result by leave-one-row-out prediction and live API replay against the UI runs; and grows its own heuristic library through a gated agent loop. Use when someone wants to turn UI tests into API/performance tests, automate correlation/parameterization (the JMeter/LoadRunner pain), check whether an API test still matches its UI test, or update API tests after a UI/application release.
---

# trace-to-api

**Principle: deterministic first, agent second, nothing unverified.**
The engine explains every request field from evidence across many runs. Heuristics only *propose*
explanations; one evaluator *verifies* each proposal against every run. Anything that cannot be settled with confidence
is **flagged, never guessed**. When the library falls short, the agent writes a *new deterministic heuristic*;
a gate checks it against the regression corpus for conflicts and regressions, and the operator approves.

Skill root = the folder containing this file (`<skill>`). One-time setup: `cd <skill> && npm install`
(the skill is self-contained: copy the folder, run `npm install` in the copy).
Run commands as `<skill>/bin/t2a.mjs <command>` (shown below as `t2a`).

## Workflow

### 1. Instrument the UI tests (once per test suite)
```bash
t2a install-fixture <your-playwright-tests-dir>      # vendors t2a-capture.ts next to the specs
```
Follow `references/capture-fixture.md`: import `test`/`expect` from `./t2a-capture`; first line of each test
`cap.row(row, {secret:['password']})`; wrap grid inputs in `cap.fill/select/choose`; business steps in `cap.step`;
business results in `cap.outcome`. Playwright config: `trace: { mode: 'on', screenshots: false, snapshots: true, sources: false }`.
The fixture only observes (taps randomUUID/WebCrypto/storage/fetch call sites); it never changes app behaviour.

### 2. Run the grid — at least twice
```bash
T2A_APP_VERSION=<build> npx playwright test --repeat-each=2
```
More varied rows ⇒ more gets settled. Rows should vary inputs independently and cover each branch with ≥2 rows.

### 3. Settle
```bash
t2a settle <test-results-dir> --out t2a-out [--allow-origin https://api.example.com] [--grid grid.json] [--decisions decisions.json]
```
Writes `t2a-out/model.json` (executable scenario), `report.md` (every field: explanation, class, evidence), `residue.json`.
Use `--allow-origin` when the app's API lives on a different origin than the page *and* belongs to the app.
`--grid` lets the engine verify values derived from secret inputs (e.g. one-time codes from an MFA seed): the secrets
are matched to the captured hashes and kept in memory only. Pass the same flags to `predict`.

**Operator decisions** (`decisions.json`): when the engine reports several *verified* explanations or conditions
("N different conditions fit equally", "competing explanations"), the operator may choose one — it can never add an
unverified answer, and if a later run no longer supports it the item is flagged again:
```json
{ "fields":   { "<flow>|<step>|<field>": "<one explanation exactly as listed in the residue>" },
  "branches": { "<flow>|<step>": "<one condition exactly as listed>" } }
```
Prefer adding grid rows that separate the candidates; use a decision when the grid cannot (e.g. two inputs that are
always equal by design).

### 4. Prove it — offline, then live
```bash
t2a predict <test-results-dir> --out t2a-out                       # must show 0 wrong
t2a replay --model t2a-out/model.json --grid <grid.json> --runs <test-results-dir> --out t2a-out [--base-url <env url>] [--secrets s.json]
```
- `predict` holds out each grid row, settles on the rest, and predicts what the UI sent. **Any "wrong" is a bug in a
  heuristic (false confidence) — stop and fix it before using the model.** "Unpredicted" = honestly flagged.
  "Novel-path" runs took a step sequence no other row took; they are not scored — add a second row for that path.
- `replay` runs each row through Playwright `APIRequestContext` (no browser) and compares path, status codes and
  outcomes with the UI run of the same row (`--runs` = the UI results dir; `--base-url` only to target another environment;
  every request sent is recorded in `replay.json`). PASS = equivalent; INCOMPLETE = had to borrow recorded values for flagged
  fields; FAIL = diverged (read the reasons).
- Replay FAILs a step whose HTTP status matches but whose response says otherwise (`success:false`, SOAP Fault,
  an `error` object). Values your test generates itself (a fresh username) are recognised when the test types them
  and they differ in every run, including repeats of a row — keep `--repeat-each=2` so that is visible.
- Replay mutates data in the target environment: only point it at approved test environments. Against anything
  that is not localhost it waits 500 ms before each request (`--pace-ms` to change); replay few rows (`--rows`) on
  shared or public environments, and never load-test an environment you do not own.

### 5. Close the residue (the improvement loop)
Triage every residue item first — **most items are not heuristic problems**:

| Residue says | Category | Action |
|---|---|---|
| observed in only one run / need ≥2 rows each side / low-entropy competing explanations / N conditions fit equally | **evidence** | add grid rows that vary that input; rerun; resettle |
| depends on non-replayed request / external origin / fulfilled by a test mock | **decision** | ask the operator: allow the origin (`--allow-origin`), mock it, or exclude; never decide alone. If ONE origin hosts both an app service (e.g. file storage) and a vendor (e.g. card tokenizer), allow only the app's path: `--allow-origin https://host:port/storage` |
| explained only by client-side state | **decision** | operator: can the value be produced another way (setup call, config)? |
| value is only found in traffic that is not replayed | **decision** | allow that origin/step, or accept as flagged |
| trace did not record some response bodies | **evidence** | Playwright traces drop some bodies; the capture fixture ≥1.1 keeps its own copy — re-run `t2a install-fixture`, rerun the grid, resettle |
| matches only the test's own input / client-side state | **decision** | the result is computed in the browser: an API test cannot assert it |
| no heuristic explains it / body structure differs / no single feature explains / no field marks final poll / constant UI text not traced | **heuristic gap** | run the agent loop below |

**Agent loop for a heuristic gap** (details: `references/heuristic-authoring.md`):
1. `t2a explain <test-results-dir> --item "<residue id>" --out ev.json` and study the evidence.
   If you authored the app or tests in this session, give `ev.json` + the authoring guide to a **fresh subagent** instead.
2. Name the *general mechanism* (no app-specific names); write `heuristics/learned/<name>.ts` from `_TEMPLATE.ts`,
   with positive and negative fixtures.
3. `t2a corpus add <test-results-dir> --case <app>-<yyyymmdd>` (so the gate can see the motivating runs).
4. `t2a gate --candidate heuristics/learned/<name>.ts --export heuristic [--before <id>]`.
   Precedence: start LOW (`--before core.explain.generated`, i.e. after the core correlator) so the new rule only
   settles what nothing simpler explains. Move it earlier only if the operator wants it to replace existing answers.
5. Explain the gate report to the operator in plain words:
   - **GAIN** newly settled · **RESOLVED** residue gone because the step is no longer replayed
   - **EXCLUDED** steps that will stop being replayed (request heuristics) — needs `--ack-excluded` after review
   - **CONFLICT** previously settled answers that would change · **SHADOW** answers that depend on precedence
   - misprediction change (must not increase) · fixtures (must all pass)
   **Do not approve conflicts yourself.** A conflict where the 'after' is a coincidence (e.g. a lookup through a
   one-element list) means the heuristic is too loose: tighten it and re-gate instead of approving.
6. On approval: `t2a accept --candidate ... --export heuristic --rationale "..." [--approve <ids|all>] [--ack-excluded]`.
7. Re-run steps 3–4. Repeat until the residue holds only evidence/decision items the operator has accepted.

### 6. Application release changed?
Rerun the same grid on the new build into a new results dir, `t2a settle` it, and diff the two `model.json`/`report.md`
files (same logical step/field ids). Settled → settled with a different explanation = API change to review;
new residue = new mechanism. Manual decisions are re-applied the same way (`--allow-origin`, grid rows).

### Changing the engine itself (maintainers only)
Engine (`engine/`) or `heuristics/core/` changes shift settled answers for everyone. After such a change run
`t2a corpus regolden --reason "<what changed and why>"`: it lists every golden item that moved (review them) and logs
the change in `heuristics/CHANGELOG.md`. Then `t2a predict` on every corpus app must still show 0 wrong.

## Reading the report
- **Field classes**: constant · input · correlated (earlier response/request) · transformed (via a registered fn, prefix/suffix) ·
  generated (client random; replay generates fresh) · clock · cookie (cookie jar) · derived (client state — flagged).
- **Steps**: `METHOD [origin]/path/{}/template#occurrence`; condition `always`, `if <predicate>` or ⚠ flagged; polls
  `min–max× until <predicate>`. Conditions may use an earlier conditional step's HTTP status (`…:status == "201"`,
  `∅` = that step did not run); `agree(a ; b)` = equivalent conditions that must agree. Steps sent by a second
  browser context (another user) are prefixed `[u2]`. Requests whose body structure varies list one
  **body shape** per variant with the condition that selects it.
- **Expressions**: `first(A | B)` = the value comes from whichever source exists on the path the run took (e.g. the
  redirect of whichever step ran); `pickJson`/`pickOption` = record looked up by its key/label; `label(...)` /
  `dateRuleByKey(...)` = dictionaries learned from the runs — an unseen key gives *unknown*, never a guess.
- **Review items** (residue kind `review`): settled but fragile, e.g. a positional pick from a list with several
  records. Check them before relying on the model under different data.
- **Flow warnings** (`> ⚠` under a flow): e.g. no first-party API calls (the logic runs in the browser), or no UI
  outcome traceable to any response — the API test can then check statuses only.
- **Outcomes**: each `cap.outcome` traced to the response field that carries it → becomes the API assertion.
- **Not replayed**: static assets, telemetry, external origins, mocks — with reasons.

## Operator quick guide (for people new to this)
You will be asked yes/no questions with evidence. Typical ones:
- "Allow origin X as part of the app?" — yes if it is your company's API host; no if it is a vendor/analytics/payment provider.
- "Heuristic H settles N new fields and changes M previously settled ones (before → after). Accept?" — accept if the
  'after' column looks right for your app; if unsure, say no — nothing is lost, the fields stay flagged.
- "Add grid rows varying <input> so that <condition> can be learned?" — usually yes; it is the cheapest fix.

## Files
`capture/fixture.ts` (vendored into tests) · `engine/` (deterministic core) · `heuristics/registry.json` (ordered library) ·
`heuristics/core/` · `heuristics/learned/` (+ `_TEMPLATE.ts`) · `heuristics/CHANGELOG.md` · `heuristics/gate-reports/` ·
`corpus/<case>/` (sanitized runs + goldens) · `references/` (fixture API, authoring guide).
