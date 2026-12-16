# Playwright Trace-to-API Test Automation Framework

## Detailed Build Requirements Specification

| Document control | Value |
|---|---|
| Status | **Accepted requirements baseline** — detailed design and implementation decisions continue |
| Version | **1.0 — Decisions D-01 through D-80 incorporated** |
| Date | 2026-10-31 |
| Primary implementation language | TypeScript |
| Initial input | Playwright Test `trace.zip`, plus optional JSON metadata/network sidecars |
| Initial execution target | Grafana k6 (Locust later) |
| Canonical scenario format | Schema-validated YAML |
| Owner/reviewer | To be assigned |
| Deferred decisions | D-81–D-126 in `playwright_trace_to_api_tbd_decisions.md` |

> **Scope and approval boundary.** Decisions **D-01 through D-80 were accepted** during the requirements interview. The precise technical examples, acceptance-test procedures, and module names in this document are *implementation guidance derived from those decisions*; they are not additional approved choices. Detailed resource thresholds, operational policies, and remaining design alternatives are **not approved** and live in the separate TBD document.

## 1. Purpose and objectives

Build a modular, reusable framework that transforms recorded **Playwright UI test behavior** into documented and executable **API-driven functional tests** and **API load tests**, preserving logical business transactions instead of merely replaying HAR/network traffic.

The framework must:

1. **Phase 1 — Convert:** Ingest Playwright Test traces; reconstruct requests, business transactions, correlations, validations, and dependencies; generate reusable TypeScript-based API operations and k6 scenarios; verify business outcomes.
2. **Phase 2 — Discover data:** Compare **two or more** runs of the same logical UI test with intentionally different input data to infer parameterization, changing fields, response-to-request correlation and data lineage; generate CSV data and reusable extraction rules; optionally persist selected variables.
3. **Phase 3 — Evolve:** Compare corresponding tests between application releases; separate genuine API changes from dynamic values; propose **minimal, reviewable** changes to shared API definitions, generated code and correlation rules while preserving manual customizations and prior versions.

**Success definition:** A generated API scenario can run without a browser, reproduce the intended verified business outcome, scale under a configured k6 workload, and be incrementally maintained across releases without rewriting unrelated operations.

## 2. Key terminology

| Term | Definition |
|---|---|
| Playwright trace | Playwright Test trace ZIP containing action and network evidence (actual contents depend on capture configuration). |
| Metadata sidecar | Optional JSON file capturing transaction lifecycle, identifiers, input metadata, and additional network evidence. |
| API Scenario Model | Canonical, schema-validated YAML representation of a browser-independent test scenario. |
| API operation | Stable, logical HTTP/GraphQL operation, potentially shared across scenarios and versioned. |
| Business workflow | Reusable composition of API operations (e.g., `searchCustomer`); may return typed results. |
| Transaction | Measured, logically bounded business activity; may have nested child transactions. |
| Correlation rule | Extraction and substitution rule connecting a runtime value from one operation to subsequent consumers. |
| Data lineage | Evidence linking input/generated/response-derived variables to their sources, transformations and uses. |
| Execution context | Per-VU/session runtime context carrying config, authentication, variable scopes and transaction state. |
| Persistence | Explicitly enabled storage of selected values beyond normal variable lifetime; **disabled by default**. |
| Functional equivalence | Evidence that generated API execution yields the expected business outcome of the source UI test. |
| Workload validity | Evidence the intended arrival rates, concurrency, duration and business mix were delivered. |

## 3. Scope and phased delivery

### Phase 1 — Trace-to-API conversion

**Included:** trace ingestion/normalization; optional annotations and sidecars; HTTP/REST and GraphQL; common payload formats; request-to-action and transaction assignment; filtering; authentication; reusable operations and composed workflows; YAML model; k6 code generation and bundling; API replay and assertions; independent functional verification; execution and result fundamentals.

**Required outputs:** schema-valid scenario YAML, generated/reusable TypeScript modules, k6-compatible executable artifact, sanitized payload fixtures, provenance manifest, conversion report, validation results and configuration.

### Phase 2 — Differential data analysis

**Included:** pairwise comparison first, extendable to multi-trace; intentional input identification; CSV generation; dynamic UUID/time/token classification; extraction with JSONPath, XPath where applicable, regex, headers, cookies and URLs; request-response field correlation; variable scoping; optional JSON persistence and later pluggable providers; evidence/confidence/review.

**Required outputs:** updated scenario YAML, CSV input file(s), approved correlation rules, variable lineage report, trace diff report, confidence/evidence metadata and (when explicitly enabled) persisted values.

### Phase 3 — Release-to-release evolution

