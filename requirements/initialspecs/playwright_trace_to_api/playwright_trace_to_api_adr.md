# Playwright Trace-to-API Test Automation Framework
## Architecture Decision Records (ADR) — Accepted Decision Register

| Document control | Value |
|---|---|
| Document ID | `ADR-REGISTER-001` |
| Version | 1.0 |
| Date | 2026-10-31 |
| Status | **Accepted design decisions D-01–D-80 only** |
| Linked requirements | `playwright_trace_to_api_main_requirements.md` — REQ-001–REQ-080 |
| Separate open backlog | `playwright_trace_to_api_tbd_decisions.md` — D-81–D-126 (**not approved**) |
| Decision owner | To be assigned |

> **Decision authority:** The **Decision** statement in each ADR is transcribed from the accepted requirements baseline. **Context**, **alternatives**, **rationale**, and **consequences** are explanatory engineering interpretations, not separately approved implementation mandates. If an interpretation conflicts with the accepted requirement, the accepted requirement takes precedence.

### Purpose and maintenance rules

This register is the consolidated architecture decision record for the agreed design of the Playwright trace-to-API conversion framework. Each `ADR-NNN` corresponds one-to-one to decision `D-NN` and requirement `REQ-NNN`. It is intended to explain not only *what* was selected, but also *why* and what trade-offs that creates.

- **Status:** All entries below are **Accepted**. They remain unchanged unless explicitly amended or superseded.
- **Changing a decision:** Add a revision or a new ADR with a link to the superseded ID; update the linked requirement and acceptance tests. Do not silently rewrite an accepted decision.
- **Unresolved topics:** D-81–D-126 belong exclusively to the TBD file. Do not interpret its recommendations or suggested defaults as approvals.
- **Implementation detail:** Schema fields, package choices, exact algorithms and numeric thresholds not explicitly decided remain design tasks, even where an ADR suggests useful controls.

### Additional accepted architectural choice (not assigned a D-number)

**ADR-CORE-001 — TypeScript as the primary framework implementation language**  
**Status:** Accepted (confirmed during the same requirements interview; not separately numbered D-01–D-80)

- **Context/problem:** The converter integrates with Playwright Test (TypeScript), targets k6 first, and needs reusable, typed parsing and generation services. Python is also attractive for specialized analysis.
- **Decision (accepted):** Implement the **core framework in TypeScript**. Permit optional Python-based analysis modules later if a concrete requirement warrants them.
- **Alternatives considered:** Python as the primary implementation language; a mixed-language core from the outset.
- **Design rationale (interpretation):** Reuse the Playwright/JavaScript ecosystem, strong typed module interfaces, and reduce first-phase integration overhead.
- **Consequences / implementation considerations:** Maintain language-neutral schemas and adapter contracts; do not make optional Python functionality a prerequisite for basic trace-to-API conversion.
- **Requirements reference:** Main requirements document control, Section 4 architecture, and the accepted TypeScript-oriented implementation constraints.

This supplemental record documents an explicit accepted choice without renumbering the 80 confirmed D-decisions.

### Summary of major architectural commitments

| Area | Accepted direction | Linked ADRs |
|---|---|---|
| Trace source | Playwright Test ZIP; optional annotation and network sidecars | ADR-001–004, ADR-016 |
| Core and targets | TypeScript implementation; schema-validated YAML; k6 first, Locust later | ADR-005–007, ADR-036–037 |
| Data intelligence | Multi-trace diff, CSV parameterization, correlation, scoped variables, optional persistence | ADR-008–015, ADR-035, ADR-055–057, ADR-062–066 |
| Release maintenance | Versioned shared operations, controlled upgrade, reviewable three-way patch, provenance | ADR-028–033, ADR-038, ADR-053 |
| Test behavior | Business completion, reusable workflows, nesting, validations, negative cases, lifecycle hooks | ADR-018–021, ADR-034, ADR-039–045 |
| Safe execution | Auth and redaction, external traffic off by default, data isolation, workload validity | ADR-020, ADR-046, ADR-071–075, ADR-078–080 |
| Operation | CLI + library API, layered config, optional Copilot, local/Jenkins/Kubernetes execution | ADR-047–052, ADR-076–077 |

---
## A. Capture, core model and test data

### ADR-001 — Optional Playwright annotations

**Status:** Accepted  ·  **Source decision:** D-01  ·  **Requirement:** REQ-001

- **Context/problem:** Some tests can be instrumented, while existing or third-party test suites may be unmodifiable.
- **Decision (accepted):** Support optional Playwright transaction annotations; also process unmodified traces using inference and review.
- **Alternatives considered:** Mandatory annotations; trace-only inference.
- **Design rationale (interpretation):** Keep compatibility with existing tests while raising precision when annotations are available.
- **Consequences / implementation considerations:** Inferred boundaries need confidence and review; annotate critical workflows where practical.
- **Acceptance evidence:** Annotated and unmodified Playwright Test traces both produce scenarios; inferred boundaries are marked.

### ADR-002 — Two ways to mark a transaction

**Status:** Accepted  ·  **Source decision:** D-02  ·  **Requirement:** REQ-002

- **Context/problem:** A logical operation can fit in one callback or span page objects and helper calls.
- **Decision (accepted):** Support both transaction wrappers and explicit start/end methods.
- **Alternatives considered:** Wrapper only; explicit start/end only.
- **Design rationale (interpretation):** Support convenient safe wrappers and flexible boundaries across function calls.
- **Consequences / implementation considerations:** Both APIs must emit an equivalent lifecycle; detect unmatched boundaries.
- **Acceptance evidence:** Wrapper and start/end APIs emit equivalent transaction events; missing end event is reported.

### ADR-003 — JSON sidecar and trace step labels

**Status:** Accepted  ·  **Source decision:** D-03  ·  **Requirement:** REQ-003

- **Context/problem:** Readable labels alone are insufficient for stable machine correlation.
- **Decision (accepted):** Store structured transaction information in a JSON metadata sidecar and add readable Playwright step labels.
- **Alternatives considered:** Sidecar only; labels/trace only.
- **Design rationale (interpretation):** Provide structured identifiers and timing without sacrificing visibility in Trace Viewer.
- **Consequences / implementation considerations:** Synchronize event IDs and timestamps; sidecar schema must be versioned.
- **Acceptance evidence:** Step labels appear in trace and sidecar events share stable identifiers/timestamps.

### ADR-004 — Initial Playwright Test trace ZIP input

**Status:** Accepted  ·  **Source decision:** D-04  ·  **Requirement:** REQ-004

- **Context/problem:** Supporting many trace variants upfront would expand parser complexity.
- **Decision (accepted):** Initially support Playwright Test `trace.zip`; design parser for later HAR / standalone trace support.
- **Alternatives considered:** Standalone Playwright traces first; HAR plus traces immediately.
- **Design rationale (interpretation):** Prioritize the known Playwright Test output and maintain adapter boundaries for later formats.
- **Consequences / implementation considerations:** Additional formats are future work; handle unsupported input explicitly.
- **Acceptance evidence:** Ingest a Playwright Test trace ZIP; unsupported format is reported cleanly.

### ADR-005 — k6 first, Locust later

**Status:** Accepted  ·  **Source decision:** D-05  ·  **Requirement:** REQ-005

- **Context/problem:** Two target runtimes introduce distinct generation and execution constraints.
- **Decision (accepted):** Generate Grafana k6 first, then add Locust through another adapter.
- **Alternatives considered:** Locust first; both simultaneously.
- **Design rationale (interpretation):** Deliver one working vertical slice while keeping the scenario model tool-independent.
- **Consequences / implementation considerations:** The first adapter must not leak k6-specific assumptions into the model.
- **Acceptance evidence:** Generate runnable k6 artifact; Locust remains a separate future adapter.

### ADR-006 — Canonical schema-validated YAML

**Status:** Accepted  ·  **Source decision:** D-06  ·  **Requirement:** REQ-006

