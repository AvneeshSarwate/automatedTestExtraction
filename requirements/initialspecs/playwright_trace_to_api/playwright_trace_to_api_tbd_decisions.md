# Playwright Trace-to-API Test Framework

## To-Be-Decided (TBD) — Execution, Measurement, Analysis and Operations

**Status:** OPEN DECISIONS ONLY — recommendations are **not approved requirements**  
**Prepared:** 2026-10-31  
**Decision checkpoint:** **D-01 through D-80 are confirmed** in the design discussion.  
**First pending question:** **D-81 — Load generator resource monitoring**.  
**Purpose:** Park execution and analysis design questions so the team can finish the core build specification without losing these issues. Resolve them later **one question at a time**.

### How to use this file

- Each `D-xx` entry is an **open question**. Its **recommendation is a proposal, not an accepted choice**.
- **P0** = decide before implementing the affected area; **P1** = decide before full production/CI usage; **P2** = advanced enhancement that can be postponed.
- Proposed defaults are chosen to be conservative and practical for an initial implementation; they can be changed during the decision interview.
- The questions below refine (do **not** overturn) confirmed decisions D-01–D-80, including both k6 workload models, independent/composed scenarios, pluggable storage, distributed metrics, run validity and configurable infrastructure failure handling.
- This is the **current known backlog**. Additional questions may arise when prototypes and acceptance tests expose new constraints.

---

## A. Execution model, workload profiles and safeguards

### D-81 — Load generator resource monitoring **[P0]**
**Question:** What generator-level health information must be collected, and should it influence test validity?  
**Options:** A. k6-level metrics only; B. CPU/memory/network/Kubernetes metrics only; C. Both with configurable saturation/validity thresholds.  
**Recommendation:** **C.** Collect pod/node CPU, memory, throttling, OOM, network and k6 executor metrics, retaining per-generator and aggregated views. Use sustained thresholds rather than treating one spike as failure.  
**Proposed default:** Monitor all available signals, warn on insufficient observability; define explicit validity gates before production performance certification.

### D-82 — Generator saturation thresholds **[P0]**
**Question:** Which resource limits and duration rules mean a generator is saturated enough to invalidate results?  
**Options:** A. Fixed universal thresholds; B. Application/test-specific thresholds; C. Conservative starter limits with configurable per-environment overrides.  
**Recommendation:** **C.** Evaluate sustained CPU throttling, memory pressure, lost arrivals and dropped iterations together rather than CPU utilization alone.  
**Proposed default:** Report *suspected generator bottleneck* until thresholds have been calibrated; never claim an application performance PASS for an invalid workload.

### D-83 — Workload stage definitions **[P0]**
**Question:** How should warm-up, ramp-up, steady state, stress and ramp-down intervals be specified and analyzed?  
**Options:** A. Fixed stage sequence; B. Every test defines stages manually; C. Reusable workload profiles with overrides.  
**Recommendation:** **C.** Keep profiles outside generated business scenarios; tag all intervals so measurements can be segmented.  
**Proposed default:** Separate ramp-up/warm-up results from the primary steady-state baseline comparison, unless the test objective explicitly includes them.

### D-84 — Adaptive versus fixed workload during a run **[P2]**
**Question:** May the controller automatically change VUs/arrival rate to achieve a target throughput?  
**Options:** A. Never adapt; B. Always adapt; C. Fixed profile by default with optional controlled adaptive mode.  
**Recommendation:** **C.** Automatic changes can invalidate comparisons unless targets and changes are recorded.  
**Proposed default:** Fixed, reproducible workloads; adaptive execution explicitly opt-in.

### D-85 — HTTP transport and connection settings **[P1]**
**Question:** How should keep-alive, connection reuse, HTTP versions, TLS, DNS, redirects and proxies be configured?  
**Options:** A. Use k6 defaults only; B. Reconstruct browser transport exactly; C. Use explicit transport profiles with k6-safe defaults and trace-derived suggestions.  
**Recommendation:** **C.** Avoid blindly copying browser-only transport behavior; document differences from observed traffic.  
**Proposed default:** k6 runtime defaults unless an approved profile overrides them.