**Included:** align same logical test across releases; normalized structural request/response comparison; identify modified/add/remove operations, endpoints, schemas and dependencies; version shared APIs; compute downstream impacts; propose minimal patches; three-way merge with manual YAML edits; approval and replay verification; rollback.

**Required outputs:** API change report, impact graph, proposed YAML patch/diff, updated shared versioned definitions, regenerated affected bundles, validation/equivalence report, version history and audit trail.

### Deferred work — NOT part of approved design detail

The questions **D-81 to D-126** about generator resource monitoring, thresholds, detailed distributed orchestration, statistical reporting, governance and operational safety remain in the **separate TBD file**. This specification includes the **high-level D-01–D-80 capabilities** already accepted but does **not** treat the TBD recommendations as approved decisions.

## 4. Mandatory architecture and engineering constraints

### 4.1 Design structure

The system must implement independently testable, well-defined modules or interfaces for:

1. **Trace adapters and ingestion** — Parse Playwright Test ZIP and optional transaction/input/network sidecars; validate provenance and redact secrets.
2. **Normalization and association** — Normalize requests/responses, step timing, UI actions, transactions, request initiators and protocol/payload representations.
3. **Request filtering and dependency analysis** — Classify browser noise/external calls; attribute calls; derive sequential/parallel edges, redirects, polling and cache behavior.
4. **Scenario model and registry** — Typed in-memory model, YAML schema and writer, shared versioned API operations, shared workflows, unique stable IDs, source provenance.
5. **Data engine** — CSV inputs, allocation policies, built-in/custom data generators, typed substitutions, variable scopes, transformations and optional persistence.
6. **Differential analyzer** — Multi-trace alignment, raw/normalized structural diff, correlation discovery, confidence scoring and rule review.
7. **Release impact and change engine** — Version compatibility, dependency impact, minimal changes, three-way merges, review, validation, rollback.
8. **Code generator(s)** — Initially modular k6/TypeScript and bundler, with Locust adapter interface for later implementation.
9. **Execution and validation services** — Local/Jenkins/Kubernetes adapters, outcome assertions, business state equivalence, workload-validity reporting and result aggregation.
10. **Observability and AI services** — Reports, tracing metadata and monitoring exports; deterministic core plus optional GitHub Copilot provider.

**Architectural invariants:**

- **YAML is the editable source of truth** for approved scenarios; generated files are disposable build outputs. Custom developer extensions must live separately and must not be overwritten.
- **Share operations/workflows, not pasted copies**. Example: Payment and Update Address scenarios both invoke the same versioned `searchCustomer` operation or workflow.
- **Explicit typed arguments/results plus a per-VU execution context** are the contract for reusable functions. Do not use uncontrolled cross-VU mutable state.
- **No target-tool coupling** in the scenario model, correlation rules, or release-difference engine.
- **Stable logical IDs and version/provenance records** are required to support selective updates and reproducibility.
- **Safe default behavior**: no persistence, no AI, no third-party replay, no silent data reuse, no silent API-version upgrades, conservative sequential execution for uncertain dependencies, and review-gated release patches.
- Separate **business outcome**, **HTTP result**, **performance verdict**, and **workload validity**; do not infer a business PASS from HTTP 200 alone.

### 4.2 Input contract

| Input | Required initially? | Notes |
|---|---|---|
| Playwright Test `trace.zip` | Yes | Primary evidence; handle missing or incomplete recorded fields explicitly. |
| Transaction metadata JSON sidecar | No | Optional annotations; wrapper or start/end methods; Playwright step labels improve readability. |
| Enhanced network sidecar | No | Optional capture where trace cannot provide bodies/headers/other required detail. |
| Original CSV/JSON input dataset | No | Prefer when provided; otherwise infer candidate inputs with confidence labels. |
| Same-test additional traces | Phase 2 | At least two traces; more allowed for better evidence. |
| Old/new release traces | Phase 3 | Same logical test, comparable conditions, identified by stable test/release IDs. |
| OpenAPI/Swagger | No | Optional supporting contract evidence; not required for third-party applications. |
| Environment/config/secrets | Execution-dependent | Layered YAML and secure runtime references. |

**Data trust constraint:** Recorded network traffic and AI output are untrusted input. Parsing, code generation, template expansion, and diagnostics must not execute arbitrary content from traces or blindly embed captured secrets.

### 4.3 Output/artifact contract