- **Context/problem:** Developers need to review and modify scenario definitions without editing generated code.
- **Decision (accepted):** Use YAML as canonical human-editable scenario format, with schema validation; keep internal typed TypeScript model independent of serialization.
- **Alternatives considered:** JSON only; both serializations initially.
- **Design rationale (interpretation):** YAML supports human-readable rules and comments; types remain validated internally.
- **Consequences / implementation considerations:** Automatic updates need comment-preserving edits and schema validation.
- **Acceptance evidence:** Schema-valid YAML round-trips to a typed model; invalid YAML fails with field-specific errors.

### ADR-007 — Separate generated output from custom extensions

**Status:** Accepted  ·  **Source decision:** D-07  ·  **Requirement:** REQ-007

- **Context/problem:** Release regeneration could otherwise erase handwritten business logic.
- **Decision (accepted):** Separate generated k6 code from manually maintained custom TypeScript extensions; YAML is the scenario source of truth.
- **Alternatives considered:** Edit generated source and merge; support mixed editing styles.
- **Design rationale (interpretation):** Protect developer ownership and make generated code disposable.
- **Consequences / implementation considerations:** Explicit extension points are necessary; direct edits to generated artifacts are not durable.
- **Acceptance evidence:** Regenerate a scenario and verify user-owned TypeScript extension files are unchanged.

### ADR-008 — Initial JSON persistence with adapter

**Status:** Accepted  ·  **Source decision:** D-08  ·  **Requirement:** REQ-008

- **Context/problem:** Persistent variables should be optional and work without external infrastructure.
- **Decision (accepted):** Initially store optional persistent variables in JSON files behind a pluggable storage interface; persistence disabled by default.
- **Alternatives considered:** SQLite immediately; external database immediately.
- **Design rationale (interpretation):** Start lightweight, but avoid coupling storage logic to a file format.
- **Consequences / implementation considerations:** Persistence stays off by default; concurrent writes need safe semantics.
- **Acceptance evidence:** Persistence is off by default; explicitly enabled JSON adapter safely saves/loads selected values.

### ADR-009 — Scenario-keyed and shared-pool storage

**Status:** Accepted  ·  **Source decision:** D-09  ·  **Requirement:** REQ-009

- **Context/problem:** Some data belongs to one dataset row, while other results are intentionally reused across workflows.
- **Decision (accepted):** Allow persistence lookup by scenario + test-data row key (default isolation), or explicitly configured shared data pools.
- **Alternatives considered:** Only scenario-row keys; only global pools.
- **Design rationale (interpretation):** Retain safe isolation while enabling approved cross-scenario reuse.
- **Consequences / implementation considerations:** Shared pools need authorization, naming, ownership and collision rules.
- **Acceptance evidence:** Look up by scenario+row key and from authorized shared pool; no unintended cross-scenario leak.

### ADR-010 — Pre/post-run and runtime persistence

**Status:** Accepted  ·  **Source decision:** D-10  ·  **Requirement:** REQ-010

- **Context/problem:** Some variables are reusable between executions; others may need exchange during a run.
- **Decision (accepted):** Support persistence before/after execution and optional runtime reads/writes through an external storage adapter.
- **Alternatives considered:** Pre/post only; runtime-only service.
- **Design rationale (interpretation):** Keep simple file workflows and allow more dynamic orchestration where justified.
- **Consequences / implementation considerations:** k6 VUs cannot assume shared writable local files; runtime storage needs an external adapter.
- **Acceptance evidence:** Pre/post run import/export and optional runtime provider calls use the same storage contract.

### ADR-011 — Configurable CSV allocation policies

**Status:** Accepted  ·  **Source decision:** D-11  ·  **Requirement:** REQ-011

- **Context/problem:** Read-only searches and mutable customer operations require different data reuse semantics.
- **Decision (accepted):** Support unique, sequential, random and shared test-data allocation; default unique where appropriate.
- **Alternatives considered:** Unique-only; shared/rotating-only.
- **Design rationale (interpretation):** Offer unique, sequential, random and shared policies without rewriting scenarios.
- **Consequences / implementation considerations:** Default unique allocation needs tracking and exhaustion handling.
- **Acceptance evidence:** Unique/sequential/random/shared allocation policies yield expected datasets for multiple VUs.

### ADR-012 — Configurable data exhaustion

**Status:** Accepted  ·  **Source decision:** D-12  ·  **Requirement:** REQ-012

- **Context/problem:** Silently recycling test rows may create false failures or invalid workload data.
- **Decision (accepted):** On data exhaustion support fail, cycle, generate; default fail, never silently reuse unique records.
- **Alternatives considered:** Always stop; always generate.
- **Design rationale (interpretation):** Make safety the default while allowing explicit cycling or generation.
- **Consequences / implementation considerations:** Default fail behavior must be visible in diagnostics, not counted as application failure.
- **Acceptance evidence:** On exhaustion: fail is default; cycle and generate work only when configured.

### ADR-013 — Built-in and custom data generators

**Status:** Accepted  ·  **Source decision:** D-13  ·  **Requirement:** REQ-013

- **Context/problem:** Generic UUIDs and dates are common, but business data can have specialized constraints.
- **Decision (accepted):** Provide built-in data generators plus application-specific custom TypeScript generators, tracking reproducibility.
- **Alternatives considered:** Built-ins only; developer functions only.
- **Design rationale (interpretation):** Reduce boilerplate while supporting valid application-specific relationships.
- **Consequences / implementation considerations:** Generated values need provenance and reproducibility controls.
- **Acceptance evidence:** Built-in and custom generators produce valid typed values and retain generation provenance.

## B. Matching, transactions and measurement

### ADR-014 — Intelligent request matching with overrides

**Status:** Accepted  ·  **Source decision:** D-14  ·  **Requirement:** REQ-014

- **Context/problem:** Dynamic paths and changed request order make literal trace comparison brittle.
- **Decision (accepted):** Match API requests intelligently across traces using structural/context/dependency analysis and confidence; permit manual overrides and reusable approved rules.
- **Alternatives considered:** Exact URL/order matching; automatic matching without review.
- **Design rationale (interpretation):** Use context and structural evidence while allowing experts to correct ambiguity.
- **Consequences / implementation considerations:** Persist approved matches; report confidence rather than hiding uncertainty.
- **Acceptance evidence:** Match moved/parameterized endpoints with confidence; manual correction and rule reuse work.

### ADR-015 — Confidence-gated correlation approval

**Status:** Accepted  ·  **Source decision:** D-15  ·  **Requirement:** REQ-015

- **Context/problem:** Not every repeated or changing value proves a dependency.
- **Decision (accepted):** Apply configurable confidence-based automatic correlation acceptance; review uncertain matches and validate through replay.
- **Alternatives considered:** Approve every finding manually; accept every inference automatically.
- **Design rationale (interpretation):** Automate strong evidence without trusting speculative correlations.
- **Consequences / implementation considerations:** Thresholds must be configurable and accepted rules replay-validated.
- **Acceptance evidence:** High-confidence correlation can be auto-approved; ambiguous rule waits for review.

### ADR-016 — Optional enhanced network capture

**Status:** Accepted  ·  **Source decision:** D-16  ·  **Requirement:** REQ-016

- **Context/problem:** A standard trace may omit bodies or authentication details required for replay.
- **Decision (accepted):** Use standard trace as primary input and support optional enhanced network capture for missing data; flag gaps rather than fabricate values.
- **Alternatives considered:** Trace-only limitations; mandatory extra capture.
- **Design rationale (interpretation):** Keep trace-only compatibility and improve fidelity when optional capture exists.
- **Consequences / implementation considerations:** Missing fields must be flagged; never fabricate source requests.
- **Acceptance evidence:** Missing network body flagged; optional capture fills gaps; no invented request values.

### ADR-017 — Hybrid network noise filtering

**Status:** Accepted  ·  **Source decision:** D-17  ·  **Requirement:** REQ-017

- **Context/problem:** Analytics and static assets can obscure business APIs, but some background requests contribute load.
- **Decision (accepted):** Combine intelligent network filtering with configurable inclusion/exclusion rules and overrides; distinguish functional vs load policies.
- **Alternatives considered:** Rules only; heuristic filtering only.
- **Design rationale (interpretation):** Combine classification with auditable rules and separate functional/load inclusion policies.
- **Consequences / implementation considerations:** Uncertain exclusions need review; request dependencies must be considered.
- **Acceptance evidence:** Functional/load filtering profiles classify noise and business requests with explainable overrides.

