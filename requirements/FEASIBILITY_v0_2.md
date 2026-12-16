# Playwright Trace CLI Text Extraction Feasibility — Revised v0.2

**Status:** Promising for Prototype 1; **actual CLI output compatibility and completeness are not yet verified**.  
**Updated:** 2026-10-31  
**Scope:** Using Playwright's text-based trace CLI as a potential *input adapter* to a TypeScript Trace-to-API converter.

## 1. Revised conclusion

**Keeping request and response content in separate files is an explicit project design goal, not a deficiency of the trace CLI.** The YAML scenario should describe execution flow and reference files; it should not embed large HTTP payloads. Accordingly, Playwright's CLI output referring to external request/response body resources can be useful and may simplify Prototype 1.

The remaining question is **not** whether the CLI prints body bytes inline. It is whether the combination of:

1. Request listing (`trace requests`),
2. Individual request details (`trace request <id>`),
3. Every referenced body/resource file,
4. Action information (`trace actions`) and our transaction metadata sidecar,

provides a **complete, consistently parseable, correctly linked** representation of the HTTP operations we need.

**Current recommendation:** Explore a CLI-text-plus-resources ingestion adapter for quick prototyping, while retaining the original `trace.zip` as immutable evidence and keeping direct ZIP parsing available as the fallback. Both adapters should output the same normalized request/response structures. Do not treat the CLI output as a stable machine-readable API without version-specific verification.

## 2. Proposed output organization

```text
customer-search/
  scenario.yaml                  # Flow, business transactions, request/response references
  metadata.json                  # Test identity, transaction and step markers
  correlations.json              # Variable extraction and substitution rules
  data/
    customers.csv                # Input parameters
  requests/
    createCustomer.json          # Normalized HTTP request metadata + bodyRef
    getCustomer.json
  responses/
    createCustomer.json          # Normalized status/headers/timing + bodyRef
    getCustomer.json
  payloads/
    createCustomer.request.json  # Large bodies may be externalized here
    createCustomer.response.json
    getCustomer.response.json
  source/
    trace.zip                    # Immutable original capture
```

- `scenario.yaml` stays small: it holds transaction/step order and references, not large HTTP payloads.
- Request and response **envelopes** are separate JSON files containing method/URL, headers, status, timing, and references to payloads where needed.
- Body resources in text-CLI output may be **temporary extraction artifacts**; import/copy them into stable, sanitized paths under the project output directory. Never assume the CLI's resource path remains valid after its session ends.
- Body files need not always be separate from request/response envelopes: use the project's previously approved hybrid payload policy (small content may be inline, large/reusable content external). The preferred prototype default is separate request/response files.
- Preserve request identifiers and their mapping to source trace entries so that timing, action association, later diffs, and correlation are traceable.

### Minimal scenario example

```yaml
schemaVersion: "1.0"
scenario:
  id: customer-search
transactions:
  - id: customer-search
    steps:
      - id: createCustomer
        requestRef: requests/createCustomer.json
        responseRef: responses/createCustomer.json
      - id: getCustomer
        requestRef: requests/getCustomer.json
        responseRef: responses/getCustomer.json
```

The captured response is **reference evidence** for analysis and initial validation suggestions; it is **not** a literal response to replay, nor a mandate to assert every captured value.

## 3. Evidence and reproducibility limits

Files in this feasibility package (`requests.txt`, `request-1.txt`, `request-2.txt`, `sample/resources/*`) are **representative, constructed fixtures**—NOT actual stdout captured from a specific Playwright version. Their shape is informed by Microsoft's trace CLI tests, but the demonstration does **not** certify compatibility with a genuine CLI run.

Source for documented CLI behaviors/test cases: https://github.com/microsoft/playwright/blob/main/tests/mcp/trace-cli.spec.ts

The local demonstration `node parser-demo.mjs` parses two sample requests, metadata, headers, body-resource references and JSON bodies, and finds a candidate response value reused in a later URL.

## 4. Feasibility matrix — judged as text + linked resources