| Artifact | Role |
|---|---|
| `scenarios/*.yaml` | Canonical human-readable scenario, workflow, validation, transaction and correlation definitions. |
| `api/*.yaml` or equivalent registry | Reusable versioned logical API definitions and compatible release mappings. |
| `data/*.csv` | Explicit and discovered input parameter values, keyed by test data identifier. |
| `payloads/*` | Large/reusable XML, JSON, form, text or binary payload templates. |
| `generated/api/*.ts`, `generated/workflows/*.ts` | Reusable generated operations and business functions. |
| `generated/scenarios/*.ts` | Lightweight scenario orchestrators using shared modules. |
| `extensions/*.ts` | User-owned handwritten logic; never rewritten by generator. |
| `dist/*.js` (example) | Bundled, versioned k6 execution artifacts. |
| `manifests/*.json` | Fine-grained trace provenance, version mappings, generation metadata and dependencies. |
| `reports/*.json`, `reports/*.html` | Diff, correlation, conversion, validation, load, approval and impact reports. |
| `state/*.json` | Optional persisted variables; never written when persistence is disabled. |

These path conventions illustrate a viable layout rather than approving final folder names. The actual file/interface schemas must be established in technical design.

### 4.4 Configuration contract

Effective precedence from highest to lowest (**D-49 confirmed**):

```text
OS environment variables
    > CLI arguments
    > local override YAML
    > environment-specific YAML
    > common base YAML
```

Validate the resolved configuration; make the source of each resolved setting inspectable without displaying sensitive values. Keep scenario definitions separate from workload and execution environment configuration.

### 4.5 Data and persistence model

- Variable scopes: **transaction**, **iteration**, **virtual-user/session** and explicitly **persistent**.
- Input allocation: **unique (default)**, sequential, random or shared; data exhaustion **fails by default**, or may be configured to cycle/generate.
- Persistence `enabled: false` by default; initially use a JSON-file adapter. Allow optional pre/post-run import/export and runtime read/write through a service adapter.
- Persistence lookup: scenario + dataset row ID by default, or explicit shared pool.
- Coordination: isolated records by default; intentionally shared or exclusively reserved records when configured. Preallocate partitions first; pluggable runtime reservation service later.
- Do **not** assume JSON files are safe shared mutable storage across distributed k6 generators; use partitions or an external coordinator for runtime access.

### 4.6 Security and authorization defaults

- Identify/redact sensitive fields in traces, metadata, payload templates, generated code, CSV, persisted state, logs and reports.
- Use runtime secret references rather than captured tokens/passwords; configure authentication and refresh providers.
- **Do not replay third-party/external calls by default**. Mock, exclude or route to approved test systems; permit real calls only when explicitly authorized.
- Protect headers/credentials across redirects and hosts.
- Any test that mutates business state must use configured data isolation and cleanup safeguards. Detailed production-run authorization policies are pending in D-81–D-126 and must not be inferred as approved.

## 5. Accepted requirements and acceptance evidence (complete D-01 through D-80 register)

Each **REQ-xxx** below is directly mapped to one approved **D-xx** decision. “Acceptance evidence” is a proposed observable test for implementing that approved requirement; tests may be refined without altering the decision.


### 5.1 Capture, generation, core model and persistence (D-01–D-13)

| Decision / Requirement | Accepted requirement | Acceptance evidence |
|---|---|---|
| **D-01 / REQ-001** | Support **optional** Playwright transaction annotations; also process unmodified traces using inference and review. | Annotated and unmodified Playwright Test traces both produce scenarios; inferred boundaries are marked. |
| **D-02 / REQ-002** | Support **both** transaction wrappers and explicit start/end methods. | Wrapper and start/end APIs emit equivalent transaction events; missing end event is reported. |
| **D-03 / REQ-003** | Store structured transaction information in a **JSON metadata sidecar** and add readable **Playwright step labels**. | Step labels appear in trace and sidecar events share stable identifiers/timestamps. |
| **D-04 / REQ-004** | Initially support **Playwright Test `trace.zip`**; design parser for later HAR / standalone trace support. | Ingest a Playwright Test trace ZIP; unsupported format is reported cleanly. |
| **D-05 / REQ-005** | Generate **Grafana k6** first, then add **Locust** through another adapter. | Generate runnable k6 artifact; Locust remains a separate future adapter. |
| **D-06 / REQ-006** | Use **YAML** as canonical human-editable scenario format, with schema validation; keep internal typed TypeScript model independent of serialization. | Schema-valid YAML round-trips to a typed model; invalid YAML fails with field-specific errors. |
| **D-07 / REQ-007** | Separate generated k6 code from manually maintained custom TypeScript extensions; YAML is the scenario source of truth. | Regenerate a scenario and verify user-owned TypeScript extension files are unchanged. |
| **D-08 / REQ-008** | Initially store optional persistent variables in **JSON files** behind a pluggable storage interface; persistence disabled by default. | Persistence is off by default; explicitly enabled JSON adapter safely saves/loads selected values. |
| **D-09 / REQ-009** | Allow persistence lookup by **scenario + test-data row key** (default isolation), or explicitly configured **shared data pools**. | Look up by scenario+row key and from authorized shared pool; no unintended cross-scenario leak. |
| **D-10 / REQ-010** | Support persistence **before/after execution** and optional **runtime reads/writes** through an external storage adapter. | Pre/post run import/export and optional runtime provider calls use the same storage contract. |
| **D-11 / REQ-011** | Support **unique, sequential, random and shared** test-data allocation; default unique where appropriate. | Unique/sequential/random/shared allocation policies yield expected datasets for multiple VUs. |
| **D-12 / REQ-012** | On data exhaustion support **fail, cycle, generate**; default **fail**, never silently reuse unique records. | On exhaustion: fail is default; cycle and generate work only when configured. |
| **D-13 / REQ-013** | Provide built-in data generators plus application-specific **custom TypeScript generators**, tracking reproducibility. | Built-in and custom generators produce valid typed values and retain generation provenance. |