### ADR-018 — Business-driven transaction completion

**Status:** Accepted  ·  **Source decision:** D-18  ·  **Requirement:** REQ-018

- **Context/problem:** First HTTP success or network-idle can precede true business completion.
- **Decision (accepted):** Preserve observed transaction boundaries and support configurable business completion conditions, including asynchronous/polling status and timeouts.
- **Alternatives considered:** UI boundaries alone; network idle alone.
- **Design rationale (interpretation):** Use explicit outcome conditions while preserving the original UI transaction context.
- **Consequences / implementation considerations:** Polling, status, timeouts and trailing requests need traceable semantics.
- **Acceptance evidence:** Wait for configured completion response/status; timeout and trailing requests are recorded.

### ADR-019 — Basic and business-aware validations

**Status:** Accepted  ·  **Source decision:** D-19  ·  **Requirement:** REQ-019

- **Context/problem:** HTTP success does not guarantee the expected application result.
- **Decision (accepted):** Generate basic HTTP/schema checks and infer business validations where evidence supports them; allow custom assertions/overrides; distinguish observed from expected values.
- **Alternatives considered:** Basic checks only; business inference only.
- **Design rationale (interpretation):** Build dependable basic checks and enrich them with observed assertions and human logic.
- **Consequences / implementation considerations:** Recorded field values are observations, not automatically universal expectations.
- **Acceptance evidence:** Generate protocol/schema checks; business assertions only when supported; override works.

### ADR-020 — Discovered and configurable authentication

**Status:** Accepted  ·  **Source decision:** D-20  ·  **Requirement:** REQ-020

- **Context/problem:** Some captured auth flows replay cleanly; enterprise SSO often needs specialized providers.
- **Decision (accepted):** Discover authentication from traces and support configurable reusable authentication providers, isolated sessions, refresh, secure credentials.
- **Alternatives considered:** Trace replay only; configured providers only.
- **Design rationale (interpretation):** Combine automatic discovery with secure, reusable session provisioning.
- **Consequences / implementation considerations:** Per-VU isolation, refresh and secrets must be handled without replaying captured credentials.
- **Acceptance evidence:** Replay creates independent VU sessions with provider-based credentials and refresh.

### ADR-021 — Configurable API error handling

**Status:** Accepted  ·  **Source decision:** D-21  ·  **Requirement:** REQ-021

- **Context/problem:** Different workflows need fail-fast, bounded retry or expected continuation.
- **Decision (accepted):** Support configurable fail, retry, continue, custom recovery policies; fail fast by default; track retries separately and respect idempotency.
- **Alternatives considered:** Always stop; retry everything.
- **Design rationale (interpretation):** Fail fast by default, but allow explicit policies and recovery hooks.
- **Consequences / implementation considerations:** Log initial failures separately; non-idempotent retries require safeguards.
- **Acceptance evidence:** Fail/retry/continue/custom recovery policies behave per configuration; unsafe retries constrained.

### ADR-022 — Recorded and configurable pacing

**Status:** Accepted  ·  **Source decision:** D-22  ·  **Requirement:** REQ-022

- **Context/problem:** Captured gaps mix automation waits, rendering and true user delay.
- **Decision (accepted):** Derive candidate think times from trace but permit configured pacing/distributions to override; don't conflate automation/browser delay and user think time.
- **Alternatives considered:** Recorded timing only; configured delays only.
- **Design rationale (interpretation):** Use traces for evidence but let workload designers control realistic timing.
- **Consequences / implementation considerations:** Do not include think time in API or business-transaction latency by accident.
- **Acceptance evidence:** Configured think time overrides trace-derived delay; timing metrics distinguish categories.

### ADR-023 — Closed and open workloads

**Status:** Accepted  ·  **Source decision:** D-23  ·  **Requirement:** REQ-023

- **Context/problem:** Concurrency-oriented tests and target-arrival-rate tests model different user behavior.
- **Decision (accepted):** Support both closed/concurrent-VU and open/arrival-rate workloads; workload configuration is separate from scenario logic.
- **Alternatives considered:** VU-only; arrival-rate-only.
- **Design rationale (interpretation):** Keep scenarios reusable across both workload families.
- **Consequences / implementation considerations:** Workload settings must be separate from scenario logic.
- **Acceptance evidence:** Same scenario runs under closed VU and open arrival-rate workloads without source edits.

### ADR-024 — HTTP, business, and external metrics

**Status:** Accepted  ·  **Source decision:** D-24  ·  **Requirement:** REQ-024

- **Context/problem:** Raw request metrics alone obscure multi-call business latency and diagnostics.
- **Decision (accepted):** Capture k6 HTTP metrics and nested business transaction metrics; enable optional Prometheus/InfluxDB/Grafana integration and correlation headers for server traces.
- **Alternatives considered:** k6 built-ins only; business metrics only.
- **Design rationale (interpretation):** Capture both levels and support integration with monitoring and server traces.
- **Consequences / implementation considerations:** Avoid double-counting nested metrics; tags and correlation IDs must be bounded and safe.
- **Acceptance evidence:** HTTP and transaction metrics include logical tags; optional monitoring outputs remain independent.

### ADR-025 — Thresholds and baseline comparisons

**Status:** Accepted  ·  **Source decision:** D-25  ·  **Requirement:** REQ-025

- **Context/problem:** An acceptable absolute latency can still be a regression, and workload differences can distort comparisons.
- **Decision (accepted):** Support absolute performance thresholds and statistically careful baseline comparisons, checking workload/environment comparability; distinct functional/performance verdicts.
- **Alternatives considered:** Fixed thresholds only; historical comparison only.
- **Design rationale (interpretation):** Use complementary criteria and explicit workload/environment comparability checks.
- **Consequences / implementation considerations:** Functional and performance verdicts must remain separate; statistical caution required.
- **Acceptance evidence:** Absolute limits and comparable baseline deltas produce separate verdicts and caveats.

### ADR-026 — Approved and selectable baselines

**Status:** Accepted  ·  **Source decision:** D-26  ·  **Requirement:** REQ-026

- **Context/problem:** Using the latest passing run can silently normalize gradual performance degradation.
- **Decision (accepted):** Support approved, automatically selected and explicitly selected performance baselines; prefer approved reference and never automatically replace it after a passing run.
- **Alternatives considered:** Explicit baseline only; latest passing automatically.
- **Design rationale (interpretation):** Prefer a controlled approved baseline while preserving automated and explicit selection.
- **Consequences / implementation considerations:** Never silently rebaseline; record selection provenance.
- **Acceptance evidence:** Approved baseline wins; automatic/explicit selectors work; no silent approved-baseline replacement.

### ADR-027 — Local JSON results and pluggable backends

**Status:** Accepted  ·  **Source decision:** D-27  ·  **Requirement:** REQ-027

- **Context/problem:** Initial users need standalone operation while larger teams may require centralized history.
- **Decision (accepted):** Store run summaries/baselines initially as local JSON artifacts; provide pluggable storage for external stores and optional detailed metrics.
- **Alternatives considered:** Local-only; external-only.
- **Design rationale (interpretation):** Begin with portable results and allow richer stores behind interfaces.
- **Consequences / implementation considerations:** Statistical analysis may need retained samples or distributions beyond aggregates.
- **Acceptance evidence:** Local JSON results preserve history; pluggable provider contract can be implemented separately.

## C. Change governance and traceability

### ADR-028 — Review-gated and optionally automatic release updates

**Status:** Accepted  ·  **Source decision:** D-28  ·  **Requirement:** REQ-028

- **Context/problem:** Minimal patches can still break a working API scenario when an inference is wrong.
- **Decision (accepted):** Support configurable Phase 3 change approval; manual approval initially by default, optional auto-approval for high-confidence replay-validated changes.
- **Alternatives considered:** Always manual; always automatic.
- **Design rationale (interpretation):** Default to review while permitting trusted validated automation later.
- **Consequences / implementation considerations:** Track approvals, replay evidence and rollback references.
- **Acceptance evidence:** Proposed patch is reviewable; default needs approval; opt-in validated auto-approval works.