### D-86 — Request, transaction and scenario timeout budgets **[P0]**
**Question:** How should nested timeout limits interact (request, poll, transaction, iteration, overall run)?  
**Options:** A. One global timeout; B. Independent timeouts; C. Hierarchical budgets with limits and explicit precedence.  
**Recommendation:** **C.** Ensure a child operation cannot silently run indefinitely after its parent deadline expires.  
**Proposed default:** Finite configured deadlines with fail-fast behavior and diagnostics for the limiting timeout.

### D-87 — Graceful cancellation and emergency abort **[P0]**
**Question:** What happens to in-flight work, transaction status and cleanup when a test is stopped?  
**Options:** A. Immediate termination; B. Always drain to completion; C. Configurable grace period, cleanup attempt and forced stop.  
**Recommendation:** **C.** Record partial operations and cleanup outcomes without reporting a cancelled test as completed.  
**Proposed default:** Bounded graceful shutdown followed by forced termination.

### D-88 — Load safety limits and environment authorization **[P0]**
**Question:** How are accidental high-volume runs against production or unapproved endpoints prevented?  
**Options:** A. Documentation/warnings; B. Static blocklist; C. Approved target allowlist plus workload ceilings and explicit authorization for sensitive environments.  
**Recommendation:** **C.** Enforce these checks before any VU starts; maintain D-71's default of not replaying third-party APIs.  
**Proposed default:** Deny unapproved destinations and destructive/high-load production runs.

### D-89 — Pre-execution readiness checks **[P1]**
**Question:** Must execution verify target reachability, credentials, dataset capacity, resolved API versions and generator readiness before starting load?  
**Options:** A. No preflight; B. Fail on any warning; C. Required critical checks with configurable noncritical warnings.  
**Recommendation:** **C.** Produce a machine-readable preflight report.  
**Proposed default:** Fail for missing credentials, unsafe targets, incompatible scenario versions or insufficient required unique data.

### D-90 — Workload distribution realism **[P1]**
**Question:** How should scenario ratios, user-journey frequency, arrival patterns and business mix be derived and validated?  
**Options:** A. Hand-configured ratios only; B. Trace-derived ratios; C. Configured profiles informed by optional production telemetry and trace observations.  
**Recommendation:** **C.** A UI test trace does not establish production usage proportions.  
**Proposed default:** Explicit workload mix; report observed versus requested mix.

---

## B. Distributed execution and operational reliability

### D-91 — Capacity planning for load generators **[P1]**
**Question:** How should generator count, CPU/memory reservations and safe maximum VUs be estimated?  
**Options:** A. Static pod sizes; B. Automatic capacity estimator; C. Configurable pod profiles with preflight sizing recommendations and calibration runs.  
**Recommendation:** **C.** Keep estimation advisory until verified by measurements.  
**Proposed default:** Conservative resource profiles and explicit maximum VUs per generator.

### D-92 — Pod replacement and workload reassignment **[P1]**
**Question:** On generator loss, how are unique data partitions and planned rates reassigned without duplicate operations?  
**Options:** A. Never replace pods; B. Automatic replacement with best effort; C. Recovery only under lease/partition-aware rules and explicit run-validity handling.  
**Recommendation:** **C.** Preserve D-79's configurable stop/continue/recover behavior.  
**Proposed default:** Fail the run when safe reassignment cannot be demonstrated.

### D-93 — Synchronizing distributed test stages **[P1]**
**Question:** How should pods begin/finish common workload stages and account for late starts?  
**Options:** A. Each starts independently; B. Central barrier only; C. Coordinated stages with bounded start skew and skew reporting.  
**Recommendation:** **C.** Attribute metrics to stages using a common run timeline.  
**Proposed default:** Require stage synchronization within a configurable tolerance for comparative performance runs.

### D-94 — Incomplete or delayed telemetry **[P0]**
**Question:** If metrics from one pod or backend are missing, may the consolidated run still be accepted?  
**Options:** A. Always accept available data; B. Always reject; C. Explicit completeness thresholds with `INCOMPLETE` / `INVALID` outcomes.  
**Recommendation:** **C.** Never silently drop missing generator results.  
**Proposed default:** Mark the performance verdict indeterminate if required metrics are missing.

