# Playwright Trace-to-API Test Automation Framework — Document Catalog & Coding-Agent Reading Guide

**Document ID:** DOC-CATALOG-001  
**Version:** 1.1 (2026-10-31: First Three Steps replaced by v0.2; Trace CLI Text Extraction Feasibility v0.2 added)  
**Status:** Reference/navigation document; does not introduce or approve new requirements  
**Audience:** GitHub Copilot, other coding agents/LLMs, developers, reviewers, and testers  
**Applies to:** Prototype-first implementation, followed by Phase 2 (differential data analysis) and Phase 3 (release-aware maintenance)

> **Start here if you are a coding agent.** This file tells you which source documents to read for a task, their authority, and the current approved implementation order. **Do not use this catalog as a replacement for the referenced specifications.** All paths below are relative to the directory containing this catalog. Keep the `trace_to_api_data_contracts_v0_1/` subdirectory intact.

## 1. Quick-start instructions for a coding agent

1. Read **this catalog** to identify the relevant documents for the requested work.
2. Read **`playwright_trace_to_api_main_requirements.md`** for the complete accepted product baseline (D-01 through D-80) and **`playwright_trace_to_api_adr.md`** for decision rationale and trade-offs.
3. If building the **first prototype**, read **`First_Three_Steps_v0_2.md`**, **`FEASIBILITY_v0_2.md`** and **`playwright_trace_to_api_playwright_api_validation_requirements.md`** before writing any execution code. Read **`playwright_trace_to_api_authentication_requirements.md`** before implementing login, tokens, cookies, or refresh.
4. Before defining or changing metadata/scenario/correlation fields, read **`trace_to_api_data_contracts_v0_1/README.md`**, the applicable JSON Schema(s), example files, and **`trace_to_api_data_contracts_v0_1/OPEN_ITEMS.md`**.
5. Read **`playwright_trace_to_api_tbd_decisions.md`** only to identify unresolved operational decisions. Its recommendations are **not approved**; do not implement them as mandatory requirements.
6. Implement small, independently testable increments. Validate contracts and the representative end-to-end workflow before proceeding to the next increment. Document any newly discovered gap, propose the smallest fix, and request approval if it changes an accepted decision.

**Minimal reading order for Prototype 1:**

```text
This catalog
  -> First Three Steps (v0.2)
  -> Trace CLI Text Extraction Feasibility (v0.2)
  -> Playwright API Validation Requirements
  -> Main Requirements (relevant sections)
  -> Authentication Requirements (if working on auth)
  -> Data Contracts README + relevant schema/examples + OPEN_ITEMS
  -> ADR (for decision rationale/constraints)
```

## 2. Catalog of every existing Markdown document

The table lists the **11 current project Markdown documents**; this catalog is the 12th. Superseded and duplicate copies are listed in Section 2.1 and must not be used as sources.