### 5.2 Trace matching, correlation, validation and performance foundations (D-14–D-27)

| Decision / Requirement | Accepted requirement | Acceptance evidence |
|---|---|---|
| **D-14 / REQ-014** | Match API requests intelligently across traces using structural/context/dependency analysis and confidence; permit manual overrides and reusable approved rules. | Match moved/parameterized endpoints with confidence; manual correction and rule reuse work. |
| **D-15 / REQ-015** | Apply configurable **confidence-based** automatic correlation acceptance; review uncertain matches and validate through replay. | High-confidence correlation can be auto-approved; ambiguous rule waits for review. |
| **D-16 / REQ-016** | Use standard trace as primary input and support **optional enhanced network capture** for missing data; flag gaps rather than fabricate values. | Missing network body flagged; optional capture fills gaps; no invented request values. |
| **D-17 / REQ-017** | Combine intelligent network filtering with configurable inclusion/exclusion rules and overrides; distinguish functional vs load policies. | Functional/load filtering profiles classify noise and business requests with explainable overrides. |
| **D-18 / REQ-018** | Preserve observed transaction boundaries and support configurable **business completion conditions**, including asynchronous/polling status and timeouts. | Wait for configured completion response/status; timeout and trailing requests are recorded. |
| **D-19 / REQ-019** | Generate basic HTTP/schema checks and infer business validations where evidence supports them; allow custom assertions/overrides; distinguish observed from expected values. | Generate protocol/schema checks; business assertions only when supported; override works. |
| **D-20 / REQ-020** | Discover authentication from traces and support configurable reusable authentication providers, isolated sessions, refresh, secure credentials. | Replay creates independent VU sessions with provider-based credentials and refresh. |
| **D-21 / REQ-021** | Support configurable **fail, retry, continue, custom recovery** policies; fail fast by default; track retries separately and respect idempotency. | Fail/retry/continue/custom recovery policies behave per configuration; unsafe retries constrained. |
| **D-22 / REQ-022** | Derive candidate think times from trace but permit configured pacing/distributions to override; don't conflate automation/browser delay and user think time. | Configured think time overrides trace-derived delay; timing metrics distinguish categories. |
| **D-23 / REQ-023** | Support both closed/concurrent-VU and open/arrival-rate workloads; workload configuration is separate from scenario logic. | Same scenario runs under closed VU and open arrival-rate workloads without source edits. |
| **D-24 / REQ-024** | Capture k6 HTTP metrics and nested business transaction metrics; enable optional Prometheus/InfluxDB/Grafana integration and correlation headers for server traces. | HTTP and transaction metrics include logical tags; optional monitoring outputs remain independent. |
| **D-25 / REQ-025** | Support absolute performance thresholds and statistically careful baseline comparisons, checking workload/environment comparability; distinct functional/performance verdicts. | Absolute limits and comparable baseline deltas produce separate verdicts and caveats. |
| **D-26 / REQ-026** | Support approved, automatically selected and explicitly selected performance baselines; prefer approved reference and never automatically replace it after a passing run. | Approved baseline wins; automatic/explicit selectors work; no silent approved-baseline replacement. |
| **D-27 / REQ-027** | Store run summaries/baselines initially as local JSON artifacts; provide pluggable storage for external stores and optional detailed metrics. | Local JSON results preserve history; pluggable provider contract can be implemented separately. |

### 5.3 Release updates and shared API/workflow architecture (D-28–D-45)