### D-95 — Primary metrics collection backend **[P1]**
**Question:** Which metric path should the first distributed deployment use?  
**Options:** A. Merge output files afterward; B. Stream to a selected time-series backend; C. Support local artifacts first and an explicitly configured streaming backend for distributed production runs.  
**Recommendation:** **C.** Preserve the pluggable interface already approved; select one initial backend only during implementation planning.  
**Proposed default:** Local results for local runs; centralized metrics required for reliable distributed runs.

### D-96 — Test artifact and data partition distribution **[P1]**
**Question:** How should immutable scenario bundles, config and dataset partitions reach all load generators?  
**Options:** A. Shared volume; B. Download at pod startup; C. Versioned artifact distribution with checksum verification and configurable transport.  
**Recommendation:** **C.** Guarantee every pod executes the same approved bundle version.  
**Proposed default:** Immutable artifact plus manifest/checksum, with unique data partition assignment.

### D-97 — Handling interrupted execution history **[P1]**
**Question:** Should a partially executed load test be resumable, rerun from scratch, or retained only for diagnostics?  
**Options:** A. Resume from last iteration; B. Always restart; C. Retain partial results and offer clean rerun; permit resumability only for explicitly idempotent workflows.  
**Recommendation:** **C.** Do not assume arbitrary virtual-user sessions or state-changing operations can be resumed.  
**Proposed default:** Record `INTERRUPTED`, preserve diagnostics, then rerun cleanly.

---

## C. Measurements, observability and evidence retention

### D-98 — Canonical metrics and result schema **[P0]**
**Question:** What exact metrics, names, units and tags must every executor and adapter emit?  
**Options:** A. Native k6 names only; B. Custom framework names only; C. Versioned canonical schema plus native-tool mappings.  
**Recommendation:** **C.** Include run, application, release, scenario, API operation, transaction and generator dimensions.  
**Proposed default:** Define a stable schema before building reports and baseline comparisons.

### D-99 — Metric tag cardinality **[P0]**
**Question:** Should raw customer IDs, UUIDs, URLs with dynamic identifiers or session tokens be used as metric tags?  
**Options:** A. Allow all; B. Ban all request-level tags; C. Use normalized logical tags, with bounded configurable high-cardinality diagnostics.  
**Recommendation:** **C.** Avoid excessive memory/storage use and sensitive-data exposure.  
**Proposed default:** Do not tag metrics with raw IDs, secrets or dynamic URL paths.

### D-100 — Time alignment across trace, client and server **[P1]**
**Question:** How should time zones, monotonic clocks and clock skew be handled when correlating results across pods and server monitoring?  
**Options:** A. Trust timestamps; B. Rely on wall-clock correction only; C. Use monotonic durations, UTC timestamps and measured clock-skew metadata.  
**Recommendation:** **C.** Avoid using cross-host wall-clock differences to calculate durations.  
**Proposed default:** UTC for events, monotonic clocks for durations and clock-skew warnings.

### D-101 — Detailed measurements versus aggregates **[P1]**
**Question:** Which raw request/transaction observations should be retained to support statistical analysis?  
**Options:** A. Summaries only; B. Every raw sample forever; C. Configurable raw/merged-distribution retention with bounded sampling and aggregation.  
**Recommendation:** **C.** Preserve mergeable distributions for reliable percentiles.  
**Proposed default:** Full or mergeable measurements for bounded runs, configurable retention/downsampling for long tests.

### D-102 — Percentile and histogram aggregation method **[P0]**
**Question:** Which algorithm/format will combine latency distributions across distributed generators?  
**Options:** A. Average per-pod percentiles; B. Transfer all samples; C. Aggregate samples or compatible mergeable histograms/sketches with documented precision.  
**Recommendation:** **C.** Never average P95 or P99 values from different pods.  
**Proposed default:** Require a validated merge strategy before reporting global tail latency.