| File (relative path) | Status / authority | Read when... | What it provides |
|---|---|---|---|
| [`playwright_trace_to_api_main_requirements.md`](initialspecs/playwright_trace_to_api/playwright_trace_to_api_main_requirements.md) | **Accepted baseline**, D-01–D-80 | Implementing or reviewing any framework feature | Overall scope, three phases, cross-cutting requirements, REQ-001–REQ-080, acceptance evidence, architecture constraints |
| [`playwright_trace_to_api_adr.md`](initialspecs/playwright_trace_to_api/playwright_trace_to_api_adr.md) | **Accepted decision register** for D-01–D-80; explanatory rationale | Choosing or changing architecture and confirming why a decision exists | ADR-001–ADR-080, alternatives, rationale, consequences, plus TypeScript core-language decision |
| [`playwright_trace_to_api_authentication_requirements.md`](initialspecs/playwright_trace_to_api/playwright_trace_to_api_authentication_requirements.md) | **Specialized requirements**; some detailed design proposals remain open | Implementing login, identity/session handling, token refresh, per-VU isolation, credential security | Shared Authentication Manager behavior, long-running sessions, functional requirements, verification scenarios, pending auth-specific choices |
| [`playwright_trace_to_api_playwright_api_validation_requirements.md`](initialspecs/playwright_trace_to_api/playwright_trace_to_api_playwright_api_validation_requirements.md) | **Accepted implementation-order supplement**, with proposed interfaces/open items | Building or testing the **first browser-independent API executor** | Playwright `APIRequestContext` functional execution, CSV/correlation/auth replay, validation, results and acceptance tests; this step precedes k6 generation |
| [`First_Three_Steps_v0_2.md`](steps_to_do/First_Three_Steps_v0_2.md) | **Current prototype implementation plan** (revised v0.2) | Starting work, prioritizing tickets, deciding next executable increment | Step 1 trace extraction feasibility and reference UI test; Step 2 converter/artifacts; Step 3 Playwright API executor; entry/exit criteria and deferred work |
| [`FEASIBILITY_v0_2.md`](FEASIBILITY_v0_2.md) | **Feasibility assessment** (v0.2); CLI text compatibility/completeness **not yet verified** | Choosing between Playwright trace CLI text + resources vs. direct ZIP parsing as converter input | Proposed output layout, feasibility matrix, TypeScript converter pipeline, real-trace acceptance gate; CLI text as primary input is **not decided** |
| [`playwright_trace_to_api_feature_proposal.md`](proposal/playwright_trace_to_api_feature_proposal.md) | **Informational stakeholder proposal**, not a technical specification | Explaining project value, user workflow and phased features | User-facing capabilities, benefits, expected inputs/outputs, illustrative cases, incremental delivery |
| [`playwright_trace_to_api_tbd_decisions.md`](initialspecs/playwright_trace_to_api/playwright_trace_to_api_tbd_decisions.md) | **Unapproved backlog**, D-81–D-126 | Working on detailed execution, distributed load, metrics/statistics or operations topics | Outstanding design questions, recommendations and proposed defaults **for future review only** |
| [`playwright_trace_to_api_design_checkpoint.md`](initialspecs/playwright_trace_to_api/playwright_trace_to_api_design_checkpoint.md) | **Historical checkpoint (D-01–D-70)**; superseded as current index | Investigating older decisions or conversation continuity | Early decision summary; **not** a current full register; its D-71 pending note is stale |
| [`trace_to_api_data_contracts_v0_1/README.md`](initialspecs/playwright_trace_to_api/trace_to_api_data_contracts_v0_1/README.md) | **Draft v0.1 working contract**, not finalized ADR | Implementing parsers, artifact writers, validators or example scenarios | Schema index, sample workflow, intended behavior, guardrails and validation approach |
| [`trace_to_api_data_contracts_v0_1/OPEN_ITEMS.md`](initialspecs/playwright_trace_to_api/trace_to_api_data_contracts_v0_1/OPEN_ITEMS.md) | **Open engineering questions**, not approved defaults | Changing schemas or finding gaps during implementation | DC-01 onward: request/response schemas, CSV semantics, extraction, provenance, migrations and future extensions |

**This file:** `playwright_trace_to_api_document_catalog.md` — navigation and task routing only. It must be updated whenever a new project document is added or its status changes.

### 2.1 Superseded and duplicate copies (do not use as sources)

| File (relative path) | Status | Use instead |
|---|---|---|
| [`steps_to_do/playwright_trace_to_api_first_three_steps.md`](steps_to_do/playwright_trace_to_api_first_three_steps.md) | **Superseded** prototype plan (pre-v0.2; Step 1 was reference UI test only, without the trace extraction feasibility gate) | [`First_Three_Steps_v0_2.md`](steps_to_do/First_Three_Steps_v0_2.md) |
| [`initialspecs/playwright_trace_to_api_playwright_api_validation_requirements.md`](initialspecs/playwright_trace_to_api_playwright_api_validation_requirements.md) | Identical duplicate copy | [`initialspecs/playwright_trace_to_api/playwright_trace_to_api_playwright_api_validation_requirements.md`](initialspecs/playwright_trace_to_api/playwright_trace_to_api_playwright_api_validation_requirements.md) |
| [`code_01/Trace_Text_Feasibility_v0_2_Download/FEASIBILITY.md`](code_01/Trace_Text_Feasibility_v0_2_Download/FEASIBILITY.md) | Identical copy bundled with the feasibility demo package | [`FEASIBILITY_v0_2.md`](FEASIBILITY_v0_2.md) |