| Decision / Requirement | Accepted requirement | Acceptance evidence |
|---|---|---|
| **D-28 / REQ-028** | Support configurable Phase 3 change approval; **manual approval initially by default**, optional auto-approval for high-confidence replay-validated changes. | Proposed patch is reviewable; default needs approval; opt-in validated auto-approval works. |
| **D-29 / REQ-029** | Use intelligent **three-way merge** of generated baseline, manually edited YAML, and proposed update; preserve comments/manual changes and flag conflicts. | Three-way merge retains disjoint edits/comments; conflicting edits require human resolution. |
| **D-30 / REQ-030** | Include essential provenance in YAML and detailed request/source/transformation mappings in a **JSON traceability manifest**, using stable logical IDs. | YAML source references and JSON provenance manifest map every generated operation to trace evidence. |
| **D-31 / REQ-031** | Hybrid shared API repository: reuse logical operations across scenarios with scenario-specific parameters, validations and overrides. | Two scenarios reference one shared operation but apply different configured overrides. |
| **D-32 / REQ-032** | Maintain **versioned shared API definitions** and controlled, replay-validated upgrades of dependent scenarios. | Older API versions remain usable; upgrading dependent scenarios requires validation. |
| **D-33 / REQ-033** | Support exact API version pinning (default) and automatic release-based resolution using validated compatibility mappings. | Pinned API version is default; release-resolved version requires compatible approved map. |
| **D-34 / REQ-034** | Infer API request dependencies and safe parallelism with overrides; execute ambiguous dependencies sequentially; support k6 batches. | Independent APIs may batch; ambiguous dependencies remain sequential; manual order override works. |
| **D-35 / REQ-035** | Build extensible, tool-independent extraction/transformation engine, explicitly supporting **regular expressions** with capture/named groups, plus JSONPath, headers, cookies, URLs and custom TypeScript. | JSONPath/regex including named groups/header/cookie/URL/custom extractors produce correlated values. |
| **D-36 / REQ-036** | Use **hybrid modular code generation**: lightweight scenario orchestrators, reusable shared HTTP/correlation/transaction runtime, and reusable API/business functions such as Customer Search across Payment and Update Address scenarios. | Customer search is generated once and invoked by payment and address scenarios; runtime is shared. |
| **D-37 / REQ-037** | Shared functions expose explicit typed inputs/outputs plus a per-execution context for session, config, correlation and transaction state; no unsafe global cross-VU state. | Shared function typed inputs/outputs and per-VU context prevent cross-VU variable leakage. |
| **D-38 / REQ-038** | Discover reusable business-function candidates automatically and via annotations; developer approval/overrides; stable names and versioning. | Cross-trace function candidate discovery supports approve/reject and stable IDs. |
| **D-39 / REQ-039** | Support configurable **nested parent/child transactions**, inclusive/exclusive timing and separate outcomes, avoiding metric double-counting. | Nested parent/child timing and status available, with inclusive/exclusive durations and no double count. |
| **D-40 / REQ-040** | Child failure propagates to parent by default, but support optional operations, fallback and recovery; report direct vs propagated vs skipped outcomes. | Child failure propagates by default; optional/recovered/skipped statuses are differentiated. |
| **D-41 / REQ-041** | Infer/define expected **positive and negative API outcomes**; separate HTTP status metrics, assertion success and business transaction verdict. | Expected 4xx passes designated negative test while raw HTTP metrics retain 4xx. |
| **D-42 / REQ-042** | Represent branches, loops and polling in configurable YAML workflow engine with optional custom TypeScript; distinguish observed from inferred paths. | Branch/polling scenario supports bounded conditions; observed and inferred branches are identified. |
| **D-43 / REQ-043** | Support setup/cleanup hooks at run, virtual-user/session, iteration and transaction levels; exclude from measured business time by default. | Run/VU/iteration/transaction setup/cleanup execute in order; cleanup attempted on failure. |
| **D-44 / REQ-044** | Verify UI-to-API equivalence through both **response assertions and final business-state checks**; report verified, inferred and unverified outcomes. | Generated API test verifies final business state; equivalence report marks evidence levels. |
| **D-45 / REQ-045** | Support same environment with isolated equivalent data (default) or separate equivalent environments with identical data, plus cleanup and safety controls. | Both isolated-data same-env and isolated-env strategies run safely without duplicate conflicts. |

### 5.4 Security, developer interfaces and intelligent analysis (D-46–D-60)