### D-103 — Request failure, retry and negative-test metrics **[P1]**
**Question:** How should status codes, failed attempts, retries, expected negative tests and final transaction verdicts appear in reports?  
**Options:** A. Single error count; B. Separate every event without summary; C. Separate protocol outcomes, attempts, assertions and business outcomes with reconciled totals.  
**Recommendation:** **C.** Refines D-21 and D-41 without changing them.  
**Proposed default:** Report original failures, retry amplification and final business success independently.

### D-104 — Cross-layer request correlation **[P1]**
**Question:** How should k6 request IDs/headers be linked to AppDynamics, logs and server-side spans?  
**Options:** A. Timestamp matching; B. Mandatory single tracing standard; C. Configurable propagation headers plus optional Trace Context and server mappings.  
**Recommendation:** **C.** Ensure the application accepts any additional headers safely.  
**Proposed default:** Generate a run/transaction/request correlation identifier when enabled; redact sensitive identifiers.

### D-105 — Client request timing decomposition **[P1]**
**Question:** Which HTTP timing components should be captured separately (DNS, connect, TLS, wait, receive, total)?  
**Options:** A. Total duration only; B. All available phases always; C. Standard response time plus optional detailed phase metrics.  
**Recommendation:** **C.** Capture enough information to distinguish network connection overhead from server wait time without overclaiming accuracy.  
**Proposed default:** Core k6 request timings with detailed breakdown enabled for diagnostics.

### D-106 — Generator logging and diagnostic sampling **[P1]**
**Question:** How do we capture useful failures without logging every payload for every request under large load?  
**Options:** A. Full logging; B. Errors only; C. Structured logs with configurable levels, sampling, rate limits and bounded failure payload capture.  
**Recommendation:** **C.** Preserve correlation IDs and sanitize captured bodies.  
**Proposed default:** Summary logs for success; bounded sanitized detail for failures.

---

## D. Analysis, performance comparison and automated diagnosis

### D-107 — Baseline comparability policy **[P0]**
**Question:** Exactly which changes in workload, environment, release, dataset or infrastructure prevent a valid baseline comparison?  
**Options:** A. Always compare; B. Require identical metadata; C. Hard compatibility checks plus explained configurable tolerances.  
**Recommendation:** **C.** A comparison can still be shown as informational when not performance-equivalent.  
**Proposed default:** Block formal regression PASS/FAIL when critical comparability checks fail.

### D-108 — Measurement windows **[P0]**
**Question:** Which intervals contribute to performance thresholds and baseline regression results?  
**Options:** A. Whole run; B. Steady state only; C. Configurable analysis windows with a declared primary window.  
**Recommendation:** **C.** Keep warm-up, ramp, peak and recovery windows available separately.  
**Proposed default:** Steady state is primary for baseline comparisons; other stages reported individually.

### D-109 — Minimum samples and test duration **[P0]**
**Question:** When is there enough transaction data to claim a statistically meaningful result?  
**Options:** A. No minimum; B. One universal minimum; C. Per-metric/configurable sample and duration requirements.  
**Recommendation:** **C.** Treat sparse P99 and rare error observations carefully.  
**Proposed default:** `INSUFFICIENT_DATA` if a required metric does not meet its evidence threshold.

### D-110 — Statistical regression method **[P1]**
**Question:** How should variability, confidence and regression magnitude be evaluated across runs?  
**Options:** A. Percent difference only; B. Significance tests only; C. Practical effect-size thresholds plus statistical uncertainty/replicated runs.  
**Recommendation:** **C.** Avoid declaring tiny but statistically detectable differences as important regressions.  
**Proposed default:** Deterministic threshold checks first; statistical regression analysis when comparable repeated data is sufficient.

### D-111 — Multiple-metric false-positive control **[P2]**
**Question:** How should we control false alarms when testing many APIs, transactions, percentiles and environments?  
**Options:** A. No correction; B. One global threshold; C. Grouped evaluation with confidence/severity rules and optional multiple-testing correction.  
**Recommendation:** **C.** Preserve visibility into individual deviations.  
**Proposed default:** Mark uncertain findings for review; do not silently suppress them.