### ADR-029 — Three-way YAML merge

**Status:** Accepted  ·  **Source decision:** D-29  ·  **Requirement:** REQ-029

- **Context/problem:** Generated release edits must coexist with developer modifications and comments.
- **Decision (accepted):** Use intelligent three-way merge of generated baseline, manually edited YAML, and proposed update; preserve comments/manual changes and flag conflicts.
- **Alternatives considered:** Generated wins; manual wins unconditionally.
- **Design rationale (interpretation):** Compare baseline, current manual edits and proposed updates to merge safe changes.
- **Consequences / implementation considerations:** Conflicts need explicit resolution and comment-preserving tooling.
- **Acceptance evidence:** Three-way merge retains disjoint edits/comments; conflicting edits require human resolution.

### ADR-030 — Dual source traceability

**Status:** Accepted  ·  **Source decision:** D-30  ·  **Requirement:** REQ-030

- **Context/problem:** A human-readable scenario needs concise provenance while detailed impact analysis needs machine-readable lineage.
- **Decision (accepted):** Include essential provenance in YAML and detailed request/source/transformation mappings in a JSON traceability manifest, using stable logical IDs.
- **Alternatives considered:** Inline provenance only; manifest only.
- **Design rationale (interpretation):** Store navigable references in YAML and detailed mapping in JSON.
- **Consequences / implementation considerations:** Stable IDs and synchronized manifests are required.
- **Acceptance evidence:** YAML source references and JSON provenance manifest map every generated operation to trace evidence.

## D. Shared API architecture and workflow behavior

### ADR-031 — Shared APIs with scenario overrides

**Status:** Accepted  ·  **Source decision:** D-31  ·  **Requirement:** REQ-031

- **Context/problem:** Duplicate API logic across payment and address scenarios increases maintenance costs.
- **Decision (accepted):** Hybrid shared API repository: reuse logical operations across scenarios with scenario-specific parameters, validations and overrides.
- **Alternatives considered:** Copy per scenario; one inflexible shared operation.
- **Design rationale (interpretation):** Share verified logical operations but permit different inputs, assertions and configurations.
- **Consequences / implementation considerations:** Do not deduplicate solely by similar URLs; track consumers.
- **Acceptance evidence:** Two scenarios reference one shared operation but apply different configured overrides.

### ADR-032 — Versioned shared API definitions

**Status:** Accepted  ·  **Source decision:** D-32  ·  **Requirement:** REQ-032

- **Context/problem:** Different application releases may need old and new operation contracts concurrently.
- **Decision (accepted):** Maintain versioned shared API definitions and controlled, replay-validated upgrades of dependent scenarios.
- **Alternatives considered:** Replace with latest only; manual full duplication.
- **Design rationale (interpretation):** Preserve older definitions and validate controlled adoption of new versions.
- **Consequences / implementation considerations:** Repository and compatibility metadata become versioned artifacts.
- **Acceptance evidence:** Older API versions remain usable; upgrading dependent scenarios requires validation.

### ADR-033 — Pinned and release-resolved versions

**Status:** Accepted  ·  **Source decision:** D-33  ·  **Requirement:** REQ-033

- **Context/problem:** Pinned versions maximize reproducibility while release maps reduce manual maintenance.
- **Decision (accepted):** Support exact API version pinning (default) and automatic release-based resolution using validated compatibility mappings.
- **Alternatives considered:** Explicit-only; automatic-only.
- **Design rationale (interpretation):** Support both, with pinning as the safe default.
- **Consequences / implementation considerations:** Resolution must use approved compatibility maps and fail on unknown versions.
- **Acceptance evidence:** Pinned API version is default; release-resolved version requires compatible approved map.

### ADR-034 — Dependency-aware parallel execution

**Status:** Accepted  ·  **Source decision:** D-34  ·  **Requirement:** REQ-034

- **Context/problem:** Browser trace order does not prove every request is sequentially dependent.
- **Decision (accepted):** Infer API request dependencies and safe parallelism with overrides; execute ambiguous dependencies sequentially; support k6 batches.
- **Alternatives considered:** Replay serially always; automatically parallelize everything.
- **Design rationale (interpretation):** Parallelize supported independent calls but fall back to serial order if uncertain.
- **Consequences / implementation considerations:** k6 batches must honor dependencies and required transaction completion.
- **Acceptance evidence:** Independent APIs may batch; ambiguous dependencies remain sequential; manual order override works.

### ADR-035 — Extensible extraction with regex

**Status:** Accepted  ·  **Source decision:** D-35  ·  **Requirement:** REQ-035

- **Context/problem:** Dynamic values appear in JSON, headers, URLs, cookies and text, sometimes transformed.
- **Decision (accepted):** Build extensible, tool-independent extraction/transformation engine, explicitly supporting regular expressions with capture/named groups, plus JSONPath, headers, cookies, URLs and custom TypeScript.
- **Alternatives considered:** Fixed structured extractors; custom code only.
- **Design rationale (interpretation):** Provide a common rule abstraction and first-class regex including named groups.
- **Consequences / implementation considerations:** Validate match count and failures; keep extraction definitions target-tool neutral.
- **Acceptance evidence:** JSONPath/regex including named groups/header/cookie/URL/custom extractors produce correlated values.

### ADR-036 — Reusable operations, workflows, and lightweight scenarios

**Status:** Accepted  ·  **Source decision:** D-36  ·  **Requirement:** REQ-036

- **Context/problem:** The same customer search can be used in Payment and Update Address without copying code.
- **Decision (accepted):** Use hybrid modular code generation: lightweight scenario orchestrators, reusable shared HTTP/correlation/transaction runtime, and reusable API/business functions such as Customer Search across Payment and Update Address scenarios.
- **Alternatives considered:** Fully standalone generated scripts; one opaque generic runner.
- **Design rationale (interpretation):** Maintain composable business modules and common runtime helpers.
- **Consequences / implementation considerations:** Shared-function changes may impact many scenarios; rebuild consumers selectively.
- **Acceptance evidence:** Customer search is generated once and invoked by payment and address scenarios; runtime is shared.

### ADR-037 — Typed contracts plus execution context

**Status:** Accepted  ·  **Source decision:** D-37  ·  **Requirement:** REQ-037

- **Context/problem:** Reusable business functions need explicit inputs, yet correlation and session state span calls.
- **Decision (accepted):** Shared functions expose explicit typed inputs/outputs plus a per-execution context for session, config, correlation and transaction state; no unsafe global cross-VU state.
- **Alternatives considered:** Only arguments/results; shared mutable context only.
- **Design rationale (interpretation):** Use typed business contracts with a controlled per-VU context.
- **Consequences / implementation considerations:** State must not leak between virtual users; functions remain independently testable.
- **Acceptance evidence:** Shared function typed inputs/outputs and per-VU context prevent cross-VU variable leakage.

### ADR-038 — Discovered and explicit reusable workflows

**Status:** Accepted  ·  **Source decision:** D-38  ·  **Requirement:** REQ-038

- **Context/problem:** Multiple traces may represent the same logical function with minor UI differences.
- **Decision (accepted):** Discover reusable business-function candidates automatically and via annotations; developer approval/overrides; stable names and versioning.
- **Alternatives considered:** Manual annotations only; automatic deduplication only.
- **Design rationale (interpretation):** Suggest reuse from evidence and honor explicit domain knowledge.
- **Consequences / implementation considerations:** Developers approve candidates; version and record dependencies.
- **Acceptance evidence:** Cross-trace function candidate discovery supports approve/reject and stable IDs.

### ADR-039 — Nested measured business transactions

**Status:** Accepted  ·  **Source decision:** D-39  ·  **Requirement:** REQ-039

- **Context/problem:** A payment journey may include a separately useful Customer Search operation.
- **Decision (accepted):** Support configurable nested parent/child transactions, inclusive/exclusive timing and separate outcomes, avoiding metric double-counting.
- **Alternatives considered:** Parent timing only; measure all functions automatically.
- **Design rationale (interpretation):** Allow configurable nested measurements and separate status/timing.
- **Consequences / implementation considerations:** Inclusive versus exclusive duration and aggregation rules must be explicit.
- **Acceptance evidence:** Nested parent/child timing and status available, with inclusive/exclusive durations and no double count.

