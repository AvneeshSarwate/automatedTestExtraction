# Playwright Trace to API Test Automation Framework

**Design decisions checkpoint**  
**Date:** 2026-10-30  
**Status:** Paused after confirming Design Decision D-70. **D-71 is pending.**  
**Purpose:** Preserve the detailed build-specification interview decisions so it can resume one question at a time. This is a working decision log, not the final reviewed implementation specification.

## Project objective

Build a modular TypeScript framework to convert Playwright Test UI execution traces into documented, functional API tests and reusable API-driven load tests. Initially generate Grafana k6 scenarios; add Locust later. Preserve meaningful business transaction boundaries, dynamic correlations, data parameterization, and business validations. Support Phase 2 differential analysis of two or more executions of the same test to discover input/dynamic variables and data lineage, and Phase 3 comparison across application releases to detect API changes and update only impacted definitions while preserving approved customizations.

## Phases

1. **Phase 1 — Trace-to-API conversion:** Extract API activity from Playwright Test trace ZIPs; map API requests to UI steps and logical transactions; generate, validate, and run functional API and k6 load tests.
2. **Phase 2 — Differential data and correlation analysis:** Compare two or more traces with input-data variation; classify input vs generated data, discover response-to-request correlations, parameterize CSV data, and optionally persist selected values.
3. **Phase 3 — Release comparison and incremental maintenance:** Compare equivalent tests from different application releases; identify meaningful API differences after normalization; propose minimal updates to shared, versioned API definitions and dependent scenarios, validate, approve, and retain rollback history.

## Confirmed design decisions (D-01 through D-70)

### Capture, core architecture and storage

| ID | Confirmed decision |
|---|---|
| D-01 | Support **optional** Playwright transaction annotations; also process unmodified traces using inference and review. |
| D-02 | Support **both** transaction wrappers and explicit start/end methods. |
| D-03 | Store structured transaction information in a **JSON metadata sidecar** and add readable **Playwright step labels**. |
| D-04 | Initially support **Playwright Test `trace.zip`**; design parser for later HAR / standalone trace support. |
| D-05 | Generate **Grafana k6** first, then add **Locust** through another adapter. |
| D-06 | Use **YAML** as canonical human-editable scenario format, with schema validation; keep internal typed TypeScript model independent of serialization. |
| D-07 | Separate generated k6 code from manually maintained custom TypeScript extensions; YAML is the scenario source of truth. |
| D-08 | Initially store optional persistent variables in **JSON files** behind a pluggable storage interface; persistence disabled by default. |
| D-09 | Allow persistence lookup by **scenario + test-data row key** (default isolation), or explicitly configured **shared data pools**. |
| D-10 | Support persistence **before/after execution** and optional **runtime reads/writes** through an external storage adapter. |
| D-11 | Support **unique, sequential, random and shared** test-data allocation; default unique where appropriate. |
| D-12 | On data exhaustion support **fail, cycle, generate**; default **fail**, never silently reuse unique records. |
| D-13 | Provide built-in data generators plus application-specific **custom TypeScript generators**, tracking reproducibility. |

### Matching, transactions and validation

