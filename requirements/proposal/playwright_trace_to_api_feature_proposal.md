# Proposal: Convert Playwright UI Tests into Reusable API and Load Tests

**Project:** Playwright Trace-to-API Test Automation Framework  
**Document type:** Feature and capability proposal  
**Version:** 1.0 — for stakeholder review  
**Date:** October 31, 2026  
**Audience:** QA and performance-testing teams, application teams, engineering leadership, and delivery stakeholders

> **Purpose of this document:** Explain what users will be able to do, the value they will receive, and the proposed delivery stages. This is a capabilities proposal, **not** an implementation design or a claim that the proposed functionality already exists.

## 1. Executive summary

Organizations often have substantial investments in Playwright UI automation, but recreating the same business processes as API tests requires significant manual effort. Testers must identify the right network calls, replace recorded data, handle authentication, correlate generated identifiers, decide when a business transaction really finishes, and maintain the resulting tests as applications change.

We propose a tool that **uses Playwright test execution traces to create documented, reusable, browser-independent API tests**. Those tests can first validate application functionality and then be used to generate API-driven workloads in **Grafana k6** (with **Locust** support planned later).

Unlike a simple network-traffic replay utility, the proposed solution will retain the *business meaning* of the original UI test: its steps, transactions, inputs, dependent requests, expected outcomes, and relationships between data values. It will also help testers identify data differences between runs and maintain API tests incrementally when a new application release changes an API.

**Guiding goal:** A tester should be able to start with a working Playwright UI test and obtain an API-based version that is understandable, verifiable, reusable, and suitable for performance testing—with as little manual reconstruction as practical.

## 2. The problem we are solving

Today, converting a UI test into an API test commonly involves:

- Manually examining browser network traffic and deciding which calls matter.
- Reconstructing login, cookies, sessions, tokens, and refresh behavior.
- Replacing captured values with test-data inputs and detecting dependencies between requests.
- Grouping API calls into meaningful business transactions rather than arbitrary network sequences.
- Recreating response and business-outcome validations.
- Duplicating common operations, such as Customer Search, across many test scripts.
- Reworking existing API scripts when endpoints or payloads change between releases.

This work is repetitive, difficult to standardize, and particularly challenging for **third-party applications** where the team may not have access to source code or API documentation.

## 3. What the user experience will look like

The following is the intended workflow for testers—not a list of tasks they must program themselves.

| Step | What the user does | What the framework provides |
|---|---|---|
| **1. Run an existing UI test** | Execute a Playwright test with tracing enabled. Optionally mark important business transactions using lightweight annotations. | A record of UI actions and associated API activity. |
| **2. Supply the recorded execution** | Provide the Playwright trace ZIP and, where available, a small transaction-metadata file. | Identification of relevant API requests, steps, transactions, and potential dependencies. |
| **3. Provide test data** | Supply a CSV file and initially map input columns to request fields. | Parameterized requests using selectable data rows instead of fixed captured values. |
| **4. Review the proposed API test** | Check the generated operations, transaction boundaries, correlations, and assertions; resolve flagged uncertainties. | A readable API scenario and change/evidence report showing what was inferred. |
| **5. Validate API behavior** | Run the generated scenario against an approved test environment. | Browser-independent execution, response checks, and confirmation of intended business outcomes. |
| **6. Run a workload** | Choose concurrency or transaction-arrival targets, duration, scenario mix, and test environment. | k6 execution with API-level and business-transaction performance results. |
| **7. Maintain the test as applications evolve** | Supply traces from a new release and approve proposed changes. | A report of relevant API differences and targeted updates instead of a full rewrite. |

**For a quick first prototype**, the user will supply CSV mappings explicitly, while the framework attempts automatic discovery of straightforward response-to-request correlations from one trace. A second trace may be supplied to strengthen the evidence. More sophisticated automatic input discovery comes later.

## 4. Major capabilities

### A. Convert existing UI tests into executable API scenarios

- Extract the network requests relevant to a Playwright test's business operations.
- Associate requests with UI steps and meaningful start/end transaction boundaries.
- Exclude or flag unnecessary traffic, such as static resources and analytics.
- Preserve request order and dependencies; recognize polling and asynchronous completion where supported.
- Generate a documented API scenario that can execute without opening a browser.
- Support applications with no accessible source code or formal API specifications.

**User benefit:** Reuse existing UI automation to accelerate API test creation instead of recording and scripting the process again.