### ADR-040 — Configurable child failure propagation

**Status:** Accepted  ·  **Source decision:** D-40  ·  **Requirement:** REQ-040

- **Context/problem:** A failed required child invalidates its parent, but optional steps can be tolerated.
- **Decision (accepted):** Child failure propagates to parent by default, but support optional operations, fallback and recovery; report direct vs propagated vs skipped outcomes.
- **Alternatives considered:** Always fail parent; never propagate.
- **Design rationale (interpretation):** Default to failure propagation while permitting intentional exceptions and recovery.
- **Consequences / implementation considerations:** Distinguish direct, propagated, recovered and skipped outcomes.
- **Acceptance evidence:** Child failure propagates by default; optional/recovered/skipped statuses are differentiated.

### ADR-041 — Expected positive and negative outcomes

**Status:** Accepted  ·  **Source decision:** D-41  ·  **Requirement:** REQ-041

- **Context/problem:** An intentional HTTP 400 can be correct behavior for a negative test.
- **Decision (accepted):** Infer/define expected positive and negative API outcomes; separate HTTP status metrics, assertion success and business transaction verdict.
- **Alternatives considered:** Explicit expected status only; inference only.
- **Design rationale (interpretation):** Combine evidence from source assertions with explicit expected outcomes.
- **Consequences / implementation considerations:** Separate raw protocol status, assertion verdict and business result.
- **Acceptance evidence:** Expected 4xx passes designated negative test while raw HTTP metrics retain 4xx.

### ADR-042 — Configurable branches, loops and polling

**Status:** Accepted  ·  **Source decision:** D-42  ·  **Requirement:** REQ-042

- **Context/problem:** One trace shows a path, not necessarily all possible business branches.
- **Decision (accepted):** Represent branches, loops and polling in configurable YAML workflow engine with optional custom TypeScript; distinguish observed from inferred paths.
- **Alternatives considered:** Linear replay only; fully inferred control flow.
- **Design rationale (interpretation):** Represent observed and approved logic in YAML with TypeScript escape hatches.
- **Consequences / implementation considerations:** Unobserved branches need validation; bound loops and polling.
- **Acceptance evidence:** Branch/polling scenario supports bounded conditions; observed and inferred branches are identified.

### ADR-043 — Multi-level setup and cleanup hooks

**Status:** Accepted  ·  **Source decision:** D-43  ·  **Requirement:** REQ-043

- **Context/problem:** Shared test data, per-user login and transaction prerequisites have different lifetimes.
- **Decision (accepted):** Support setup/cleanup hooks at run, virtual-user/session, iteration and transaction levels; exclude from measured business time by default.
- **Alternatives considered:** Per-scenario hooks only; per-test-run hooks only.
- **Design rationale (interpretation):** Support lifecycle hooks at each relevant scope.
- **Consequences / implementation considerations:** Exclude setup/cleanup from measured business timings unless configured; cleanup after failures where possible.
- **Acceptance evidence:** Run/VU/iteration/transaction setup/cleanup execute in order; cleanup attempted on failure.

### ADR-044 — Response and business-state equivalence

**Status:** Accepted  ·  **Source decision:** D-44  ·  **Requirement:** REQ-044

- **Context/problem:** A successful API response might not prove the UI-visible business outcome occurred.
- **Decision (accepted):** Verify UI-to-API equivalence through both response assertions and final business-state checks; report verified, inferred and unverified outcomes.
- **Alternatives considered:** Response assertions only; state checks only.
- **Design rationale (interpretation):** Verify both immediate responses and final persisted business outcome.
- **Consequences / implementation considerations:** Trace which claims are verified, inferred or unverified.
- **Acceptance evidence:** Generated API test verifies final business state; equivalence report marks evidence levels.

### ADR-045 — Configurable UI/API replay isolation

**Status:** Accepted  ·  **Source decision:** D-45  ·  **Requirement:** REQ-045

- **Context/problem:** Executing UI and generated API flows with identical data in one environment can produce side effects.
- **Decision (accepted):** Support same environment with isolated equivalent data (default) or separate equivalent environments with identical data, plus cleanup and safety controls.
- **Alternatives considered:** Same environment only; separate environments only.
- **Design rationale (interpretation):** Support equivalent-but-distinct data or isolated environments as appropriate.
- **Consequences / implementation considerations:** Normalize IDs and timestamps; guard destructive operations and clean up safely.
- **Acceptance evidence:** Both isolated-data same-env and isolated-env strategies run safely without duplicate conflicts.

## E. Security, configuration, AI and interfaces

### ADR-046 — Automated plus configurable sensitive-data protection

**Status:** Accepted  ·  **Source decision:** D-46  ·  **Requirement:** REQ-046

- **Context/problem:** Captured traffic may include credentials and customer information in many artifact types.
- **Decision (accepted):** Automatic sensitive-data detection plus configurable path/regex rules/manual overrides; redact or use runtime secret references in all artifacts; secure defaults.
- **Alternatives considered:** Rules-only detection; automated detection only.
- **Design rationale (interpretation):** Layer automated detection, domain-specific rules and redacted runtime references.
- **Consequences / implementation considerations:** Sanitize intermediate artifacts, reports, persistence and generated code.
- **Acceptance evidence:** Tokens/PII are redacted in inputs, temp artifacts, reports and output; secret refs resolve at runtime.

### ADR-047 — CLI over reusable TypeScript API

**Status:** Accepted  ·  **Source decision:** D-47  ·  **Requirement:** REQ-047

- **Context/problem:** Developers, pipelines and other software consumers need the same conversion features.
- **Decision (accepted):** Provide both CLI and reusable TypeScript API with shared implementation, structured output, exit codes and CI automation support.
- **Alternatives considered:** CLI only; library API only.
- **Design rationale (interpretation):** Expose one implementation through both programmatic and command-line entry points.
- **Consequences / implementation considerations:** Use structured output, stable exit codes and noninteractive operation.
- **Acceptance evidence:** CLI and TypeScript API produce equivalent analysis and machine-readable status/exit results.

### ADR-048 — Layered configuration sources

**Status:** Accepted  ·  **Source decision:** D-48  ·  **Requirement:** REQ-048

- **Context/problem:** Multiple applications and environments need shared defaults and overrides.
- **Decision (accepted):** Layered YAML configuration: common base, environment-specific, optional local overrides, OS environment and CLI; validate and mask secrets.
- **Alternatives considered:** Single YAML; common plus environment YAML only.
- **Design rationale (interpretation):** Separate common/env/local/runtime settings with validation and secret masking.
- **Consequences / implementation considerations:** Ambiguous overlaps require explicit precedence and traceable effective values.
- **Acceptance evidence:** Common/env/local/OS/CLI layers resolve correctly, validate schema, and mask secrets.

### ADR-049 — OS environment overrides take priority

**Status:** Accepted  ·  **Source decision:** D-49  ·  **Requirement:** REQ-049

- **Context/problem:** CI and Kubernetes deployments need to inject controlled values without file edits.
- **Decision (accepted):** Configuration precedence: OS environment > CLI > local override > environment YAML > common YAML.
- **Alternatives considered:** CLI highest; project-configured precedence.
- **Design rationale (interpretation):** Adopt a fixed priority: OS environment, CLI, local, env YAML, base YAML.
- **Consequences / implementation considerations:** Document effective source for each setting and prevent leaking secrets.
- **Acceptance evidence:** OS environment wins over CLI, then local, env-specific and base config in precedence tests.

### ADR-050 — Deterministic engine with optional AI

**Status:** Accepted  ·  **Source decision:** D-50  ·  **Requirement:** REQ-050

- **Context/problem:** Trace comparison must remain explainable and usable without model access.
- **Decision (accepted):** Use deterministic analysis as foundation and optional AI/LLM-assisted interpretation; AI disabled by default and all recommendations validated.
- **Alternatives considered:** Rules-only permanently; AI as primary engine.
- **Design rationale (interpretation):** Use reproducible rules by default, AI only for difficult interpretations.
- **Consequences / implementation considerations:** AI stays disabled unless configured; proposed findings require evidence and validation.
- **Acceptance evidence:** Deterministic engine works offline with AI off; AI assistance is optional and reviewable.

