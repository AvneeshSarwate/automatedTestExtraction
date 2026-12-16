# Playwright Trace-to-API Framework — First Three Implementation Steps

**Status:** Prototype implementation plan — revised v0.2  
**Updated:** 2026-10-31  
**Purpose:** Deliver one working browser-independent API test from an existing Playwright UI test as quickly as possible.  
**Approach:** Feasibility first; then conversion; then execution and validation. Complete the acceptance gate of each step before expanding scope.

> **First priority: Validate Playwright trace-text extraction against a real trace.** The existing feasibility demonstration used *constructed sample text*, not genuine Playwright CLI stdout. We must establish completeness and parseability before committing the converter to the CLI text format.

## Step 1 — Trace Extraction Feasibility and Reference Test

**Goal:** Determine whether Playwright's text trace CLI, **together with referenced request/response resources**, is adequate to drive our initial converter, or whether we must read the original ZIP's network records directly.

This step also prepares the reference Playwright test. It combines the earlier “prepare reference test” step with the feasibility experiment so we retain only three main implementation steps.

### 1.1 Prepare the reference UI test

Choose one real Playwright Test workflow that includes:

- Login/authentication (secrets must be handled safely).
- Two or more business HTTP API requests, ideally a POST followed by a GET.
- A response-derived value (for example, a generated `customerId`) reused in a later request.
- A small CSV dataset with an explicit input field, such as `customerName`.
- Transaction/step annotations and a `metadata.json` sidecar **if available**; these are optional for existing tests.

Generate and retain the **unmodified** `trace.zip` and record the Playwright version used to capture it. Prefer a repeatable test in a nonproduction environment.

### 1.2 Collect genuine trace CLI output

Using the installed Playwright version, collect and save:

1. The full request listing (`trace requests`).
2. Details for **each listed request** (`trace request <id>`), not just one or two examples.
3. Every referenced request/response body or resource file, copied into a stable working directory.
4. The action listing (`trace actions`) and useful action details to help associate requests with UI steps.
5. `metadata.json` and CSV input data when available.

Preserve exact CLI stdout as test fixtures. Record the exact invocation syntax that works with the installed Playwright version; do not assume the CLI's human-readable formatting is a stable machine API.

### 1.3 Verify completeness against the original ZIP

Independently inspect the ZIP's network records and referenced resources as the **ground-truth comparison**. Check:

| Category | What must be verified |
|---|---|
| Request coverage | All recorded API requests are enumerated, including repeats, redirects, failures and overlapping requests where present |
| Request identity | Requests can be matched reliably with their responses and source trace entries |
| Core HTTP data | Method, full URL, status, request/response headers and cookies are recoverable when captured |
| Payloads | Body/resource references resolve correctly; JSON, XML, form and other required content is retained without silent truncation |
| Timing | Start time and duration are recoverable with documented units/precision; identify whether phase-level timings are missing |
| Flow context | Actions and optional metadata can be associated with the appropriate transactions, or uncertainty is reported |
| Correlation | A response value can be identified in a subsequent URL, header or body without confusing it with an unrelated matching value |
| Security | Captured credentials, tokens and personal information are redacted or replaced in generated artifacts |

**Important:** Missing data must be explicitly recorded as a gap. The feasibility test must not invent request bodies, timestamps, headers, or correlations. A human-readable text summary is acceptable only when it provides enough recoverable information for the targeted prototype workflow.

### 1.4 Test a minimal parser against genuine output

- Adapt the existing feasibility parser (currently tested only on constructed fixtures) to parse the **actual** captured CLI output.
- Extract normalized records with stable internal IDs, trace references, HTTP fields, timings and body-file references.
- Link records with request/response resources and action/transaction metadata.
- Compare the parsed records to the original ZIP and produce a field-by-field completeness report.
- Run at least one normal-case test and one edge-case check for missing bodies, repeated requests or failed requests. Broader compatibility testing can follow after the first prototype.

Keep the *output contract* independent of the selected ingestion method so we can replace the CLI adapter with direct ZIP parsing without redesigning scenario generation.

### 1.5 Record a go/no-go decision

**Use CLI text + resource files initially only if** all essential requests, response associations, required headers/payloads, timings and references are recoverable for the reference test and can be parsed consistently.

**Use direct ZIP parsing instead if** essential information is omitted, references cannot be resolved, or the CLI text proves too fragile. Retain the CLI as a useful diagnostic/inspection tool even if it is not selected for ingestion.

Do not defer the entire project to support every Playwright version or payload type: document the supported version and the known limits for the first prototype. Add more cases incrementally.

**Deliverables**

- Real `trace.zip`, optional `metadata.json`, and representative CSV.
- Saved genuine CLI request/action output plus copied resources.
- Small parser experiment and automated checks against that output.
- Completed feasibility report documenting fields recovered, gaps and chosen ingestion adapter.
- Sanitized fixture dataset suitable for converter development.

**Step 1 acceptance gate:** We have an evidence-backed choice of **CLI-text adapter** or **direct-ZIP adapter**, and can reproducibly extract the minimum HTTP, timing, payload and transaction context necessary for the chosen reference workflow.

**Related document:** `FEASIBILITY_v0_2.md` (Playwright Trace CLI Text Extraction Feasibility). Its current constructed sample is only a starting point; the real-trace experiment above is required.

---