### B. Make tests data-driven and self-consistent

- Accept familiar **CSV input data** for customer names, accounts, search values, and other fields.
- Select a specific row for a functional test or allocate rows automatically for multiple users.
- Replace recorded values in outgoing requests with configured input parameters.
- Discover generated IDs and other values returned by earlier APIs and reused by later requests.
- Track values across the workflow so requests do not rely on hard-coded session-specific data.
- Identify changing fields such as UUIDs and timestamps without treating every difference as a genuine API change.

**User benefit:** Run the same business scenario repeatedly with different data, while preserving relationships between requests.

### C. Manage authentication once, for all scenarios

- Use shared login and session-handling behavior rather than duplicating it in every test.
- Maintain **independent authentication state for each virtual user**.
- Refresh expiring tokens or sessions during long-running tests when supported by the application's authentication flow.
- Reuse a valid session throughout a user's journey and handle authentication failures separately from business failures.
- Keep passwords and tokens out of generated test definitions and ordinary reports.

**User benefit:** Business scenarios can focus on business behavior, and long tests do not fail simply because their original recorded token has expired.

### D. Build reusable business functions

- Recognize and support common operations such as **Customer Search**, **Account Lookup**, and **Create Order**.
- Reuse a common operation from multiple scenarios—for example, Customer Search in both Payment and Update Address.
- Allow business workflows to be composed into longer user journeys.
- Measure complete transactions and, when needed, their component operations separately.

**User benefit:** Common logic is maintained once, reducing duplication and the impact of API changes.

### E. Validate business outcomes, not just HTTP responses

- Check response status, key response fields, and expected success or error outcomes.
- Support negative tests where an expected HTTP error represents a correct result.
- Confirm relevant final business state when a suitable verification method exists.
- Distinguish what has been verified, inferred, or still requires tester review.

**User benefit:** An API test is trusted because it performs the intended business operation—not merely because it receives an HTTP 200.

### F. Turn functional scenarios into API load tests

- Use the same scenarios for single-user verification and concurrent API workloads.
- Run one scenario alone or combine Customer Search, Payment, Update Address, and other flows in a representative workload mix.
- Support both concurrent-user and transaction-arrival-rate models.
- Measure individual API response times and meaningful business-transaction durations.
- Provide functional results, performance results, and an indication of whether the intended workload was achieved.
- Start with **Grafana k6** and add **Locust** later.

**User benefit:** Functional coverage and performance workloads share the same tested business behavior, reducing duplicated script development.

### G. Improve data discovery by comparing test executions

After the first usable version, testers will be able to run the *same* UI test with different inputs and provide two or more traces. The framework will then help:

- Identify which values came from deliberately changed input data.
- Propose new or updated CSV parameters.
- Discover request-to-response data relationships and transformations.
- Separate meaningful variations from timestamps, generated IDs, and other runtime differences.
- Report uncertain correlations for approval rather than silently guessing.
- Optionally retain approved business data for use by later executions; persistence is disabled by default.

**User benefit:** Less manual correlation and parameterization work, especially for complex multi-request workflows.

### H. Detect release changes and update only what changed

Given corresponding traces from two application releases, the framework will help users:

- See which API calls, paths, payload fields, headers, or response structures changed.
- Distinguish ordinary dynamic-data differences from genuine application changes.
- Understand which shared operations and scenarios are affected.
- Review proposed changes to only the impacted portions of existing API tests.
- Preserve approved custom logic and previous working versions.
- Validate updates before adopting them and retain a rollback path.

**User benefit:** Reduce maintenance effort and avoid rebuilding entire API test suites for small changes between releases.

### I. Make automation trustworthy and safe

- Show the evidence and confidence behind inferred matches and correlations.
- Let testers approve or correct ambiguous findings.
- Protect sensitive information in captured data and generated artifacts.
- **Do not replay third-party API calls by default**; require explicit approval for approved destinations.
- Optionally use GitHub Copilot to help analyze difficult cases; the core workflow remains usable without AI.

**User benefit:** Users retain control over what is generated and executed, particularly for load tests and application-changing operations.

## 5. Illustrative use case: Customer Search reused in two scenarios

A team already has two Playwright tests:

1. **Make Payment:** log in → search customer → select account → make payment → verify payment.
2. **Update Address:** log in → search customer → edit address → save → verify update.