## 3. Non-Markdown contracts and supporting sample files

These **are not Markdown documents**, but a coding agent must consult them when working on file formats:

| File | Purpose | Status |
|---|---|---|
| [`trace_to_api_data_contracts_v0_1/schemas/metadata.schema.json`](initialspecs/playwright_trace_to_api/trace_to_api_data_contracts_v0_1/schemas/metadata.schema.json) | Validate optional Playwright transaction/execution metadata sidecar | Draft v0.1 |
| [`trace_to_api_data_contracts_v0_1/schemas/scenario.schema.json`](initialspecs/playwright_trace_to_api/trace_to_api_data_contracts_v0_1/schemas/scenario.schema.json) | Validate parsed `scenario.yaml` | Draft v0.1 |
| [`trace_to_api_data_contracts_v0_1/schemas/correlations.schema.json`](initialspecs/playwright_trace_to_api/trace_to_api_data_contracts_v0_1/schemas/correlations.schema.json) | Validate extracted/candidate correlation rules | Draft v0.1; external file placement unconfirmed |
| `trace_to_api_data_contracts_v0_1/examples/create-customer/` | Example metadata, YAML, request/response templates, CSV, and correlation file | Illustrative fixture, not a captured production trace |
| [`code_01/Trace_Text_Feasibility_v0_2_Download/parser-demo.mjs`](code_01/Trace_Text_Feasibility_v0_2_Download/parser-demo.mjs) | Feasibility parser demo (`node parser-demo.mjs`) for trace CLI text + resource files | Narrow demo; **not production-ready** |
| `code_01/Trace_Text_Feasibility_v0_2_Download/` (`requests.txt`, `request-1.txt`, `request-2.txt`, `sample/resources/*`, `parsed-output.json`) | Sample CLI text, body resources and parsed output used by the demo | **Constructed fixtures**, not genuine Playwright CLI stdout; see Feasibility v0.2 §3 |

**Known contract gaps:** There is **no finalized request-template JSON Schema or captured-response JSON Schema** yet; see **DC-02** and **DC-03** in `OPEN_ITEMS.md`. Schema validation alone does not check cross-file references, variable names, request order, CSV headers, or security; implement separate semantic validation.

## 4. Task-to-document routing matrix

