# trace-to-api

A Claude Code skill that turns Playwright UI tests into browser-free API tests (and k6-ready scenarios) **deterministically**, from many instrumented runs of a test grid, and that grows its own library of heuristics through a gated, operator-approved agent loop.

The pain it targets is the one JMeter / LoadRunner / k6 users know as *correlation and parameterization*: working out, for every field of every request, whether it is a test input, a value from an earlier response, something the client generated, a clock, a constant, or a branch-dependent choice.

**Principle: deterministic first, agent second, nothing unverified.** Heuristics only *propose* explanations. One evaluator verifies each proposal against every run, and anything that can't be settled with confidence is flagged, never guessed. When the library falls short, an agent writes a new deterministic heuristic. A gate checks it against a regression corpus for conflicts and regressions, and the operator approves it.

> Status: research prototype. Settling and offline prediction work well. Live replay has not yet passed most rows end to end on the held-out apps. See [Results](#results-so-far) and [Known gaps](#known-gaps).

---

## Repository layout

| Path | What it is |
|---|---|
| `.claude/skills/trace-to-api/` | **The skill.** Self-contained: copy the folder and run `npm install`. |
| `  SKILL.md` | Operator/agent instructions: workflow, triage table, decisions, safety rules. |
| `  references/` | `capture-fixture.md` (instrumenting tests), `heuristic-authoring.md` (writing heuristics). |
| `  bin/t2a.mjs`, `engine/` | The deterministic engine and CLI: ingest, settle, predict, replay, explain, gate, corpus. |
| `  capture/fixture.ts` | Playwright fixture that records grid inputs, outcomes, browser taps and response bodies. |
| `  heuristics/core/`, `heuristics/learned/` | The heuristic library. `registry.json` sets precedence; `CHANGELOG.md` records every change. |
| `  corpus/` | Regression corpus (sanitized runs and goldens) used by the gate: `dev-a`, `dev-b`, `pub-toolshop`. |
| `testbed/` | **Dev set**: local apps the skill was built against (`dev-a`, `dev-b`) and the public Toolshop suite. |
| `holdout/` | **Held-out evaluation**: apps the builder never reads (`ho-a`, `ho-b`, `pub-saucedemo`, `pub-aos`), with `_sealed/` answer keys. |
| `  holdout/operators*/` | Workspaces of clean-subagent "operators" who applied a frozen copy of the skill from the docs alone. |
| `  holdout/eval/` | Independent evaluator scorecards against the sealed keys. |
| `requirements/` | The original requirements, feasibility study and proposal. |
| `session-transcript.html` | User-visible transcript of the Claude Code session that built all this. |

---

## Quick start

```bash
cd .claude/skills/trace-to-api && npm install
T2A=$PWD/bin/t2a.mjs

# 1. instrument your Playwright tests (once)
$T2A install-fixture path/to/tests          # then: import { test, expect } from './t2a-capture'

# 2. run the whole grid at least twice (repeats reveal per-run values)
npx playwright test --repeat-each=2

# 3. settle → model.json, report.md, residue.json
$T2A settle test-results --grid grid.json --out t2a-out

# 4. offline proof: leave-one-row-out prediction (must report 0 wrong)
$T2A predict test-results --grid grid.json --out t2a-out

# 5. live proof against an approved test environment (paced: 500 ms per request on non-local hosts)
$T2A replay --model t2a-out/model.json --grid grid.json --runs test-results --out t2a-out --rows <row-id>
```

When residue remains, `t2a explain --item <id>` dumps the evidence for it. The agent then writes a heuristic under `heuristics/learned/`, and `t2a gate` / `t2a accept` check it against the corpus. Operator choices among equally good explanations go in a `decisions.json` (`--decisions`). The full workflow and triage table are in [`SKILL.md`](.claude/skills/trace-to-api/SKILL.md).

### Core ideas

- **Settlement across runs.** A field is settled only when one expression, such as `input.zip`, `resp:POST /quote#0:body$.id`, `"Bearer " + …`, `gen:uuid` or `clock:isoDate+365d`, reproduces its value in *every* run.
- **Leave-one-row-out prediction.** Each grid row is withheld in turn, re-settled from the others, and predicted. A "wrong" prediction means false confidence; values that are unpredicted stay flagged and are not counted wrong.
- **Live replay** re-sends the modelled requests through Playwright's `APIRequestContext` and compares statuses, response verdict fields and UI outcomes with the UI runs.
- **The gate.** Each candidate heuristic is classified on the corpus into gains, resolved items, exclusions, conflicts and shadows. Mispredictions must not increase, and goldens carry an engine and library fingerprint.

---

## How it was evaluated

The skill was built against the **dev set** only. Held-out apps were authored by clean subagents and kept blind to the builder: the builder never reads their source or answer keys. Each held-out app was then run by a fresh **operator** subagent working from the docs alone, and scored by a separate **evaluator** subagent against the sealed key. Evaluators report only general weaknesses back, so app-specific answers never leak into the library.

Labels: **CORRECT**, **CORRECT-FLAGGED** (not settled, flagged pointing the right way), **WRONG-CONFIDENT** (settled wrongly, or right by coincidence), **MISSED**, **WRONG-FLAG** (flagged for a misleading reason).

## Results so far

| App | Skill | Items | Correct | Correct-flagged | Wrong-confident | Missed | Wrong-flag |
|---|---|---|---|---|---|---|---|
| ho-a | v1 | 59 | 39 | 12 | 5 | 1 | 2 |
| ho-b | v1 | 75 | 39 | 16 | 11 | 3 | 6 |
| ho-b | v2 | 75 | 47 | 13 | 9 | 3 | 3 |
| pub-saucedemo | v1 | 27 | 7 | 4 | 4 | 7 | 5 |
| pub-aos (advantageonlineshopping.com) | v2 + fixes | 67 | 36 | 18 | 1 | 1 | 11 |

- **Offline prediction**: 0 wrong on the dev set, on ho-b and on the AOS account flow. On the AOS purchase flow it could not be scored, because each product colour became its own step.
- **Live replay**:
  - dev-a: 16 INCOMPLETE / 8 FAIL
  - dev-b: 16 INCOMPLETE / 12 FAIL
  - ho-b r2: 2 PASS / 36 FAIL
  - AOS: 0 / 3 PASS

  In every case the evaluators attribute the failures to the tool, not the environment.
- **Speed** after the performance pass (indexed lookups, inverted value indexes, cached alignment, fingerprinted goldens):
  - settle: 0.5–2.6 s per app
  - predict: 3–12 s per app
  - gate on the 3-app corpus: about 30 s

Per-item scorecards are in [`holdout/eval/`](holdout/eval/).

## Known gaps

From the latest operator and evaluator rounds, in priority order:

1. **Secrets in outputs.** `settle` and `replay` outputs can still contain plaintext grid secrets; `explain` is fixed. Some held-out operator folders contain such files, e.g. `holdout/operators/pub-aos/out/explain/` from before the fix. Redact or delete them before sharing.
2. **`replay --rows`** runs the row through every flow, not just its own.
3. **Replay continues** after a step's response reports failure (e.g. a registration rejected inside a 200). It should stop the row.
4. **Composite and generated values.** It can't express several generated values in one body, joined inputs, a constant plus an input, lookups into reference lists, or branch → constant mappings.
5. **Data-carrying path segments** (e.g. a colour code in a URL) split one logical step into many.
6. **Same-day captures.** Dates can settle as constants when every run happened on one day.
7. **Flag reasons and outcome tracing.** Some flag reasons point the wrong way, and outcomes that appear verbatim in responses can go untraced.
8. **Coincidental settlements** that the grid never contradicts still pass prediction: positional picks, inferred decimal places, fallbacks justified only by empty inputs, branches on assertion-only columns.

## Safety notes

- Replay **mutates data** in the target environment. Point it only at approved test environments, and use few rows (`--rows`) on shared or public sites.
- Third-party origins (payment vendors, analytics) are never replayed by default (`--allow-origin` opts in, optionally per path).
- Secret grid inputs are stored hashed. Plaintext is unsealed in memory only, via `--grid`. The corpus scrubs secrets and card numbers.
- The public practice sites used here (Toolshop, saucedemo.com, advantageonlineshopping.com) are dedicated UI-testing targets. Runs against them were paced and kept small.
- **Secrets in this repository are all throwaway test values**:
  - **Local apps** (`dev-a`, `dev-b`, `ho-a`, `ho-b`): passwords, card security codes and one-time-code seeds invented when the apps were written. These apps only ever ran on localhost.
  - **Toolshop and saucedemo.com:** the demo logins those sites publish for anyone to use.
  - **advantageonlineshopping.com:** throwaway accounts the tests registered on the demo site.
  - **Card numbers:** standard test numbers, not real cards.

  No real account, API key or personal credential was ever used. Where plaintext values appear in operator outputs (see Known gaps #1), they are harmless here. The masking fixes still matter for teams running the skill against their own environments.