## Step 2 — Build the Minimal Trace-to-API Converter

**Goal:** Convert the reference trace into a readable API scenario with **external request/response files**, CSV input parameterization and automatic discovery of at least one dynamic correlation.

Implement a modular TypeScript converter that:

1. Uses the ingestion adapter selected in **Step 1** to read the original trace and optional metadata.
2. Normalizes requests/responses with stable IDs and trace provenance; associates operations with transactions where evidence exists.
3. Writes separate, sanitized request and captured-response JSON **envelopes**; stores large bodies as external payload files and keeps references stable.
4. Produces `scenario.yaml` containing business flow, ordered steps and file references—**not** large inline bodies.
5. Reads the input CSV and supports **explicit** column-to-template variable mappings such as `${customerName}` (Prototype Decision P-01).
6. Automatically discovers straightforward response-to-request dependencies from one trace, optionally consulting a second trace to improve confidence (P-05/P-06).
7. Produces proposed extraction/substitution rules, confidence/evidence, and flags ambiguous matches for review.
8. Preserves the original `trace.zip` unchanged and never hardcodes captured authentication tokens into executable templates.

**Example output**

```text
customer-test/
├── scenario.yaml                 # flow, transactions and file references
├── metadata.json                 # if supplied / derived
├── correlations.json             # provisional external rules format
├── requests/
│   ├── createCustomer.json
│   └── getCustomer.json
├── responses/
│   ├── createCustomer.json
│   └── getCustomer.json
├── payloads/                     # externalized large bodies as needed
│   └── ...
├── data/
│   └── customers.csv
└── source/
    └── trace.zip                # immutable evidence
```

The captured responses are **reference evidence**, not literal values to replay or blindly assert. `correlations.json` remains a **provisional** separate format until Prototype Decision P-07 is confirmed; the v0.1 data-contract schemas are working drafts and should be updated with examples and open items together.

**Deliverables**

- Trace ingestion/normalization module and minimal converter CLI/API.
- `scenario.yaml`, external request/response definitions, optional payload files, CSV mappings and candidate correlations.
- Unit tests for parsing, CSV substitution, reference resolution and one response-to-request correlation.

**Step 2 acceptance gate:** The converter produces schema-valid, readable files from the reference trace with all required request links intact, one CSV parameter mapping, and at least one reviewable, evidence-backed dynamic correlation.

---

## Step 3 — Build the Playwright API Executor and Validate the Scenario

**Goal:** Run the generated API scenario **without a browser**, using Playwright `APIRequestContext`, and prove that the intended business workflow succeeds.

Create a reusable TypeScript executor that:

1. Reads `scenario.yaml`, external request templates, CSV data and correlation rules.
2. Selects a CSV row by explicit `dataId` for functional tests or automatically allocates a row for simple repeated tests (P-02).
3. Substitutes typed input variables and response-derived values, preserving execution order and transaction boundaries.
4. Uses a separate **Authentication Manager** for the selected application's login mechanism, per-user/session isolation and token refresh (P-04).
5. Performs response checks and business-outcome validation, reporting missing data and failed correlations clearly.
6. Tracks API and business transaction status, errors and elapsed time; records authentication timings separately.
7. Avoids hard-coded captured tokens and minimizes any side effects on shared environments.

**Deliverables**

- Playwright API executor and shared authentication module.
- One complete browser-independent API test from the reference UI trace.
- Automated checks for CSV input substitution, dynamic correlation, validation and authentication behavior.
- Functional execution report with request-level and transaction-level outcomes.

**Step 3 acceptance gate:** The generated scenario executes successfully without opening a browser and validates the business operation using **at least one CSV parameter**, **one automatically discovered response-derived variable**, and reusable authentication.

---

## End-to-End Result

```text
Step 1: Real UI test + trace.zip
         -> Inspect actual CLI text/resources against the ZIP
         -> Select CLI-text or direct-ZIP ingestion adapter
                        |
                        v
Step 2: TypeScript converter
         -> scenario.yaml + external requests/responses/payloads
         -> CSV mappings + discovered correlations
                        |
                        v
Step 3: Playwright APIRequestContext executor + Authentication Manager
         -> Validated browser-independent API test + report
```

## Explicitly Deferred Until This Prototype Works

- k6 generation and high-scale load testing.
- Kubernetes/distributed execution and detailed performance statistics.
- Advanced GitHub Copilot/AI inference beyond the minimal deterministic correlation prototype.
- Broad compatibility testing for many Playwright versions or uncommon payloads (record limitations now, expand later).
- Sophisticated multi-trace discovery, automatic input parameter discovery and release-to-release API-change patching.

These remain approved or planned future capabilities, **not abandoned requirements**.

## Working Rules

- Keep the ingestion adapter, normalization, scenario model, correlation logic, authentication, and executor independently testable.
- Do not confuse a successful parse of **constructed sample text** with proof that genuine CLI output is complete.
- Keep the original ZIP as immutable evidence and source of truth; use stable file references for normalized extracted resources.
- Validate required HTTP fields and report missing information explicitly.
- Use versioned v0.1 metadata/scenario/correlation schemas as draft contracts and update examples/open items alongside any revisions.
- Keep the confirmed prototype decisions P-01 through P-06 intact; P-07 (where to store correlation rules) is not yet formally approved.
- Require review for ambiguous inferred correlations and never reproduce captured secrets in generated scenarios.