| Decision / Requirement | Accepted requirement | Acceptance evidence |
|---|---|---|
| **D-46 / REQ-046** | Automatic sensitive-data detection plus configurable path/regex rules/manual overrides; redact or use runtime secret references in all artifacts; secure defaults. | Tokens/PII are redacted in inputs, temp artifacts, reports and output; secret refs resolve at runtime. |
| **D-47 / REQ-047** | Provide **both CLI and reusable TypeScript API** with shared implementation, structured output, exit codes and CI automation support. | CLI and TypeScript API produce equivalent analysis and machine-readable status/exit results. |
| **D-48 / REQ-048** | Layered YAML configuration: common base, environment-specific, optional local overrides, OS environment and CLI; validate and mask secrets. | Common/env/local/OS/CLI layers resolve correctly, validate schema, and mask secrets. |
| **D-49 / REQ-049** | Configuration precedence: **OS environment > CLI > local override > environment YAML > common YAML**. | OS environment wins over CLI, then local, env-specific and base config in precedence tests. |
| **D-50 / REQ-050** | Use deterministic analysis as foundation and **optional AI/LLM-assisted** interpretation; AI disabled by default and all recommendations validated. | Deterministic engine works offline with AI off; AI assistance is optional and reviewable. |
| **D-51 / REQ-051** | Use **GitHub Copilot both for developing the framework and programmatic AI-assisted analysis** (through a supported integration); retain optional provider abstraction. | Copilot can support development and, when enabled/configured, be invoked via a provider adapter. |
| **D-52 / REQ-052** | Support **on-demand Copilot analysis** (initial default) plus configurable automatic invocation for uncertain findings; send sanitized evidence; never call per load VU. | On-demand default sends sanitized evidence; optional threshold-triggered AI calls never run in load VUs. |
| **D-53 / REQ-053** | Implement CLI/report/Git-diff review first; add web review UI later through same approval engine; audit review decisions. | CLI review/report/Git diff route uses shared approval logic; later UI has no separate decision engine. |
| **D-54 / REQ-054** | Support **single trace and batch** conversion; discover shared operations across traces and incrementally update repository without overwriting approved output. | Single and multi-trace conversion work; batch reuse discovery does not overwrite approved scenarios. |
| **D-55 / REQ-055** | Prefer explicit stable logical test, release, execution and dataset IDs for trace pairing; automatic matching fallback and manual correction. | Stable IDs pair traces across refactors; fallback matching flags ambiguity for review. |
| **D-56 / REQ-056** | Phase 2 handles **two or more traces**; implement pairwise analysis first, extend to multi-run confidence analysis. | Two-trace analysis works; additional traces can add evidence without changing core contracts. |
| **D-57 / REQ-057** | Prefer explicit CSV/JSON/execution input metadata, also discover input candidates from traces; distinguish input from generated values. | Explicit input metadata is preferred; additional inferred inputs are labeled and differentiated. |
| **D-58 / REQ-058** | Support optional OpenAPI/Swagger specs to improve accuracy; trace-first processing remains viable without code/specs. | Conversion runs without API specs; optional OpenAPI improves validation when provided. |
| **D-59 / REQ-059** | Extensible protocols: **REST/HTTP and GraphQL initially**, later WebSocket/SSE/gRPC via dedicated adapters and suitable capture support. | HTTP/REST and GraphQL supported initially; unsupported protocols identified for future adapters. |
| **D-60 / REQ-060** | Support **JSON, XML, URL-encoded forms, multipart form-data and plain text from the beginning**, plus HTTP GraphQL payloads; field-aware extraction/diff. | JSON/XML/urlencoded/multipart/plain-text payloads can be parsed and re-emitted for supported cases. |

### 5.5 Payload processing, request diffs and HTTP semantics (D-61–D-70)

| Decision / Requirement | Accepted requirement | Acceptance evidence |
|---|---|---|
| **D-61 / REQ-061** | Use **hybrid payload storage**: smaller bodies inline in YAML, larger/reusable/binary templates in external files; configurable thresholds, substitutions and safety. | Small payload inline, large or shared payload external; overrides and missing-file errors tested. |
| **D-62 / REQ-062** | Support type-preserving, structure-aware substitutions for structured payloads plus string-template substitution for text; handle missing values robustly. | Typed JSON/XML/form substitutions maintain types; text templates interpolate; missing required value fails. |
| **D-63 / REQ-063** | Preserve **raw and normalized** trace differences; detect dynamic UUIDs/timestamps/tokens, explain rules, keep values available for lineage/correlation. | Raw differences preserved; normalized view suppresses explained dynamic noise without discarding lineage. |
| **D-64 / REQ-064** | Support positional (default), key-based and unordered array matching; infer candidates with overrides and never assume ordering irrelevant without evidence. | Array positional/key-based/unordered strategies produce correct diffs; order relevant by default. |
| **D-65 / REQ-065** | Compare both individual repeated request occurrences and grouped logical operations (polling/retries); generate condition-based polling rather than fixed captured counts. | Poll counts vary across traces but map to one logical polling operation with condition-based replay. |
| **D-66 / REQ-066** | Attribute API requests to transactions using annotations, initiation/completion times, initiators, dependencies and overrides; preserve ambiguous/background/shared cases. | Outliving/background/shared API calls are attributed with timeline and confidence, not by end time alone. |
| **D-67 / REQ-067** | Classify HTTP headers/cookies intelligently with include/exclude, dynamic authentication/correlation and application/API/scenario defaults; avoid stale captured tokens. | Stale cookies/auth headers excluded or replaced; app-level/API-level/scenario-level rules work. |
| **D-68 / REQ-068** | Support environment-level base URL substitution, service-specific routing and explicit endpoint overrides, respecting approved API version maps. | One scenario runs in two environments with approved routing and no silent version changes. |
| **D-69 / REQ-069** | Configurable HTTP caching: **uncached default**, conditional ETag/Last-Modified requests and optional simulated per-session client cache. | Uncached default; conditional 304 flow and opt-in VU cache simulation supported. |
| **D-70 / REQ-070** | Configurable redirects: automatically follow by default, optionally model explicit 301/302/303/307/308 chains when intermediate responses matter; protect cross-host credentials. | Automatic redirects work; explicit redirect chains preserve intermediates and cross-host secret protections. |

