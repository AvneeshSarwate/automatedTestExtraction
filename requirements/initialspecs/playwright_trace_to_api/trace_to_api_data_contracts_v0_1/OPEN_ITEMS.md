# Open Items — Draft v0.1 Data Contracts

**Status:** Open for Copilot-assisted implementation and review, not approved decisions.  
**Date:** 2026-10-31

These items are intentionally recorded now rather than deciding every field prematurely. **Do not silently resolve an item by changing an accepted requirement.** Copilot may propose changes; reviewers accept and record them before the contract is promoted to stable.

## A. Must resolve or explicitly narrow during Prototype 1

| ID | Topic / open question | Suggested starting assumption (not approved) |
|---|---|---|
| DC-01 | **P-07 remains open:** should correlation rules live in a separate `correlations.json`, the scenario YAML, or request templates? | Separate file, with `correlationRef` in YAML. |
| DC-02 | **Request-template schema:** exact method/host/path/query/header/body representation, content-type and payload handling; how JSON/XML/multipart payload references work. | Keep minimal JSON request files for prototype; define `request.schema.json` before implementing generator. |
| DC-03 | **Captured response format:** how to represent status, headers, body, binary attachments and missing/truncated bodies; what is evidence versus expected results. | `status` plus sanitized `body` for initial HTTP/JSON example; add full response schema before parser integration. |
| DC-04 | **Trace-to-operation identity:** how to assign stable `requestId`s and link Playwright action/network events to scenario step IDs, including repeat calls. | Use logical step IDs; record raw trace request pointers in a later manifest. |
| DC-05 | **Metadata timestamps:** millisecond precision, clock basis, aborted transactions, overlapping/nested event representation and missing end timestamps. | UTC ISO 8601 start/end times, with missing end permitted only for incomplete transactions; enforce ordering in code. |
| DC-06 | **CSV semantics:** inferred/declared string/number/boolean/null types, escaping, empty vs null fields, file encoding and row-key selection precedence. | UTF-8 CSV; all cells initially strings unless type mapping explicitly supplied. |
| DC-07 | **Template resolution:** placeholder escaping, missing variables, collisions between CSV inputs and response variables, and substitution in URL/header/JSON bodies. | Fail on missing required variable; explicit namespace or source-precedence rule needed. |
| DC-08 | **Extraction semantics:** JSONPath dialect, regex engine/group rules, repeated matches, no matches, header case and malformed body behavior. | Strict single-match for required rules; report ambiguity and missing values. |
| DC-09 | **Correlation proposal policy:** confidence computation/thresholds, approval storage, idempotent regeneration and manual override behavior. | Unapproved rules appear in review report; approved rules only in generated execution output. |
| DC-10 | **Semantic validators:** uniqueness of logical IDs, existence of linked files, link correctness (`source.requestId` before consumers), input CSV column presence, security/path checks. | A separate cross-file validator, in addition to JSON Schema. |
| DC-11 | **Source IDs and manifest:** detailed provenance schema, trace ZIP fingerprint, relative-path rules, stable identity across releases. | Preserve essential source IDs in metadata/YAML; formal JSON manifest follows. |
| DC-12 | **Authentication profile contract:** exact external profile format, provider selection, expiry/refresh and per-VU state API. | Only `authentication.profile` is in scenario YAML; use the standalone authentication requirements document. |

## B. Planned extension / later-phase questions

| ID | Topic / open question | Consideration |
|---|---|---|
| DC-13 | Nested transactions, overlapping transactions, fork/join concurrency, parent/child timing | Approved capability; precise schema is deferred beyond simple two-step prototype. |
| DC-14 | Full extractor/transformation taxonomy: XPath, URL parsing, cookies, regex transformation chains, compound values | D-35 approved; v0.1 uses basic JSONPath, regex, header/cookie extraction shapes. |
| DC-15 | Persistent variables and scopes, storage provider, concurrency control, data lifecycle | Persistence disabled by default. Do not store auth tokens. |
| DC-16 | Conditional branches, loops/polling, asynchronous completion conditions, retries | D-42 and D-18 approved; a linear prototype is an implementation increment, not a requirements change. |
| DC-17 | Shared versioned APIs, reuse across scenarios, operation/workflow registry and migration behavior | D-31–D-38 approved; v0.1 step refs are file-based as a starting point. |
| DC-18 | Differencing of two or more traces, normalized dynamic fields, approvals and release-to-release merges | D-56, D-63, D-28–D-30 approved; complete Phase 2/3 data contracts will be added. |
| DC-19 | More complete assertion DSL and business-state equivalence | D-19 and D-44 approved; v0.1 schema only encodes HTTP status checks. |
| DC-20 | Schema migrations, compatibility rules and changes to `schemaVersion` | Introduce migrations with semantic versions as formats stabilize. |
| DC-21 | Additional capture and protocol adapters: GraphQL payload specifics, XML/multipart, WebSocket and enhanced network sidecar | D-59/D-60 approved scope; stage full representation incrementally. |
| DC-22 | Optional AI review evidence, evidence redaction and confidence provenance | D-50–D-52 approved; optional AI off by default. |
| DC-23 | Comprehensive request/response headers policy, redirects, caching and external third-party replay guardrails | Honor safe defaults and add detailed contracts during integration. |

## Schema decisions that remain intentionally *proposed*

- Draft version string `0.1.0` and exact JSON property names are **working choices**, not approved ADRs.
- JSON Schema `additionalProperties: false` is used at known structures to detect mistakes early; `extensions` allows experimental namespaced additions. TypeScript code should not silently disregard unknown fields.
- The sample currently has flat ordered transactions, step IDs, status-only validations, and a simple correlation rule; this is a prototype subset of the larger approved requirements.
- File naming, folder layout and linkage are examples, not mandatory canonical paths unless subsequently approved.

## Process when Copilot changes a contract

1. Describe the gap/failed test and propose the smallest schema change with an example.
2. Identify affected code generators, parser, runtime and existing examples.
3. If it changes **behavior** or an approved requirement, request an explicit design decision; if it only refines field representation, log the refinement here.
4. Update the appropriate JSON schema and all impacted examples together.
5. Add positive/negative schema validation tests and semantic validation tests.
6. Record compatibility/migration notes and update this open-items table status.

**Relationship to project records:** D-01–D-80 and later accepted D-71–D-80 remain authoritative. D-81–D-126 are separately deferred. Prototype P-01–P-06 are accepted. P-07 is not accepted yet.