### ADR-051 — Copilot for development and optional runtime analysis

**Status:** Accepted  ·  **Source decision:** D-51  ·  **Requirement:** REQ-051

- **Context/problem:** Developers want the same AI assistant to assist coding and complex trace interpretation.
- **Decision (accepted):** Use GitHub Copilot both for developing the framework and programmatic AI-assisted analysis (through a supported integration); retain optional provider abstraction.
- **Alternatives considered:** Development-only AI; another fixed AI provider.
- **Design rationale (interpretation):** Prefer GitHub Copilot for both roles while retaining a provider boundary.
- **Consequences / implementation considerations:** Programmatic integration is subject to supported SDK/permissions; core must not depend on availability.
- **Acceptance evidence:** Copilot can support development and, when enabled/configured, be invoked via a provider adapter.

### ADR-052 — On-demand and automatic Copilot invocation

**Status:** Accepted  ·  **Source decision:** D-52  ·  **Requirement:** REQ-052

- **Context/problem:** Some analysis benefits from an explicit developer request; low-confidence cases can also be routed automatically.
- **Decision (accepted):** Support on-demand Copilot analysis (initial default) plus configurable automatic invocation for uncertain findings; send sanitized evidence; never call per load VU.
- **Alternatives considered:** Manual invocations only; always auto-invoke when enabled.
- **Design rationale (interpretation):** Support both, with on-demand use as the initial default.
- **Consequences / implementation considerations:** Sanitize inputs; never invoke model calls per k6 VU iteration; record provenance.
- **Acceptance evidence:** On-demand default sends sanitized evidence; optional threshold-triggered AI calls never run in load VUs.

### ADR-053 — CLI review first and web UI later

**Status:** Accepted  ·  **Source decision:** D-53  ·  **Requirement:** REQ-053

- **Context/problem:** Reviewing suggested mappings and release patches needs an approval workflow, not necessarily a full web app initially.
- **Decision (accepted):** Implement CLI/report/Git-diff review first; add web review UI later through same approval engine; audit review decisions.
- **Alternatives considered:** CLI/reports permanently; web UI immediately.
- **Design rationale (interpretation):** Implement reusable review services and immediate CLI/Git-compatible workflow.
- **Consequences / implementation considerations:** Add browser UI later without changing approval semantics; keep audit trail.
- **Acceptance evidence:** CLI review/report/Git diff route uses shared approval logic; later UI has no separate decision engine.

### ADR-054 — Single and batch trace ingestion

**Status:** Accepted  ·  **Source decision:** D-54  ·  **Requirement:** REQ-054

- **Context/problem:** One test needs a fast conversion path, while multiple traces expose shared functions.
- **Decision (accepted):** Support single trace and batch conversion; discover shared operations across traces and incrementally update repository without overwriting approved output.
- **Alternatives considered:** Single-trace only; batch-only.
- **Design rationale (interpretation):** Support one-at-a-time development and efficient cross-scenario batch discovery.
- **Consequences / implementation considerations:** Batch errors must be isolated; preserve approved outputs on incremental updates.
- **Acceptance evidence:** Single and multi-trace conversion work; batch reuse discovery does not overwrite approved scenarios.

## F. Differential analysis, formats and HTTP fidelity

### ADR-055 — Explicit and inferred logical test identity

**Status:** Accepted  ·  **Source decision:** D-55  ·  **Requirement:** REQ-055

- **Context/problem:** File names and test titles can change across refactors and releases.
- **Decision (accepted):** Prefer explicit stable logical test, release, execution and dataset IDs for trace pairing; automatic matching fallback and manual correction.
- **Alternatives considered:** Mandatory metadata only; heuristic pairing only.
- **Design rationale (interpretation):** Prefer stable explicit identifiers with best-effort fallback and manual review.
- **Consequences / implementation considerations:** Reject ambiguous cross-test pairing; retain release, execution and data provenance.
- **Acceptance evidence:** Stable IDs pair traces across refactors; fallback matching flags ambiguity for review.

### ADR-056 — Two or more traces for differential analysis

**Status:** Accepted  ·  **Source decision:** D-56  ·  **Requirement:** REQ-056

- **Context/problem:** Two runs are the smallest meaningful comparison, while more runs improve inference.
- **Decision (accepted):** Phase 2 handles two or more traces; implement pairwise analysis first, extend to multi-run confidence analysis.
- **Alternatives considered:** Exactly two only; require three or more.
- **Design rationale (interpretation):** Implement pairwise first without limiting the model to exactly two.
- **Consequences / implementation considerations:** Evidence from additional runs can raise confidence but cannot prove all dependencies.
- **Acceptance evidence:** Two-trace analysis works; additional traces can add evidence without changing core contracts.

### ADR-057 — Explicit and inferred input identification

**Status:** Accepted  ·  **Source decision:** D-57  ·  **Requirement:** REQ-057

- **Context/problem:** Intentional input changes can resemble server-generated IDs when original data is missing.
- **Decision (accepted):** Prefer explicit CSV/JSON/execution input metadata, also discover input candidates from traces; distinguish input from generated values.
- **Alternatives considered:** Metadata required; inference only.
- **Design rationale (interpretation):** Favor known inputs but discover extra candidates from UI and HTTP evidence.
- **Consequences / implementation considerations:** Classify provenance and flag ambiguous values before parameterization.
- **Acceptance evidence:** Explicit input metadata is preferred; additional inferred inputs are labeled and differentiated.

### ADR-058 — Optional API specifications

**Status:** Accepted  ·  **Source decision:** D-58  ·  **Requirement:** REQ-058

- **Context/problem:** Third-party systems may have no OpenAPI document, while some applications expose useful contracts.
- **Decision (accepted):** Support optional OpenAPI/Swagger specs to improve accuracy; trace-first processing remains viable without code/specs.
- **Alternatives considered:** Trace-only forever; require specs.
- **Design rationale (interpretation):** Keep capture-driven conversion viable and enrich it where schemas exist.
- **Consequences / implementation considerations:** Separate observed behavior from spec-only claims; avoid source-code dependency.
- **Acceptance evidence:** Conversion runs without API specs; optional OpenAPI improves validation when provided.

### ADR-059 — Protocol adapter architecture

**Status:** Accepted  ·  **Source decision:** D-59  ·  **Requirement:** REQ-059

- **Context/problem:** HTTP and GraphQL dominate initial scope, but streaming and RPC may follow.
- **Decision (accepted):** Extensible protocols: REST/HTTP and GraphQL initially, later WebSocket/SSE/gRPC via dedicated adapters and suitable capture support.
- **Alternatives considered:** HTTP-only permanently; implement all protocols immediately.
- **Design rationale (interpretation):** Deliver REST and GraphQL first, with extension points for later protocols.
- **Consequences / implementation considerations:** Trace completeness and target runtime capabilities must be checked per protocol.
- **Acceptance evidence:** HTTP/REST and GraphQL supported initially; unsupported protocols identified for future adapters.

### ADR-060 — Common payload formats immediately

**Status:** Accepted  ·  **Source decision:** D-60  ·  **Requirement:** REQ-060

- **Context/problem:** Enterprise applications use XML, multipart forms and URL encoding as well as JSON.
- **Decision (accepted):** Support JSON, XML, URL-encoded forms, multipart form-data and plain text from the beginning, plus HTTP GraphQL payloads; field-aware extraction/diff.
- **Alternatives considered:** JSON only first; generic format-plugin system first.
- **Design rationale (interpretation):** Support common data types early so conversion is useful across applications.
- **Consequences / implementation considerations:** More parsers and security handling are required in Phase 1; binary bodies may be incomplete.
- **Acceptance evidence:** JSON/XML/urlencoded/multipart/plain-text payloads can be parsed and re-emitted for supported cases.

### ADR-061 — Inline and external payload fixtures

**Status:** Accepted  ·  **Source decision:** D-61  ·  **Requirement:** REQ-061