### 5.6 Scenario composition and execution infrastructure (D-71–D-80)

| Decision / Requirement | Accepted requirement | Acceptance evidence |
|---|---|---|
| **D-71 / REQ-071** | Handle external/third-party requests through configurable **exclude, approved live replay, mock/simulation, or test-endpoint routing**. **Default: do not replay** external requests; require explicit authorization for live calls, especially under load. | External requests are never replayed by default; test routing/mock/allowlisted calls are explicit. |
| **D-72 / REQ-072** | Support **independent** and **combined multi-scenario** k6 workloads; configure scenario weights, dedicated VU allocations and arrival rates outside scenario code; distinguish share of iterations from share of VUs. | Scenarios run independently and in combined mix; achieved iteration mix is measurable. |
| **D-73 / REQ-073** | Support independent scenario sessions (**default**) and explicitly composed multi-step user journeys sharing typed data, authentication, and correlation state within one logical VU/session; no implicit state transfer between separate k6 scenarios. | Composed journey shares within VU only; independent k6 scenarios do not assume memory sharing. |
| **D-74 / REQ-074** | Support configurable data coordination: **isolated (default)**, intentionally **shared**, or **exclusively reserved** records; handle concurrent VUs safely. | Isolated, shared and reserved data modes behave as configured under concurrent access. |
| **D-75 / REQ-075** | Support both **preallocated data partitions (initial default)** and optional pluggable **runtime reservation service** for distributed dynamic allocation, including lease expiry, recovery and conflict checks. | Preallocated partitions avoid overlap; external reservation adapter supports lease failure/release. |
| **D-76 / REQ-076** | Maintain modular, reusable TypeScript source and generate **bundled, versioned k6 artifacts** for distribution; check build compatibility and rebuild only affected scenarios. | Modules and immutable bundles build; manifest records dependencies; unrelated bundle unaffected by change. |
| **D-77 / REQ-077** | Support execution using **local k6 CLI, Jenkins, and containerized/Kubernetes environments** through adapters, keeping infrastructure separate from scenario logic. | Local/Jenkins/Kubernetes adapters can launch same versioned bundle with common run identity. |
| **D-78 / REQ-078** | Produce **one consolidated result** for distributed k6 executions while retaining **per-pod metrics/logs/diagnostics**, common run ID, completeness detection, and mathematically valid aggregate percentiles. | Consolidated result retains pod diagnostics; missing pods flagged; percentile math is valid. |
| **D-79 / REQ-079** | Configure load-generator failure handling as **stop (default when load cannot be maintained), continue with degraded run, or attempt recovery**; distinguish application from generator failure and do not PASS an invalid run. | Generator failure stop/continue/recover policies report degraded/invalid status appropriately. |
| **D-80 / REQ-080** | Define **configurable workload validity gates** for achieved rates, concurrency, duration and scenario mix; report independent **functional, performance and workload-validity verdicts**, with overall PASS only if required gates pass. | Under-delivered workload is INVALID even with acceptable response times; verdicts remain separate. |

## 6. Cross-phase functional acceptance scenarios

These are **proposed validation fixtures** for implementation testing, constructed to exercise confirmed requirements. They do not mandate specific business application endpoints.

### E2E-01 — Annotated and unmodified Playwright conversion

**Given** one Playwright Test trace ZIP with annotated Customer Search / Payment steps and a comparable unannotated trace, **when** the converter runs, **then** it produces schema-valid YAML, complete transaction/provenance information where present, explicit uncertainty where inferred, reusable API modules, k6 bundle, and no unredacted secrets. **Linked decisions:** D-01–D-07, D-16–D-20, D-30, D-36, D-46.

### E2E-02 — Reusable business operation across scenarios