| Coding task / question | Read first | Also consult |
|---|---|---|
| Understand product objective and business features | Feature Proposal | Main Requirements |
| Begin Prototype 1; select first task | First Three Steps v0.2 | Feasibility v0.2, Playwright API Validation Requirements, Data Contracts README |
| Write Playwright trace ZIP parser and metadata handling | Main Requirements (D-01–D-04, D-16, D-55), Data Contracts README and metadata schema, Feasibility v0.2 | ADR, OPEN_ITEMS (DC-04, DC-05, DC-11) |
| Evaluate trace CLI text extraction vs. direct ZIP parsing | Feasibility v0.2, First Three Steps v0.2 (Step 1) | Feasibility demo package in `code_01/`, Main Requirements D-01–D-04 |
| Create annotated transaction metadata capture | Data Contracts metadata schema, Main Requirements | ADR D-01–D-03, OPEN_ITEMS |
| Generate `scenario.yaml` and external HTTP request/response files | Data Contracts README + scenario schema + sample files | First Three Steps v0.2 (Step 2), Feasibility v0.2 §2 (output layout), OPEN_ITEMS DC-02–DC-04, Main Requirements |
| Implement CSV row selection and request parameter substitution | First Three Steps v0.2, Data Contracts example CSV, Main Requirements | OPEN_ITEMS DC-06–DC-07, ADR D-11–D-13 and D-62 |
| Automatically discover response-to-request correlations | Main Requirements, Data Contracts correlations schema + sample rules | First Three Steps v0.2, OPEN_ITEMS DC-08–DC-10, ADR D-14–D-15 / D-35 / D-63 |
| Decide where `correlations.json` lives | OPEN_ITEMS DC-01, Data Contracts README | Prototype P-07 remains **unconfirmed**; obtain decision before treating layout as permanent |
| Implement shared login, auth state, cookies, token refresh | Authentication Requirements | Playwright API Validation Requirements, Main Requirements D-20 / D-37 / D-46 / D-67 |
| Execute generated API scenarios with Playwright (without browser) | Playwright API Validation Requirements | First Three Steps v0.2 (Step 3), Data Contracts schema/examples, Authentication Requirements |
| Build reusable API operation functions and business workflows | Main Requirements D-31–D-39, ADR | Data Contracts OPEN_ITEMS DC-17 |
| Add k6 generator, bundling and load execution | Main Requirements D-05 / D-23–D-24 / D-36 / D-76–D-80 | ADR, Playwright API Validation Requirements (functional validation precedes k6), TBD for unapproved details |
| Implement multi-trace input discovery or lineage | Main Requirements Phase 2; ADR D-14–D-15 / D-55–D-57 / D-63–D-66 | Correlations schema, Data Contracts OPEN_ITEMS |
| Implement release comparison and minimal patching | Main Requirements Phase 3; ADR D-28–D-33 / D-63–D-66 | Data Contracts OPEN_ITEMS DC-11 / DC-18 |
| Add AI-assisted analysis using GitHub Copilot | Main Requirements D-50–D-52; ADR | Sensitive-data controls in Authentication Requirements and Main Requirements |
| Work on load-generator monitoring, statistics or detailed operations | TBD Decisions | Main Requirements D-23–D-27 / D-77–D-80; **do not promote TBD recommendations without approval** |
| Review progress and trace decisions to requirements | Main Requirements REQ register, ADR | First Three Steps v0.2 and applicable specialized requirements |

## 5. Accepted decisions, later amendments and precedence

### Confirmed versus open

- **Approved framework decisions:** **D-01 through D-80**, documented in Main Requirements and ADR.
- **Deferred, not approved:** **D-81 through D-126**, in TBD Decisions. Suggested answers are not acceptance.
- **Approved prototype decisions:** **P-01 through P-06**, recorded in the later prototype conversation and reflected across First Three Steps v0.2, Playwright API Validation Requirements, and Data Contracts README. A standalone consolidated prototype ADR/register has **not** yet been created.
- **Still open:** **P-07** — final location of correlation rules. External `correlations.json` and its schema are **provisional working assumptions**.
- **Still open:** Trace ingestion adapter — Playwright trace **CLI text + resource files** vs. **direct ZIP parsing**. Decided by the Step 1 go/no-go gate in First Three Steps v0.2 / Feasibility v0.2; CLI text compatibility and completeness are **not yet verified** against a real trace.
- **Contract-related questions:** **DC-01 onward** in Data Contracts OPEN_ITEMS remain open unless separately accepted.
- **TypeScript:** Confirmed primary framework language (also recorded as ADR-CORE-001).

### Current implementation order (important)

1. **Trace extraction feasibility and reference UI test:** real Playwright Test `trace.zip` (plus optional transaction metadata sidecar and CSV data); collect genuine trace CLI output and resources, verify completeness against the ZIP, and record a go/no-go choice of CLI-text or direct-ZIP ingestion adapter.
2. **TypeScript conversion:** using the adapter selected in step 1, external request/response JSON (large bodies optionally in external payload files), scenario YAML, explicit CSV input mappings, and **automatic** straightforward response-to-request correlation discovery from **one trace**, optionally strengthened with a second trace.
3. **Playwright API functional execution:** run the same scenario using `APIRequestContext`, shared authentication/login/refresh, variable extraction and business validations, **without opening a browser**.
4. **k6 generation and load execution:** only after the Playwright API executor proves the converted scenario works. k6 remains the **first load-testing target**; Locust comes later.
5. Advanced automatic input discovery, broad multi-trace inference, release patching, AI and distributed operations follow in later increments.