- **Context/problem:** Large request bodies make YAML hard to review, but tiny bodies are clearer inline.
- **Decision (accepted):** Use hybrid payload storage: smaller bodies inline in YAML, larger/reusable/binary templates in external files; configurable thresholds, substitutions and safety.
- **Alternatives considered:** Inline everything; externalize everything.
- **Design rationale (interpretation):** Choose storage by size and reuse, with explicit overrides.
- **Consequences / implementation considerations:** Track content types, missing files, variable substitution and secret handling.
- **Acceptance evidence:** Small payload inline, large or shared payload external; overrides and missing-file errors tested.

### ADR-062 — Typed and string templating

**Status:** Accepted  ·  **Source decision:** D-62  ·  **Requirement:** REQ-062

- **Context/problem:** Naive text substitution can corrupt JSON numbers/booleans or form encodings.
- **Decision (accepted):** Support type-preserving, structure-aware substitutions for structured payloads plus string-template substitution for text; handle missing values robustly.
- **Alternatives considered:** String replacement only; structured substitution only.
- **Design rationale (interpretation):** Use type-aware edits for structured payloads and text templates where appropriate.
- **Consequences / implementation considerations:** Specify null, optional and missing-variable behavior; validate final payload.
- **Acceptance evidence:** Typed JSON/XML/form substitutions maintain types; text templates interpolate; missing required value fails.

### ADR-063 — Raw and normalized trace comparisons

**Status:** Accepted  ·  **Source decision:** D-63  ·  **Requirement:** REQ-063

- **Context/problem:** UUIDs and timestamps change without necessarily indicating release differences.
- **Decision (accepted):** Preserve raw and normalized trace differences; detect dynamic UUIDs/timestamps/tokens, explain rules, keep values available for lineage/correlation.
- **Alternatives considered:** Exact diff only; automatic ignore/normalization only.
- **Design rationale (interpretation):** Preserve forensic raw differences while surfacing normalized semantic changes.
- **Consequences / implementation considerations:** Never discard correlation values just because they are dynamic; record rules.
- **Acceptance evidence:** Raw differences preserved; normalized view suppresses explained dynamic noise without discarding lineage.

### ADR-064 — Selectable array matching

**Status:** Accepted  ·  **Source decision:** D-64  ·  **Requirement:** REQ-064

- **Context/problem:** Array order matters for some APIs but not for unordered result sets.
- **Decision (accepted):** Support positional (default), key-based and unordered array matching; infer candidates with overrides and never assume ordering irrelevant without evidence.
- **Alternatives considered:** Index-only; always infer unordered/key match.
- **Design rationale (interpretation):** Default to order-sensitive comparison, with key or unordered modes when justified.
- **Consequences / implementation considerations:** Require evidence or approval before ignoring ordering; stable-key selection may be difficult.
- **Acceptance evidence:** Array positional/key-based/unordered strategies produce correct diffs; order relevant by default.

### ADR-065 — Occurrence and logical repeated-request views

**Status:** Accepted  ·  **Source decision:** D-65  ·  **Requirement:** REQ-065

- **Context/problem:** Polling/retries vary in count across runs without changing business semantics.
- **Decision (accepted):** Compare both individual repeated request occurrences and grouped logical operations (polling/retries); generate condition-based polling rather than fixed captured counts.
- **Alternatives considered:** Match raw calls only; collapse everything into logical calls.
- **Design rationale (interpretation):** Keep fine-grained evidence alongside recognized higher-level operations.
- **Consequences / implementation considerations:** Generate condition-driven polling rather than fixed recorded repetition counts.
- **Acceptance evidence:** Poll counts vary across traces but map to one logical polling operation with condition-based replay.

### ADR-066 — Hybrid request-to-transaction attribution

**Status:** Accepted  ·  **Source decision:** D-66  ·  **Requirement:** REQ-066

- **Context/problem:** Async requests can overlap step boundaries; timestamps alone are insufficient.
- **Decision (accepted):** Attribute API requests to transactions using annotations, initiation/completion times, initiators, dependencies and overrides; preserve ambiguous/background/shared cases.
- **Alternatives considered:** Active-window timestamp only; dependency analysis only.
- **Design rationale (interpretation):** Combine annotations, initiator evidence, dependency graph and timing.
- **Consequences / implementation considerations:** Support shared/background/ambiguous classification with confidence and overrides.
- **Acceptance evidence:** Outliving/background/shared API calls are attributed with timeline and confidence, not by end time alone.

### ADR-067 — Classified HTTP headers and cookies

**Status:** Accepted  ·  **Source decision:** D-67  ·  **Requirement:** REQ-067

- **Context/problem:** Captured browser headers may be stale, browser-only or sensitive.
- **Decision (accepted):** Classify HTTP headers/cookies intelligently with include/exclude, dynamic authentication/correlation and application/API/scenario defaults; avoid stale captured tokens.
- **Alternatives considered:** Replay most captured headers; automatic classification without overrides.
- **Design rationale (interpretation):** Generate essential runtime headers while excluding inappropriate captured ones.
- **Consequences / implementation considerations:** Maintain scoped policy definitions; never replay captured secrets uncritically.
- **Acceptance evidence:** Stale cookies/auth headers excluded or replaced; app-level/API-level/scenario-level rules work.

### ADR-068 — Base URL and service-specific endpoint resolution

**Status:** Accepted  ·  **Source decision:** D-68  ·  **Requirement:** REQ-068

- **Context/problem:** Recorded QA hosts differ from performance environments and different APIs may use different services.
- **Decision (accepted):** Support environment-level base URL substitution, service-specific routing and explicit endpoint overrides, respecting approved API version maps.
- **Alternatives considered:** Hostname substitution only; full explicit map only.
- **Design rationale (interpretation):** Combine simple environment routing with targeted overrides.
- **Consequences / implementation considerations:** Do not change API versions silently or violate pinned compatibility.
- **Acceptance evidence:** One scenario runs in two environments with approved routing and no silent version changes.

### ADR-069 — Configurable caching emulation

**Status:** Accepted  ·  **Source decision:** D-69  ·  **Requirement:** REQ-069

- **Context/problem:** Browser caching reduces observed network traffic; direct API tests otherwise over-call.
- **Decision (accepted):** Configurable HTTP caching: uncached default, conditional ETag/Last-Modified requests and optional simulated per-session client cache.
- **Alternatives considered:** Ignore caching entirely; always simulate captured cache.
- **Design rationale (interpretation):** Default to uncached direct load while supporting conditional requests or simulation.
- **Consequences / implementation considerations:** State assumptions and missing cache evidence; distinguish 304 and skipped requests.
- **Acceptance evidence:** Uncached default; conditional 304 flow and opt-in VU cache simulation supported.

### ADR-070 — Automatic and explicit redirect options

**Status:** Accepted  ·  **Source decision:** D-70  ·  **Requirement:** REQ-070

- **Context/problem:** Redirect chains may transport cookies/tokens or alter methods.
- **Decision (accepted):** Configurable redirects: automatically follow by default, optionally model explicit 301/302/303/307/308 chains when intermediate responses matter; protect cross-host credentials.
- **Alternatives considered:** Always auto-follow; always model each hop.
- **Design rationale (interpretation):** Keep routine redirects simple while exposing intermediate responses when needed.
- **Consequences / implementation considerations:** Protect auth headers across hosts and preserve chain provenance.
- **Acceptance evidence:** Automatic redirects work; explicit redirect chains preserve intermediates and cross-host secret protections.

## G. Workload composition, execution and results

### ADR-071 — Third-party traffic blocked by default

**Status:** Accepted  ·  **Source decision:** D-71  ·  **Requirement:** REQ-071

- **Context/problem:** External services may be chargeable, production-only or unsafe to load.
- **Decision (accepted):** Handle external/third-party requests through configurable exclude, approved live replay, mock/simulation, or test-endpoint routing. Default: do not replay external requests; require explicit authorization for live calls, especially under load.
- **Alternatives considered:** Replay every observed call; exclude every external call unconditionally.
- **Design rationale (interpretation):** Allow explicit safe routing/mocking/replay choices without accidental external load.
- **Consequences / implementation considerations:** Live third-party replay needs explicit allowlisting and authorization; report impacts of exclusion.
- **Acceptance evidence:** External requests are never replayed by default; test routing/mock/allowlisted calls are explicit.