**Given** Payment and Update Address traces that both use Customer Search, **when** shared function discovery is approved, **then** both generated scenarios call a versioned reusable Customer Search function with typed inputs and outputs. The function can be updated and validated independently. **Linked:** D-31–D-38, D-76.

### E2E-03 — Differential input data and dynamic correlation

**Given** two or more executions with known distinct customer inputs and different response-generated IDs, **when** Phase 2 compares traces, **then** it generates CSV input parameters, infers response-to-request IDs and regex/structured extractors, records lineage and confidence, and preserves raw/normalized diffs. Ambiguous links are flagged. **Linked:** D-08–D-15, D-35, D-55–D-57, D-62–D-65.

### E2E-04 — Release change and minimal validated patch

**Given** two corresponding traces from different application releases where one logical operation changes URL/payload while other workflows stay identical, **when** Phase 3 runs, **then** it produces a structured change-impact report and minimal patch; preserves manual YAML/custom TypeScript; requires approval by default; reruns a functional equivalence check; retains previous working versions for rollback. **Linked:** D-28–D-33, D-38, D-44–D-45, D-58, D-63–D-66.

### E2E-05 — Business completion and negative assertions

**Given** a workflow with async polling and an intentional 4xx negative test, **when** generated API tests run, **then** business completion depends on configured status rather than first HTTP response; polling is bounded; the expected 4xx passes the appropriate assertion while raw error/status metrics retain the original HTTP status. **Linked:** D-18–D-19, D-39–D-44, D-65.

### E2E-06 — Load safety and multi-user isolation

**Given** two independent scenarios and a composed journey with shared user data, **when** a k6 load test executes, **then** isolated VUs cannot leak session/customer state; external calls are blocked unless explicitly allowed; no unique CSV row is reused unexpectedly; workload and functional/performance validity are reported separately. **Linked:** D-11–D-13, D-20–D-27, D-71–D-75, D-80.

### E2E-07 — Reproducible distributed artifact/result

**Given** a versioned scenario bundle executed locally, through Jenkins and across multiple Kubernetes pods, **when** result collection finishes, **then** each run identifies source/bundle versions; distributed runs share one logical execution ID, retain per-pod diagnostics, and mark reduced/unavailable load as degraded/invalid rather than PASS. **Linked:** D-24–D-27, D-76–D-80.

## 7. Implementation sequence (nonbinding recommendation)

This sequence reflects the phased decisions but does not override approved functional scope:

| Increment | Deliverable | Demonstration |
|---|---|---|
| Foundation | Typed TypeScript contracts, YAML schema, Playwright Test trace adapter, sidecar format, safe configuration, provenance | Parse one trace deterministically and generate explainable model |
| Phase 1 vertical slice | HTTP/GraphQL extraction, business steps/transactions, reusable API module, k6 generator, assertions, functional replay | Customer Search API workflow runs without browser |
| Phase 1 completeness | Authentication, supported payload formats, workflow control, k6 bundles, functional equivalence, CI adapter foundations | Payment + Update Address share Customer Search |
| Phase 2 | Pairwise then multi-trace data discovery, CSV/correlation/lineage, extraction rules, JSON persistence | Two differently parameterized traces generate a replayable scenario |
| Phase 3 | Versioned API repository, normalized release diff, impacts, minimal patch/merge/review/rollback | One changed API updates only affected scenarios |
| Execution enhancements | Combined workloads, distributed launch, result aggregation, basic workload-validity controls | Common artifact runs locally and in Kubernetes |

**Implementation note:** Some accepted requirements such as k6 Kubernetes support, full payload formats and distributed result aggregation may be scheduled in later increments without being reclassified as unapproved. Detailed unresolved operational decisions must be resolved before implementing the affected feature.

## 8. Review, change control, and open questions

- **Accepted decisions:** D-01–D-80. Altering any requires an explicit new decision or amendment.
- **Unresolved decisions:** D-81–D-126 are recorded in `playwright_trace_to_api_tbd_decisions.md`; those questions, recommendations and proposed defaults **are not accepted requirements**.
- **Change proposals:** Record origin, affected requirement IDs, scope, validation evidence, review outcome and rollback reference. Do not silently change approved data flows or load policies.
- **Specification completion criteria:** Before implementation of each module, finalize the relevant schemas/interfaces, error taxonomy, field-level acceptance fixtures and unresolved TBD choices; maintain a requirement-to-test compliance matrix.

### Cross-document links (filenames)

- `playwright_trace_to_api_design_checkpoint.md` — Previous historical checkpoint for D-01–D-70 (its status text is historical and superseded by this file).
- `playwright_trace_to_api_tbd_decisions.md` — Deferred D-81–D-126 decisions; continue later.

---

**End of accepted-requirements baseline.** This file supersedes the earlier D-01–D-70 checkpoint as the primary source for approved project requirements.
