# Playwright Trace-to-API Framework — Playwright API Execution and Functional Validation Requirements

| Document control | Value |
|---|---|
| Document ID | PW-API-REQ-001 |
| Version | 0.1 — standalone implementation requirements |
| Date | 2026-10-31 |
| Status | **Accepted direction**: implement Playwright API execution and functional validation **before** the k6 generator. Detailed interfaces and examples are proposed pending implementation review. |
| Related documents | `playwright_trace_to_api_main_requirements.md`; `playwright_trace_to_api_adr.md`; `playwright_trace_to_api_authentication_requirements.md`; `trace_to_api_data_contracts_v0_1/` |
| Scope | First functional execution and verification of browser-independent generated API scenarios |

> **Key requirement:** The framework must be able to **execute and validate its generated API scenarios using Playwright's API testing capabilities without launching a browser**, **before** generating k6 execution artifacts. Playwright API testing is the **first functional-validation executor**; **Grafana k6 remains the first load-testing executor**. Both must consume the same tool-independent scenario definitions and reusable API-operation contracts.

## 1. Objective and expected user workflow

The goal is to discover conversion and data-correlation problems early, using a familiar TypeScript + Playwright Test environment, instead of diagnosing them first inside a k6 load test.

1. Run an existing Playwright **UI** test and retain its immutable `trace.zip` (plus optional execution/transaction metadata).
2. Convert the trace into a **scenario YAML**, external parameterizable request templates, recorded response references, and correlation rules.
3. Provide or select a **CSV test-data row** and an approved target environment.
4. Execute the resulting scenario using **Playwright API testing**; a browser is **not** required for this replay.
5. Inspect request execution, validations, extraction/substitution, shared authentication, and transaction outcomes; correct the scenario/rules as needed.
6. Once the Playwright API replay is validated, generate the corresponding **k6** implementation, run a one-VU smoke test, then introduce load.

**Scope boundary:** The executor verifies the intended **API/business outcome**, not visual rendering or equivalence of all browser UI behavior. Reference responses are recorded evidence, **not** blanket exact-match expectations.

## 2. Required implementation sequence

| Increment | Deliverable | Completion evidence |
|---|---|---|
| 1 — Trace conversion | Generate draft YAML, external HTTP request/response references, explicit CSV mappings, and initial automatically discovered correlations | Generated artifacts pass schema and semantic validation |
| 2 — Playwright API replay (**this document**) | Reusable Playwright API executor with per-execution context, authentication, substitutions, correlation, and basic assertions | One converted scenario runs without a browser and produces a trustworthy result |
| 3 — Reuse and regression verification | Use shared operations in two scenarios and replay changed scenarios after updates | No duplicated business-operation implementation; independently executable scenarios |
| 4 — k6 generation | Generate k6-compatible modular/bundled code from the **same model** | Single-VU k6 smoke test matches Playwright's expected business outcomes |
| 5 — Load execution | Add workload configuration, VU scaling, distributed execution and performance reporting | Tracked separately under main requirements and deferred execution decisions |

Increment 2 must **not** be blocked by implementing Kubernetes, load generators, statistical baselines, or the complete set of future protocol/analysis features.

## 3. Functional requirements

| ID | Requirement | Prototype priority |
|---|---|---|
| PWAPI-001 | Provide a standalone **Playwright API execution mode** for generated API scenarios, without a browser or UI interaction | Must |
| PWAPI-002 | Load and validate scenario YAML using the versioned scenario schema | Must |
| PWAPI-003 | Resolve external request templates, captured response references, and correlation-rule references using safe, controlled paths | Must |
| PWAPI-004 | Read CSV data, select a specific `dataId` or automatically select a row, and keep the selected row consistent through a scenario iteration | Must |
| PWAPI-005 | Replace explicit CSV placeholders in URLs, paths, query parameters, headers and request bodies, preserving expected types and encoding | Must |
| PWAPI-006 | Execute HTTP requests in declared sequence and measure request and named business-transaction durations | Must |
| PWAPI-007 | Apply automatically discovered **approved** correlation rules to extract response values and substitute them in later requests | Must |
| PWAPI-008 | Report proposed or ambiguous correlation rules separately and avoid silently applying unapproved rules | Must |
| PWAPI-009 | Use the **shared authentication component** for login, cookies/tokens and refresh; do not embed credentials in the scenario | Must |
| PWAPI-010 | Keep each execution's mutable state isolated, with transaction, iteration and session scopes as applicable | Must |
| PWAPI-011 | Support basic HTTP status checks and configured response-field/business assertions, without treating captured values as automatic assertions | Must |
| PWAPI-012 | Distinguish HTTP status, test/assertion verdict, and transaction/business outcome; allow explicitly expected negative responses | Must |
| PWAPI-013 | Report request-level details, transaction outcomes, errors, missing variables and correlation evidence, with sensitive data redacted | Must |
| PWAPI-014 | Provide an easy local invocation through Playwright Test and/or a CLI entry point invoking the same reusable TypeScript services | Must |
| PWAPI-015 | Return a machine-readable summary and meaningful success/failure exit status for CI and GitHub Copilot workflows | Must |
| PWAPI-016 | Block unapproved third-party or external destinations by default; permit explicitly authorized endpoints | Must |
| PWAPI-017 | Share the **tool-independent scenario and operation definitions** with the later k6 generator; do not fork a separate Playwright-only scenario format | Must |
| PWAPI-018 | Keep generated scenario artifacts separate from manually maintained TypeScript extensions and protect manual edits during regeneration | Must |
| PWAPI-019 | Support response-body/header extraction and simple dynamic correlation in the first prototype, including a generated ID used by a later request | Must |
| PWAPI-020 | Preserve a link from every executed operation to the source trace/test/step where available | Must |
| PWAPI-021 | Support reusable shared API operations and composed workflows callable from more than one scenario | Next increment |
| PWAPI-022 | Support advanced loops, conditional branching, nested transactions, and parallel independent requests as the scenario model is enriched | Later |
| PWAPI-023 | Support deeper business-state verification, UI/API equivalence reporting and release-change replay validation | Later |
| PWAPI-024 | Allow the same scenario to execute under k6 without relying on Node/Playwright-specific implementation objects | Required before k6 adapter |