**Resolve apparent conflicts this way:** Accepted requirements remain the behavioral baseline. Explicit, later accepted prototype requirements **refine the delivery order and first increment** rather than eliminating future phases. In particular:

- **CSV parameterization is included from Prototype 1**, but initial CSV column-to-template mappings are **explicit** (P-01). Automatic *input* parameter discovery remains later work.
- **Automatic response-to-request correlation discovery is included from Prototype 1** (P-05/P-06); start with straightforward, evidence-backed cases. These are **different** from automatic CSV input discovery.
- **Playwright API execution precedes k6 code generation** as a functional validation step; the original k6-first choice applies to the load-testing target.
- **YAML scenario references external request/response files in the prototype** for simplicity; the broader approved design still allows hybrid inline/external payload representations later (D-61).

### Authority and change-control rules

1. **Accepted, explicit decisions and requirements** (including subsequently approved supplements and prototype choices) govern behavior. Preserve them unless the user approves a change.
2. **Main Requirements and ADR** define broad scope and decision rationale. ADR interpretations and example algorithms are not independent approvals.
3. **Specialized documents** refine a domain (authentication, Playwright API validation). Their **confirmed** requirements apply; anything marked *proposed/open* is not approved.
4. **Draft schemas/examples** are the working format contracts for Prototype 1, subject to versioned changes with corresponding updates to examples and validators; do not silently convert provisional fields/layouts into permanent policy.
5. **Implementation plans, feasibility assessments and proposal** inform sequencing and communication, not changes to accepted behavior.
6. **TBD and OPEN_ITEMS** enumerate unresolved choices. Never treat a recommendation/default in them as approved merely because it is documented.
7. If documents conflict, **surface the exact conflict**, cite both filenames and decision IDs, and request approval if resolving it changes agreed behavior. Do not invent a new decision or silently overwrite a confirmed one.

## 6. Agent execution and document-maintenance checklist

For each coding task, the agent should:

- [ ] Identify the relevant requirement IDs and current implementation increment before starting.
- [ ] Read the minimum task-specific documents from Section 4, including draft schemas/examples when artifacts are involved.
- [ ] Prefer one small vertical slice with a reproducible test over implementing all phases at once.
- [ ] Keep generated test artifacts separate from original trace evidence and manually maintained extension code.
- [ ] Ensure safe defaults: no raw captured secrets in generated files, no unapproved external API replay, no persistence or AI by default, no cross-user mutable session state.
- [ ] Validate schema **and** cross-file semantic correctness; add fixtures/tests for missing variables, failed extraction and auth expiration as applicable.
- [ ] Record unapproved assumptions explicitly as proposals or new OPEN_ITEMS, rather than silently choosing behavior.
- [ ] If changing a data contract, update JSON Schema, matching sample files, semantic validators/tests and OPEN_ITEMS in the **same change**.
- [ ] If changing an accepted requirement, propose the change for user approval and then update the Main Requirements, relevant ADR/supplement and acceptance tests together.
- [ ] Summarize completed work, passing/failing checks and outstanding decisions with precise file references.

## 7. Example instruction to give GitHub Copilot or another coding agent

> Read `playwright_trace_to_api_document_catalog.md` first. We are implementing **Prototype 1, increment 1/2/3** (specify which). Follow the task-to-document routing matrix and use the accepted Main Requirements and ADR as constraints. Use the draft Data Contracts schemas/examples only where relevant. Implement the smallest independently testable slice, write automated tests, preserve the original trace, protect secrets, and avoid unapproved changes. List any unresolved OPEN_ITEMS before making assumptions that would change behavior.

## 8. Maintenance of this catalog

- Keep paths relative and filenames exact. Add every new project Markdown document to Section 2.
- Update Section 4 whenever a new requirements or design document becomes the best source for a coding task.
- When a prototype decision or deferred decision is formally accepted, update its status and add it to an appropriate requirements/ADR record; do **not** edit history without traceability.
- Preserve the current version of draft schemas and sample files when promoting a new version. Document compatibility/migration effects.
- This catalog is **navigation**, not a fourth requirements source.