### ADR-072 — Independent and combined multi-scenario workloads

**Status:** Accepted  ·  **Source decision:** D-72  ·  **Requirement:** REQ-072

- **Context/problem:** A test program may need standalone response profiling and mixed production-like traffic.
- **Decision (accepted):** Support independent and combined multi-scenario k6 workloads; configure scenario weights, dedicated VU allocations and arrival rates outside scenario code; distinguish share of iterations from share of VUs.
- **Alternatives considered:** Standalone scenarios only; combined workload only.
- **Design rationale (interpretation):** Support both via external workload configuration.
- **Consequences / implementation considerations:** Distinguish VU shares from iteration/arrival shares; retain per-scenario metrics.
- **Acceptance evidence:** Scenarios run independently and in combined mix; achieved iteration mix is measurable.

### ADR-073 — Independent scenarios and composed user journeys

**Status:** Accepted  ·  **Source decision:** D-73  ·  **Requirement:** REQ-073

- **Context/problem:** Real users can chain search, payment and update operations in one authenticated session.
- **Decision (accepted):** Support independent scenario sessions (default) and explicitly composed multi-step user journeys sharing typed data, authentication, and correlation state within one logical VU/session; no implicit state transfer between separate k6 scenarios.
- **Alternatives considered:** Independent only; always share context across scenarios.
- **Design rationale (interpretation):** Keep independent runs as default and compose explicit journeys where required.
- **Consequences / implementation considerations:** State sharing belongs within one VU/journey or approved shared persistence, not implicit cross-scenario memory.
- **Acceptance evidence:** Composed journey shares within VU only; independent k6 scenarios do not assume memory sharing.

### ADR-074 — Isolated, shared or reserved records

**Status:** Accepted  ·  **Source decision:** D-74  ·  **Requirement:** REQ-074

- **Context/problem:** Concurrent modifications can conflict, but purposeful contention is a valid test objective.
- **Decision (accepted):** Support configurable data coordination: isolated (default), intentionally shared, or exclusively reserved records; handle concurrent VUs safely.
- **Alternatives considered:** Unique data only; centralized locking always.
- **Design rationale (interpretation):** Allow test designers to choose isolation, contention or exclusive reservations.
- **Consequences / implementation considerations:** A central coordinator may be necessary for distributed reservations.
- **Acceptance evidence:** Isolated, shared and reserved data modes behave as configured under concurrent access.

### ADR-075 — Preallocated and runtime test-data reservations

**Status:** Accepted  ·  **Source decision:** D-75  ·  **Requirement:** REQ-075

- **Context/problem:** Static partitioning is inexpensive; runtime reservation is needed for dynamic pools.
- **Decision (accepted):** Support both preallocated data partitions (initial default) and optional pluggable runtime reservation service for distributed dynamic allocation, including lease expiry, recovery and conflict checks.
- **Alternatives considered:** Preallocate only; reservation service for all tests.
- **Design rationale (interpretation):** Begin with partitioning and add coordinator when use cases justify it.
- **Consequences / implementation considerations:** Leases, recovery, conflicts and coordination overhead need explicit implementation.
- **Acceptance evidence:** Preallocated partitions avoid overlap; external reservation adapter supports lease failure/release.

### ADR-076 — Modular TypeScript plus bundled k6 artifacts

**Status:** Accepted  ·  **Source decision:** D-76  ·  **Requirement:** REQ-076

- **Context/problem:** Source-level reuse and reproducible deployment are different concerns.
- **Decision (accepted):** Maintain modular, reusable TypeScript source and generate bundled, versioned k6 artifacts for distribution; check build compatibility and rebuild only affected scenarios.
- **Alternatives considered:** Modules only; bundles only.
- **Design rationale (interpretation):** Keep shared source maintainable and deliver versioned execution bundles.
- **Consequences / implementation considerations:** Build compatibility checks and dependency graph are required for selective rebuilds.
- **Acceptance evidence:** Modules and immutable bundles build; manifest records dependencies; unrelated bundle unaffected by change.

### ADR-077 — Local, Jenkins and Kubernetes execution

**Status:** Accepted  ·  **Source decision:** D-77  ·  **Requirement:** REQ-077

- **Context/problem:** Developers run a single script, while large tests require scheduled and distributed execution.
- **Decision (accepted):** Support execution using local k6 CLI, Jenkins, and containerized/Kubernetes environments through adapters, keeping infrastructure separate from scenario logic.
- **Alternatives considered:** Local only; container-only.
- **Design rationale (interpretation):** Keep execution environments behind adapters so scenarios remain portable.
- **Consequences / implementation considerations:** Record run IDs and normalize results across adapters.
- **Acceptance evidence:** Local/Jenkins/Kubernetes adapters can launch same versioned bundle with common run identity.

### ADR-078 — Aggregate and per-pod results

**Status:** Accepted  ·  **Source decision:** D-78  ·  **Requirement:** REQ-078

- **Context/problem:** Distributed runs need one reliable verdict while retaining diagnostics for uneven generators.
- **Decision (accepted):** Produce one consolidated result for distributed k6 executions while retaining per-pod metrics/logs/diagnostics, common run ID, completeness detection, and mathematically valid aggregate percentiles.
- **Alternatives considered:** Per-pod only; central summary only.
- **Design rationale (interpretation):** Keep both consolidated analysis and local troubleshooting data.
- **Consequences / implementation considerations:** Merge percentiles from valid samples/distributions; detect missing pods.
- **Acceptance evidence:** Consolidated result retains pod diagnostics; missing pods flagged; percentile math is valid.

### ADR-079 — Configurable load-generator failure response

**Status:** Accepted  ·  **Source decision:** D-79  ·  **Requirement:** REQ-079

- **Context/problem:** Generator crashes reduce delivered load and can invalidate results.
- **Decision (accepted):** Configure load-generator failure handling as stop (default when load cannot be maintained), continue with degraded run, or attempt recovery; distinguish application from generator failure and do not PASS an invalid run.
- **Alternatives considered:** Always abort; always continue degraded.
- **Design rationale (interpretation):** Support stop/continue/recover with fail-fast default when required load is lost.
- **Consequences / implementation considerations:** Mark degraded/invalid runs and avoid conflating generator and application failures.
- **Acceptance evidence:** Generator failure stop/continue/recover policies report degraded/invalid status appropriately.

### ADR-080 — Workload validity gates

**Status:** Accepted  ·  **Source decision:** D-80  ·  **Requirement:** REQ-080

- **Context/problem:** Good response time under insufficient actual load does not prove performance compliance.
- **Decision (accepted):** Define configurable workload validity gates for achieved rates, concurrency, duration and scenario mix; report independent functional, performance and workload-validity verdicts, with overall PASS only if required gates pass.
- **Alternatives considered:** Basic workload checks only; strict hardcoded rules.
- **Design rationale (interpretation):** Use configurable validity criteria separate from functional and performance criteria.
- **Consequences / implementation considerations:** An under-delivered workload cannot be reported as an overall PASS.
- **Acceptance evidence:** Under-delivered workload is INVALID even with acceptable response times; verdicts remain separate.

---

## Traceability and follow-up

Each approved record maps directly to its detailed requirement: `ADR-001 ↔ D-01 ↔ REQ-001` through `ADR-080 ↔ D-80 ↔ REQ-080`. Use the main requirements specification for executable acceptance cases and the compliance matrix. This ADR document is the reasoning/history companion; it does not replace the requirements specification.

**Not accepted here:** D-81–D-126 (load generator monitoring and other remaining execution/analysis/operations decisions). Their status is **TBD** in `playwright_trace_to_api_tbd_decisions.md`.

**Future ADR record template:**

```markdown
### ADR-NNN — Short title
**Status:** Proposed / Accepted / Superseded
**Related requirement:** REQ-NNN
- Context/problem: ...
- Decision: ...
- Alternatives considered: ...
- Rationale: ...
- Consequences: ...
- Acceptance evidence: ...
- Supersedes / superseded by: ...
```

**End of accepted ADR register (D-01–D-80).**