### D-112 — Outliers and anomalous measurements **[P1]**
**Question:** Can slow requests and extreme samples be excluded from performance results?  
**Options:** A. Always retain; B. Automatically remove outliers; C. Preserve raw data and optionally show annotated filtered views for proven measurement artifacts.  
**Recommendation:** **C.** Genuine slow tails must not be hidden.  
**Proposed default:** Never remove samples from official PASS/FAIL solely because they are statistically extreme.

### D-113 — Baseline composition: single run or reference distribution **[P1]**
**Question:** May an approved baseline represent multiple comparable test runs rather than one run?  
**Options:** A. One run only; B. Combine all passing runs; C. Support pinned single runs and curated multi-run reference sets.  
**Recommendation:** **C.** Only aggregate runs that satisfy D-107 comparability.  
**Proposed default:** Approved single run initially; allow curated multi-run baselines later.

### D-114 — Regression severity and triage **[P1]**
**Question:** How should performance findings be categorized and prioritized?  
**Options:** A. Pass/fail only; B. Fixed severity bands; C. Configurable severity based on effect size, uncertainty, impact and affected transaction criticality.  
**Recommendation:** **C.** Separate genuine degradation from low-confidence alerts.  
**Proposed default:** PASS / FAIL / INCONCLUSIVE plus low/medium/high finding severity.

### D-115 — Correlating client, server and generator symptoms **[P1]**
**Question:** Should analysis automatically relate API latency increases to server CPU/GC, database metrics, generator saturation and infrastructure events?  
**Options:** A. Manual dashboards; B. Fully automated root cause claims; C. Evidence-backed cross-layer correlation with hypotheses, not unverified causation.  
**Recommendation:** **C.** Link timestamps, request identifiers and comparable observation windows.  
**Proposed default:** Produce diagnostic hints with sources and confidence, not definitive root-cause labels.

### D-116 — Anomaly detection and longitudinal trends **[P2]**
**Question:** Should the framework identify gradual regressions, variability changes and performance drift over many runs?  
**Options:** A. Pairwise comparisons only; B. Always-on model-based detection; C. Optional trend analysis over approved comparable runs.  
**Recommendation:** **C.** Keep trend analysis separate from release-to-release functional API diffs.  
**Proposed default:** Start with baseline-versus-current; add trend detection after accumulating sufficient comparable history.

### D-117 — Distinguishing workload effects from application regressions **[P0]**
**Question:** What should happen when current throughput, arrival distribution or backend load differs significantly from the baseline?  
**Options:** A. Compare response times directly; B. Always reject comparisons; C. Classify workload mismatch and allow only explicitly adjusted or informational comparisons.  
**Recommendation:** **C.** Do not explain a latency change as an app regression without workload context.  
**Proposed default:** Formal regression verdict requires comparable load conditions.

---

## E. Reporting, lifecycle, governance and delivery

### D-118 — Report formats and audiences **[P1]**
**Question:** What reports should be produced for developers, QA, performance engineers and management?  
**Options:** A. JSON only; B. HTML only; C. Machine-readable JSON plus human-readable HTML/Markdown summaries and dashboard links.  
**Recommendation:** **C.** Include scenario/transaction results, data validity, infrastructure health and change evidence.  
**Proposed default:** JSON summary and a concise HTML report; optional richer exports later.

### D-119 — CI/CD gate policies and exit codes **[P0]**
**Question:** How should Jenkins distinguish application FAIL, performance FAIL, invalid load, incomplete result, infrastructure ERROR and cancelled execution?  
**Options:** A. Binary pass/fail; B. Many custom per-project statuses; C. Canonical status taxonomy with configurable pipeline gates.  
**Recommendation:** **C.** Always preserve separate functional, performance and workload-validity verdicts (D-80).  
**Proposed default:** Incomplete/invalid execution cannot produce a green performance certification.

### D-120 — Notifications and result publication **[P2]**
**Question:** Should reports automatically publish to dashboards, pull requests, Jenkins artifacts, email or chat?  
**Options:** A. Manual retrieval; B. Built-in integrations for all; C. Event/output interface with an initial Jenkins artifact publisher and optional notification adapters.  
**Recommendation:** **C.** Keep publication independent of the analysis engine.  
**Proposed default:** Local/Jenkins artifacts first, notifications opt-in.

