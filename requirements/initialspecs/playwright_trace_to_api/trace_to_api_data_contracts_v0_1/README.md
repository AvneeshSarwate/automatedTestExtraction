# Trace-to-API — Draft Data Contracts v0.1

**Status:** Working implementation contract / **NOT a finalized ADR**  
**Date:** 2026-10-31  
**Purpose:** Give GitHub Copilot stable initial data shapes, while retaining open design questions for review during development.

## Contracts

| File | Role | Required in prototype? |
|---|---|---|
| `schemas/metadata.schema.json` | Schema for optional Playwright execution/transaction JSON sidecar | Metadata file optional (but use for annotated prototype) |
| `schemas/scenario.schema.json` | JSON Schema to validate parsed `scenario.yaml` object | Yes |
| `schemas/correlations.schema.json` | JSON Schema for automatically discovered and reviewed extraction rules | Yes for scenarios using correlation |

All three are JSON Schema **draft 2020-12** with `schemaVersion: "0.1.0"`. `0.1.0` is a proposed schema identifier, **not a newly approved architecture decision**. Schemas use strict known fields and an optional `extensions` escape hatch. Schema URLs under `example.invalid` are local identifiers, not live hosted URLs.

## Sample workflow

The `examples/create-customer` directory contains:

- `metadata.json`: optional Playwright transaction/test sidecar;
- `scenario.yaml`: a transaction with two ordered request references;
- `requests/*.json`: **editable request templates** with `${customerName}` CSV and `${customerId}` correlation references;
- `responses/*.json`: **sanitized recorded reference responses**, not mocked/runtime responses and not automatic exact-match expectations;
- `data/customers.csv`: explicitly mapped input values (`dataId` key);
- `correlations.json`: extract `customerId` from the first response for the second request.

The original `trace.zip` is deliberately **not supplied**. In a real conversion it remains immutable source evidence; it is referenced in metadata and provenance. The sample response ID is fictitious. **Captured authentication tokens, cookies and passwords must never be copied into these example files.**

## Prototype behavior / guardrails

1. Input CSV field-to-request mapping is **explicit** in Prototype 1 (P-01); automatic CSV-column discovery remains later scope.
2. CSV selection can use a caller-supplied `dataId` or automatic allocation (P-02). Configuration of the selection policy comes from runner/CLI settings, not hardcoded captured values.
3. Capture evidence lives in immutable `trace.zip`; generated request templates are editable and managed separately (P-03).
4. Authentication uses a **shared profile** and a reusable per-VU authentication manager with login/refresh (P-04). No login credentials/tokens are embedded in scenario or correlation files.
5. Correlation discovery starts with one trace, with optional second-trace evidence (P-05, P-06). A rule can be `proposed`, `approved` or `rejected`; **only approved rules should affect runnable output by default** until an explicit approval policy is finalized.
6. `correlations.json` as a separate referenced file is the **proposed P-07 choice, not yet confirmed**. If P-07 changes, update file layouts and schema references without changing the underlying rule model.
7. Reference responses are **evidence**. The only assertions in the sample are explicit `httpStatus` checks. Do not infer exact values from captured response bodies.
8. Variable substitution and extraction must be resolved **per VU/session/iteration** and never into shared mutable global state.
9. External network calls remain **blocked by default** unless explicitly approved (D-71).
10. Use safe relative paths. Before reading referenced files, implementations should resolve them under a configured scenario root, reject path traversal, and report missing references.

## Validation

- Parse `scenario.yaml` to a JavaScript object, then validate against `scenario.schema.json` (for example, YAML parser + Ajv 2020).
- Validate `metadata.json` and `correlations.json` against their respective JSON schemas.
- Additional **semantic checks** are required beyond schema validation: uniqueness of IDs, reference existence, dependency order, extractor/source consistency, CSV headers/row keys, safe paths, and no secrets.
- Example code and schemas are **drafts**. Changes during implementation must update the corresponding schema, examples and `OPEN_ITEMS.md`, with explicit version/compatibility notes.

See [`OPEN_ITEMS.md`](OPEN_ITEMS.md) for known unresolved design questions, grouped by prototype-blocking versus future enhancement. The confirmed requirements and ADR remain the authoritative source for accepted architecture decisions.