The user provides traces from both tests. The framework identifies shared Customer Search behavior and proposes a reusable operation. After review, both generated API scenarios use that operation instead of maintaining independent copies.

Input values come from CSV. A customer ID returned by search is carried into later requests automatically where a supported correlation is identified. Authentication is handled independently per virtual user. The team can validate each API scenario individually, then combine both in a k6 workload. If a later release modifies Customer Search, the framework proposes an update to the shared operation and identifies both affected scenarios.

## 6. Incremental delivery plan

The proposal is intentionally designed to deliver a useful result early, rather than wait for every advanced capability.

| Stage | Features available to users | Demonstration of value |
|---|---|---|
| **Prototype 1 — First working conversion** | One Playwright trace; optional transaction metadata; external request/response references; CSV with explicit mappings; selectable data rows; basic automatic response-to-request correlation; shared login/session management for one supported auth flow; basic k6 replay and validation. | Convert **one real UI test** into a working, data-driven, browser-independent API test. |
| **Increment 2 — Reuse and reliable workload execution** | Shared business functions, multiple scenarios, per-VU session refresh, stronger validations, configurable transactions, and basic load execution. | Run two scenarios sharing Customer Search and demonstrate independent authenticated VUs. |
| **Increment 3 — Smarter data discovery** | Two-or-more-trace comparison, improved parameter discovery, more advanced correlations, changing-field classification, lineage, and approved rule reuse. | Reduce manual data/correlation work and rerun with different input data. |
| **Increment 4 — Release maintenance** | Compare releases, identify impacted APIs, propose minimal changes, review and replay-validate updates. | Update one changed API without rewriting unaffected scenarios. |
| **Later enhancements** | Broader auth and payload/protocol coverage, Locust generation, optional AI assistance, distributed execution, richer reporting and monitoring. | Expand coverage and enterprise readiness based on demonstrated demand. |

**Important scope note:** The broader requirements baseline covers additional capabilities. The staged sequence above is a **delivery recommendation**, not a reduction or cancellation of approved requirements. Detailed execution and analytics choices remain separately deferred.

## 7. What users will need to provide

For the initial prototype, the minimum practical inputs are:

- A real **Playwright Test trace ZIP** from a representative UI workflow.
- A brief description of the workflow and desired business transaction boundaries; optional annotations improve accuracy.
- A **CSV file** containing representative input data and an initial field mapping.
- Access to an **approved non-production API environment** and an authentication method that the initial prototype can support.
- Time to **review the proposed requests, correlation rules, and business validations**, and confirm that the resulting API test does the right thing.

For later phases, the user can optionally supply additional runs of the same test, traces from new releases, or available API documentation. None of those should be necessary to begin the first conversion.

## 8. Expected benefits and measures of success

The proposed solution aims to deliver:

| Expected benefit | How we can evaluate it |
|---|---|
| Faster API test creation | Compare manual conversion effort with assisted conversion for the same workflows. |
| Less duplicated scripting | Count reusable operations shared by multiple scenarios. |
| Better test-data handling | Track manual substitutions eliminated and successful executions using different CSV rows. |
| More reliable long-running tests | Verify independent sessions and successful token refresh over extended execution. |
| Greater confidence in generated tests | Measure successful business-outcome validations and unresolved findings requiring review. |
| Lower release-maintenance effort | Compare number of files/operations changed and effort required to support a new release. |
| Faster path from functional to load testing | Measure effort to run a verified API scenario under a configured workload. |

No savings percentages or productivity targets are assumed before a pilot establishes a baseline.

## 9. Pilot proposal and next action

**Start with one representative Playwright workflow** that performs login, a meaningful business operation, and two or more dependent API calls. Provide one trace and a small CSV dataset; use a second trace only if it helps clarify a correlation. Validate the generated API test with a single virtual user before attempting higher load.

A successful pilot will demonstrate four outcomes: **(1)** a documented business transaction, **(2)** CSV-driven input data, **(3)** working dynamic correlation between requests, and **(4)** independent authenticated API execution in k6 with basic validation.

After that demonstration, select a second scenario that shares a business operation, followed by a two-trace data-analysis example and a release-change example. These pilots will establish value before expanding into broader automation.

---

**Related detailed documents:** Main Requirements Specification, Architecture Decision Records, Authentication Requirements, Data Contracts v0.1, and Deferred Decisions. They provide the implementation and design detail deliberately omitted from this feature-focused proposal.