| ID | Confirmed decision |
|---|---|
| D-14 | Match API requests intelligently across traces using structural/context/dependency analysis and confidence; permit manual overrides and reusable approved rules. |
| D-15 | Apply configurable **confidence-based** automatic correlation acceptance; review uncertain matches and validate through replay. |
| D-16 | Use standard trace as primary input and support **optional enhanced network capture** for missing data; flag gaps rather than fabricate values. |
| D-17 | Combine intelligent network filtering with configurable inclusion/exclusion rules and overrides; distinguish functional vs load policies. |
| D-18 | Preserve observed transaction boundaries and support configurable **business completion conditions**, including asynchronous/polling status and timeouts. |
| D-19 | Generate basic HTTP/schema checks and infer business validations where evidence supports them; allow custom assertions/overrides; distinguish observed from expected values. |
| D-20 | Discover authentication from traces and support configurable reusable authentication providers, isolated sessions, refresh, secure credentials. |
| D-21 | Support configurable **fail, retry, continue, custom recovery** policies; fail fast by default; track retries separately and respect idempotency. |
| D-22 | Derive candidate think times from trace but permit configured pacing/distributions to override; don't conflate automation/browser delay and user think time. |
| D-23 | Support both closed/concurrent-VU and open/arrival-rate workloads; workload configuration is separate from scenario logic. |
| D-24 | Capture k6 HTTP metrics and nested business transaction metrics; enable optional Prometheus/InfluxDB/Grafana integration and correlation headers for server traces. |
| D-25 | Support absolute performance thresholds and statistically careful baseline comparisons, checking workload/environment comparability; distinct functional/performance verdicts. |
| D-26 | Support approved, automatically selected and explicitly selected performance baselines; prefer approved reference and never automatically replace it after a passing run. |
| D-27 | Store run summaries/baselines initially as local JSON artifacts; provide pluggable storage for external stores and optional detailed metrics. |
| D-28 | Support configurable Phase 3 change approval; **manual approval initially by default**, optional auto-approval for high-confidence replay-validated changes. |
| D-29 | Use intelligent **three-way merge** of generated baseline, manually edited YAML, and proposed update; preserve comments/manual changes and flag conflicts. |
| D-30 | Include essential provenance in YAML and detailed request/source/transformation mappings in a **JSON traceability manifest**, using stable logical IDs. |

### Shared modules and reusable workflows

| ID | Confirmed decision |
|---|---|
| D-31 | Hybrid shared API repository: reuse logical operations across scenarios with scenario-specific parameters, validations and overrides. |
| D-32 | Maintain **versioned shared API definitions** and controlled, replay-validated upgrades of dependent scenarios. |
| D-33 | Support exact API version pinning (default) and automatic release-based resolution using validated compatibility mappings. |
| D-34 | Infer API request dependencies and safe parallelism with overrides; execute ambiguous dependencies sequentially; support k6 batches. |
| D-35 | Build extensible, tool-independent extraction/transformation engine, explicitly supporting **regular expressions** with capture/named groups, plus JSONPath, headers, cookies, URLs and custom TypeScript. |
| D-36 | Use **hybrid modular code generation**: lightweight scenario orchestrators, reusable shared HTTP/correlation/transaction runtime, and reusable API/business functions such as Customer Search across Payment and Update Address scenarios. |
| D-37 | Shared functions expose explicit typed inputs/outputs plus a per-execution context for session, config, correlation and transaction state; no unsafe global cross-VU state. |
| D-38 | Discover reusable business-function candidates automatically and via annotations; developer approval/overrides; stable names and versioning. |
| D-39 | Support configurable **nested parent/child transactions**, inclusive/exclusive timing and separate outcomes, avoiding metric double-counting. |
| D-40 | Child failure propagates to parent by default, but support optional operations, fallback and recovery; report direct vs propagated vs skipped outcomes. |
| D-41 | Infer/define expected **positive and negative API outcomes**; separate HTTP status metrics, assertion success and business transaction verdict. |
| D-42 | Represent branches, loops and polling in configurable YAML workflow engine with optional custom TypeScript; distinguish observed from inferred paths. |
| D-43 | Support setup/cleanup hooks at run, virtual-user/session, iteration and transaction levels; exclude from measured business time by default. |
| D-44 | Verify UI-to-API equivalence through both **response assertions and final business-state checks**; report verified, inferred and unverified outcomes. |
| D-45 | Support same environment with isolated equivalent data (default) or separate equivalent environments with identical data, plus cleanup and safety controls. |

### Security, tooling, configuration and AI