### D-121 — Artifact retention and archival **[P1]**
**Question:** How long should raw performance samples, sanitized failure data, generated bundles and baseline history be retained?  
**Options:** A. Retain indefinitely; B. Delete at run end; C. Per-artifact retention classes, archival and deletion policies.  
**Recommendation:** **C.** Preserve provenance for approved baselines while controlling cost and risk.  
**Proposed default:** Configurable policy; never retain raw secrets in artifacts.

### D-122 — Execution provenance and reproducibility **[P0]**
**Question:** What exact information must be stored to rerun or audit a performance comparison?  
**Options:** A. Scenario name and time; B. Entire runtime dump; C. Versioned manifest of scenario bundle, shared modules, dataset version, environment, resolved config, load profile, k6 version and execution IDs.  
**Recommendation:** **C.** Use hashes for immutable inputs; mask sensitive settings.  
**Proposed default:** Manifest required for every run that may become a baseline.

### D-123 — Cleanup and retained business data after failed runs **[P1]**
**Question:** What happens when setup creates customers/orders but the load test or cleanup fails?  
**Options:** A. Always delete; B. Always preserve; C. Configurable cleanup with audit records, protected environments and manual recovery procedures.  
**Recommendation:** **C.** Respect previously approved scoped setup/cleanup hooks (D-43).  
**Proposed default:** Best-effort safe cleanup and report unresolved artifacts; never silently delete unrelated data.

### D-124 — Performance testing of mocks versus real integrations **[P1]**
**Question:** How should reports disclose third-party mocks or excluded dependencies and their effect on validity?  
**Options:** A. No distinction; B. Reject all mocked tests; C. Track dependency simulation/routing and compare against an explicitly declared test objective.  
**Recommendation:** **C.** Mocked tests can validate internal capacity, but do not prove end-to-end third-party latency.  
**Proposed default:** Clearly label mocked/excluded external dependencies in every report.

### D-125 — Framework self-testing and reliability criteria **[P0]**
**Question:** What automated tests must validate the conversion engine, generators, distributed runner and analysis pipeline?  
**Options:** A. Unit tests only; B. End-to-end only; C. Unit, contract, integration, golden-trace, generated-k6 smoke and regression tests.  
**Recommendation:** **C.** Include fixtures for corrupted traces, dynamic IDs, version changes, missing bodies and multi-pod aggregation.  
**Proposed default:** Test suite and compliance matrix required for each deliverable before promotion.

### D-126 — Prioritization of operational features **[P0]**
**Question:** Which capabilities must be in the initial executable MVP versus later milestones?  
**Options:** A. Everything in Phase 1; B. Defer all operations; C. Stage a minimal reliable local run and validity pipeline first, then Jenkins/distributed/advanced analytics.  
**Recommendation:** **C.** Keep the three already-agreed product phases intact; implement operational details incrementally.  
**Proposed default:** MVP = local generated k6 functional replay, basic workload test, metrics, safe execution and validated outputs; advanced distributed operation later.

---

## Recommended resolution order when we return

1. **Validity foundations:** D-81, D-82, D-83, D-86, D-94, D-98, D-102, D-107, D-108, D-109, D-117, D-119.
2. **Execution safety and repeatability:** D-87, D-88, D-89, D-90, D-122, D-125, D-126.
3. **Distributed execution:** D-91, D-92, D-93, D-95, D-96, D-97.
4. **Observability and detailed measurement:** D-99 through D-106.
5. **Statistical and cross-layer analysis:** D-110 through D-116.
6. **Reporting and long-term operations:** D-118, D-120, D-121, D-123, D-124.
7. **Optional advanced control:** D-84 and any additional questions arising from implementation.

**Resume prompt:** “Resume TBD decisions starting with D-81” or “Return to the core trace-to-API requirements; leave the execution and analysis TBD list parked.”

**Governance note:** No item in this document changes the previously confirmed D-01–D-80 decisions unless the user explicitly chooses a revision later.