## 4. Input and output contracts

### Inputs

| Artifact | Role |
|---|---|
| `scenario.yaml` | Business scenario, transactions, ordered steps and references (canonical source) |
| `requests/*.json` | Editable, parameterized HTTP request templates |
| `responses/*.json` | Sanitized **captured reference responses**, not live execution output |
| `data/*.csv` | Explicit test inputs with `dataId` selection |
| `correlations.json` | Suggested external representation of extracted variable rules; exact placement remains subject to **P-07 approval** |
| Environment/auth configuration | Target services, credentials/secret references, login/refresh provider and allowed hosts |
| `trace.zip` / metadata / provenance | Immutable source evidence and optional test/transaction links, **not required at runtime** if scenario artifacts are complete |

The existing draft JSON schemas in `trace_to_api_data_contracts_v0_1/schemas` are the **working initial contracts**, not permanently frozen versions. The Playwright executor must validate the selected versions. Updates must include corresponding examples and documented migration notes.

### Outputs

- **Functional validation result:** run/scenario ID, overall PASS/FAIL/INCOMPLETE, assertion counts, and elapsed time.
- **Per-operation result:** logical API ID, request method/path (sanitized), HTTP status, duration, assertion verdict and failure reason.
- **Transaction result:** logical transaction ID/name, elapsed time, status and associated child operations.
- **Correlation diagnostic:** variable name, source operation, extraction rule, result presence/type (not secret value), confidence/approval state, and consumer operation.
- **CI artifact:** machine-readable JSON summary plus human-readable console or report output.

**Security:** Never persist plaintext passwords, active tokens, unredacted sensitive response content, or secret-bearing headers in generated artifacts or reports.

## 5. Execution behavior and ownership

### Separation of responsibilities

| Responsibility | Shared/tool-independent | Playwright-specific |
|---|---:|---:|
| Scenario YAML, request templates and CSV data | Yes | No |
| Dependency/correlation rule definitions | Yes | No |
| Authentication requirements and session lifecycle contracts | Yes | Provider's transport/session integration |
| Substitution and validation semantics | Yes | Adapt as needed to runtime |
| HTTP execution | Contract only | `APIRequestContext` implementation |
| Execution orchestration and reporting semantics | Shared specification | Playwright Test/CLI implementation |
| k6 HTTP execution and VU scheduler | Contract only | Implemented later using k6 APIs, **not** Playwright APIs |

Use Playwright Test's API-testing capabilities (`APIRequestContext`) to issue requests. A separate API request context can provide an isolated cookie/session jar. The authentication manager controls acquiring and refreshing credentials; **Playwright does not automatically implement the application's token-refresh protocol**.

**Critical runtime constraint:** Playwright Test runs in a Node.js/TypeScript environment and exposes asynchronous APIs; k6 has a different execution model. Share **data models, generation rules and behavior contracts** where practical. Do **not** assume the same Playwright `APIRequestContext` implementation or asynchronous executor can run unmodified under k6.

### Basic failure policies

- Invalid schema, missing files, missing CSV data, unresolved **required** correlation variables or unauthorized destinations: **fail with actionable diagnostic**.
- Unexpected response or business assertion failure: **mark the relevant operation/transaction failed**, preserving evidence.
- Authentication failure/expired token: invoke the configured reusable authentication recovery policy; report refresh/reauthentication separately from business timings.
- The executor must not invent data missing from captured traces or pretend that successful HTTP status alone proves functional equivalence.