| ID | Confirmed decision |
|---|---|
| D-46 | Automatic sensitive-data detection plus configurable path/regex rules/manual overrides; redact or use runtime secret references in all artifacts; secure defaults. |
| D-47 | Provide **both CLI and reusable TypeScript API** with shared implementation, structured output, exit codes and CI automation support. |
| D-48 | Layered YAML configuration: common base, environment-specific, optional local overrides, OS environment and CLI; validate and mask secrets. |
| D-49 | Configuration precedence: **OS environment > CLI > local override > environment YAML > common YAML**. |
| D-50 | Use deterministic analysis as foundation and **optional AI/LLM-assisted** interpretation; AI disabled by default and all recommendations validated. |
| D-51 | Use **GitHub Copilot both for developing the framework and programmatic AI-assisted analysis** (through a supported integration); retain optional provider abstraction. |
| D-52 | Support **on-demand Copilot analysis** (initial default) plus configurable automatic invocation for uncertain findings; send sanitized evidence; never call per load VU. |
| D-53 | Implement CLI/report/Git-diff review first; add web review UI later through same approval engine; audit review decisions. |
| D-54 | Support **single trace and batch** conversion; discover shared operations across traces and incrementally update repository without overwriting approved output. |
| D-55 | Prefer explicit stable logical test, release, execution and dataset IDs for trace pairing; automatic matching fallback and manual correction. |
| D-56 | Phase 2 handles **two or more traces**; implement pairwise analysis first, extend to multi-run confidence analysis. |
| D-57 | Prefer explicit CSV/JSON/execution input metadata, also discover input candidates from traces; distinguish input from generated values. |
| D-58 | Support optional OpenAPI/Swagger specs to improve accuracy; trace-first processing remains viable without code/specs. |
| D-59 | Extensible protocols: **REST/HTTP and GraphQL initially**, later WebSocket/SSE/gRPC via dedicated adapters and suitable capture support. |
| D-60 | Support **JSON, XML, URL-encoded forms, multipart form-data and plain text from the beginning**, plus HTTP GraphQL payloads; field-aware extraction/diff. |

### Payloads, comparisons and HTTP behavior

| ID | Confirmed decision |
|---|---|
| D-61 | Use **hybrid payload storage**: smaller bodies inline in YAML, larger/reusable/binary templates in external files; configurable thresholds, substitutions and safety. |
| D-62 | Support type-preserving, structure-aware substitutions for structured payloads plus string-template substitution for text; handle missing values robustly. |
| D-63 | Preserve **raw and normalized** trace differences; detect dynamic UUIDs/timestamps/tokens, explain rules, keep values available for lineage/correlation. |
| D-64 | Support positional (default), key-based and unordered array matching; infer candidates with overrides and never assume ordering irrelevant without evidence. |
| D-65 | Compare both individual repeated request occurrences and grouped logical operations (polling/retries); generate condition-based polling rather than fixed captured counts. |
| D-66 | Attribute API requests to transactions using annotations, initiation/completion times, initiators, dependencies and overrides; preserve ambiguous/background/shared cases. |
| D-67 | Classify HTTP headers/cookies intelligently with include/exclude, dynamic authentication/correlation and application/API/scenario defaults; avoid stale captured tokens. |
| D-68 | Support environment-level base URL substitution, service-specific routing and explicit endpoint overrides, respecting approved API version maps. |
| D-69 | Configurable HTTP caching: **uncached default**, conditional ETag/Last-Modified requests and optional simulated per-session client cache. |
| D-70 | Configurable redirects: automatically follow by default, optionally model explicit 301/302/303/307/308 chains when intermediate responses matter; protect cross-host credentials. |

## Next design question — D-71 (NOT YET ANSWERED)

**Handling third-party API dependencies during load testing:** A Playwright UI trace may include application requests and external payment/analytics or other services. How should the framework handle external API calls?

- **A. Replay all API requests:** Include external requests unless explicitly excluded.
- **B. Exclude external requests:** Generate only approved application requests.
- **C. Configurable dependency handling (recommended):** Real calls, exclusion, simulation/mock, or routing to approved test endpoints. External calls blocked by default until approved.

Important: Backend-to-third-party calls initiated inside the server may not appear in browser traces. Do not assume they are directly captured.

**Resume instruction:** Ask only Design Question 71, obtain the user's choice, then continue the detailed build-spec interview one decision at a time. Do not reinterpret D-71 as answered.

## Notes for implementation planning

- This log documents design choices; measurable acceptance criteria, detailed component contracts, schemas and implementation tasks should be written in the final build specification.
- The shared, tool-independent scenario model should separate business operations, versioned API definitions, data lineage, transactions, workload configuration, code generation and manually maintained extensions.
- Approved release updates must remain incremental and verifiable; generated code must not overwrite custom code.
- JSON storage is the *initial* local persistence and run-artifact choice, not necessarily adequate for concurrent distributed VU runtime writes; use an external adapter when required.