| Required capability | Text CLI + resources | Remaining issue to verify |
|---|---|---|
| Request enumeration and order | **Likely usable** | Every recorded request is listed, including repeats and failures; completeness against ZIP |
| HTTP method, URL, status | **Demonstrated on representative fixture** | Verify exact syntax and abnormal/no-response cases |
| Request start and overall duration | **Demonstrated on representative fixture** | Precision, units, clock basis, missing/in-flight requests |
| Complete request headers | **Indicated by CLI detail output** | Header repetitions, multiline values, redaction and escaping |
| Complete response headers | **Indicated by CLI detail output** | Duplicate headers, redirects, missing responses |
| Request/response bodies | **Possible using separate resource files** | Resolve every resource reference; truncation, compression, encoding and absent bytes |
| JSON, XML, form, multipart, binary bodies | **Unproven beyond simple JSON** | Preserve bytes/content types, boundaries, file attachment data; do not infer missing content |
| Response-to-later-request correlation | **Candidate detection works on sample** | Stable request mapping, false-positive control, validation on actual trace |
| DNS/connect/TLS/TTFB timing phases | **Not verified** | Determine whether exposed by details or require direct `.network` parsing |
| Request ↔ UI action/transaction attribution | **Requires additional sources** | Integrate `trace actions` and `metadata.json`, timestamp/initiator evidence |
| Stable machine-readable identifiers | **Not guaranteed** | CLI ordinal may not be a stable persistent identity across runs/versions |
| Replay-ready normalized request/response files | **Feasible in principle** | End-to-end conversion/replay against a real application trace |

**Interpretation:** Separate body files make the representation compatible with our desired artifact layout; they **do not establish** that text-based CLI output exposes all capture data or is a stable input contract.

## 5. Suggested TypeScript converter pipeline

```text
Original Playwright trace.zip
      |
      +--> CLI adapter: requests + request details + linked resources
      |       (provisional; test against installed Playwright version)
      |
      +--> ZIP adapter: direct .network + resources extraction
              (fallback / completeness reference)
      |
      v
Normalized network records (stable internal IDs and source refs)
      |
      +--> requests/*.json and responses/*.json
      +--> payloads/* as needed
      +--> scenario.yaml (flow and references)
      +--> correlations.json (discovered or reviewed rules)
      +--> data/*.csv (explicit Prototype 1 parameters)
```

The adapter should normalize external body references into stable paths, retain relevant capture timing and source links, identify any missing payloads, and never synthesize missing values. Authentication tokens and other sensitive data must be sanitized before writing generated artifacts.

## 6. What the current parser demo actually proves

Run from this directory:

```bash
node parser-demo.mjs
```

It checks the two **constructed** requests and successfully parses:

- HTTP method, URL, status, start offset, duration;
- Request and response headers;
- Referenced JSON request and response bodies;
- A possible `customerId` dependency between the first response and a later request URL.

It does **not** yet test genuine stdout, full network timing phases, multiple redirects, multipart/binary, failures, parallel/overlapping requests, caching, or action/transaction attribution. The demo parser's regular expression is deliberately narrow and **must not be treated as production-ready**.

## 7. Next practical experiment / acceptance gate

Use a real Playwright Test `trace.zip` for a short workflow containing at least one POST, a dynamic ID reused by a subsequent GET, and transaction annotations if available.

1. Record the Playwright version and capture the original ZIP unchanged.
2. Export **all** request-list entries; fetch each request detail; preserve/copy all referenced resources into a self-contained fixture directory. Save action output as well.
3. Independently inspect ZIP network records and compare **counts, ordering, methods, URLs, statuses, headers, body presence/bytes, and available timings**. Include repeated, failed, and redirected requests if present.
4. Verify missing-body/resource references are reported as errors or explicit gaps, not silently ignored.
5. Validate request-to-response linking and response-to-request correlation against the original capture; inspect transaction mapping with `metadata.json`.
6. Validate that the normalized output can generate separate request/response files and an executable Playwright API scenario.
7. Check for sensitive data in all generated files and redact or replace it with runtime secret references.
8. Run the check against at least one additional supported Playwright CLI version before claiming broadly stable parsing.

**Adoption gate:** Use CLI text as the initial converter input only if these completeness checks pass for the supported Playwright version(s) and target payload types. Otherwise use direct ZIP parsing. Preserve both approaches behind the same parser interface.

## 8. Decision status

- **Confirmed project requirement:** Keep scenario YAML focused on workflow/control, with requests and captured responses in separate files; large body payloads may be externalized.
- **Approved Prototype 1 features:** Explicit CSV input parameterization and automatic correlation discovery (single trace, optionally supplemented by a second trace).
- **Not yet decided/verified:** Text CLI as the *primary* ingestion format; real-world completeness and output stability remain open.
- **No change to original trace requirement:** `trace.zip` remains the immutable source of evidence.