## 6. Prototype acceptance tests

| ID | Test case | Required result |
|---|---|---|
| PA-01 | Execute a two-request YAML scenario through Playwright API testing | Requests run in order **without a browser** |
| PA-02 | Select CSV `dataId=TC001` | Correct row values appear in request; second selected row produces distinct inputs |
| PA-03 | First API returns `customerId`, second API uses it | Extracted runtime ID is used, not the ID captured in original trace |
| PA-04 | Discovered correlation is unapproved or missing | No silent application; an actionable review/failure result |
| PA-05 | Login then use authenticated API | Login/session information managed by shared authentication component, not by scenario-embedded captured tokens |
| PA-06 | Token expires during repeated API execution | Configured refresh/relogin obtains a usable token and execution continues (or emits an explicit authentication failure) |
| PA-07 | Two independent simulated executions/users | Correlation values, authentication tokens and cookies do not leak across contexts |
| PA-08 | API returns a configured expected error (e.g. 400) | Negative functional test can PASS while actual HTTP 400 remains visible |
| PA-09 | Required variable/CSV field or external request file is missing | Clear FAIL; operation not sent with an invented or unresolved value |
| PA-10 | Request attempts an unapproved external host | Request blocked and documented |
| PA-11 | Generated report includes a sensitive token | Sensitive value is redacted in all output artifacts |
| PA-12 | Run scenario in CI | Noninteractive execution produces JSON results and a correct process exit status |
| PA-13 | Same scenario is subsequently generated for k6 | No change required to scenario business definitions; k6 one-VU smoke validates agreed behavior (later increment) |

**Minimum prototype demonstration:** take a real Playwright UI trace of a customer-related workflow, generate the scenario artifacts, select a CSV row, authenticate, execute with Playwright API testing, automatically extract an ID from one response, use it in a subsequent request, and verify the intended result. Then repeat with another CSV row. Do not claim full UI/API equivalence from status checks alone.

## 7. Deliberately deferred capabilities

The first Playwright API executor does **not** need to implement: k6 workload scheduling, distributed Kubernetes execution, load-generator health, performance baseline significance testing, full multi-release patch approval, every supported protocol, all authentication providers, or complete graphical review tools.

These remain in the **main requirements**, specialized authentication requirements, and **D-81–D-126 deferred decisions**. This document changes **implementation order**, not the agreed long-term scope.

## 8. Open implementation items for Copilot / review

The following are **not yet approved architectural decisions**:

1. Exact CLI command naming and whether a Playwright `.spec.ts` wrapper, standalone CLI, or both provide the first entry point.
2. Versioned `ApiExecutor` / `ExecutionContext` TypeScript interfaces and how best to express k6's non-Node execution model.
3. External `correlations.json` file placement (**Prototype Question P-07 is still unconfirmed**), and which rules may be auto-promoted.
4. Exact first supported authentication provider/flow and simulated-expiry test fixture.
5. Validation report JSON Schema and report path conventions.
6. Initial test fixture/service to demonstrate the complete customer ID dataflow.
7. Precise required assertion set proving the final business outcome for the chosen prototype application.
8. How to map operation names and transaction steps consistently to Playwright Test step/report entries.
9. Minimum details needed to differentiate a Playwright API executor failure from a generated-definition/correlation failure.

**Change-control rule:** During implementation, Copilot may propose technical refinements and schema updates, but any proposed change conflicting with accepted decisions must be flagged for user approval; update examples and contract documentation together.

## 9. Relationship to existing decisions

- **D-06:** YAML remains the canonical human-editable scenario definition.
- **D-20 / P-04:** Authentication remains independent and per-VU/session, with refresh support.
- **D-36 / D-37:** Shared modular operations and explicit typed inputs/outputs plus execution context.
- **D-44 / D-45:** Response and business-state verification, with controlled equivalence testing.
- **D-47:** Reusable TypeScript API plus CLI integration.
- **D-76:** Modular TypeScript source with k6 bundles when the k6 stage is reached.
- **P-01 / P-02:** CSV parameterization and explicit-row/automatic allocation start in Prototype 1.
- **P-03:** Original trace remains immutable; parameterized request templates are separate and editable.
- **P-05 / P-06:** Automatic correlation discovery begins in Prototype 1 using a single trace, optionally corroborated by a second trace.
- **New accepted implementation-order requirement:** **Playwright API functional replay precedes k6 code generation**, while k6 remains the load-execution target.

---

*This is a standalone supplement. It does not supersede the main requirements or ADR. Any future accepted decisions about the Playwright executor should be appended here and traced to the main specification at its next planned revision.*
