# Playwright Trace-to-API Framework — Authentication and Session Management Requirements

**Document ID:** AUTH-REQ-001  
**Version:** 0.1 — Specialized requirements draft  
**Date:** 2026-10-31  
**Status:** For review. The *confirmed requirements* below reflect the user's explicit direction and existing approved decisions; specific mechanisms and defaults marked **Proposed** require separate design approval.  
**Parent:** `playwright_trace_to_api_main_requirements.md` (v1.0, D-01–D-80)  
**Related decision record:** `playwright_trace_to_api_adr.md`  
**Scope:** Shared authentication, login, token/cookie/session lifecycle, renewal, and security for generated API functional and load tests.

> **Core requirement:** Authentication and session management **must be implemented as a separate, reusable framework capability**, rather than embedded in individual generated scenarios. **Every k6 virtual user (VU) / Locust user (thread-equivalent)** must have its own authentication/session state. **Long-running tests must support token and session renewal** without requiring each scenario to implement that logic.

## 1. Goals

1. Authenticate each logical virtual user independently, using a configured authentication provider.
2. Offer **one common authentication interface** to all reusable API functions, scenarios, and composed user journeys.
3. Automatically acquire, attach, monitor, refresh, and invalidate session credentials and other auth-related state.
4. Keep authentication functioning during long-duration API and load tests, including expired and revoked tokens, subject to configured recovery policies.
5. Prevent credentials or session state from leaking between virtual users, scenarios, files, logs, reports, or distributed load generators.
6. Keep authentication configurable across environments and application releases, while remaining independent of generated business-operation code.

## 2. Confirmed scope vs. proposed design

**Confirmed and inherited from the main requirements:**

- **D-20 / REQ-020:** Discover authentication-related behavior from traces where possible **and** support reusable, configured auth providers; isolate VU sessions; support refresh; handle credentials securely.
- **D-37 / REQ-037:** Reusable functions receive typed inputs/outputs and a shared **per-VU execution context**.
- **D-43 / REQ-043:** Configurable run/VU/iteration/transaction lifecycle hooks; ordinary setup and cleanup excluded from measured business transaction time by default.
- **D-46 / REQ-046:** Protect sensitive information in captured traces, generated artifacts, and reports.
- **D-48–49 / REQ-048–049:** Layered configuration; precedence: **OS environment > CLI > local override > environment-specific YAML > base YAML**.
- **D-67 / REQ-067:** Classify headers/cookies and replace captured auth values with runtime-generated values.
- **D-70–71 / REQ-070–071:** Protect auth values across redirects; external/third-party requests **are not replayed by default** and require explicit authorization.
- **D-73 / REQ-073:** Scenarios are independent by default; composed journeys may intentionally share a **single VU session**.
- **Additional explicit requirement (this document):** Authentication code is **shared by all scenarios**, with per-VU/thread session and refresh handling for long-running tests.

**Proposed details (not new approved ADR decisions):** provider contracts, individual error/fallback rules, credential allocation strategies, renewal buffers, precise storage mechanisms, metric labels, and implementation examples below. These must not silently override existing decisions.

## 3. Scope boundary

**In scope:** API login, access and refresh tokens, session cookies, CSRF/XSRF values, API keys, configurable OAuth/OIDC or SSO providers, token expiry/revocation, relogin, logout/session cleanup, credential references, per-VU identity assignment, safe header injection, auth metrics, diagnostics and validation.

**Out of scope:** Implementing or replacing an identity provider; replaying CAPTCHA or interactive MFA by guessing; universal reproduction of browser-only SSO flows; automatic permission to load-test third-party identity endpoints; hardcoding captured credentials; sharing one captured browser token across VUs. Unsupported interactive flows must be reported and delegated to a configured supported provider or approved test-identity provisioning mechanism.

## 4. Proposed modular architecture

```text
Scenario / Reusable Business Function / Composed Journey
                         |
                  ExecutionContext (per VU)
                         |
               AuthenticationManager
                |     |       |       |
          Provider  Session  Refresh   Credential
          Registry  State    Policy    Resolver
                |       |                  |
        Login / Renew / Logout          Secret Store
                |
         HTTP Adapter (k6 initially; Locust later)
                |
       Application / Approved Identity Endpoint
```

- **AuthenticationManager:** Single application-facing entry point for session acquisition, validity checks, credentials/headers, refresh, invalidation and logout.
- **AuthenticationProvider:** Pluggable implementation for an application or auth protocol; shared by all scenarios needing that provider.
- **VU SessionState:** Mutable state allocated within one VU's execution context, **never in an uncontrolled shared global singleton**.
- **CredentialResolver:** Loads usernames/passwords/client credentials/keys from configured secure sources without embedding secrets in YAML, scripts or reports.
- **HTTP auth adapter:** Adds the correct headers, cookies and CSRF information to requests; avoids blindly forwarding sensitive headers across hosts.
- **Auth telemetry:** Emits structured non-secret lifecycle events and timings, independent of business transaction reporting.

**Proposed initial package layout (illustrative, not mandatory):**

```text
src/auth/
  AuthenticationManager.ts
  providers/             # FormLogin, BearerToken, OAuth, CookieSession, custom
  credentials/           # Secure credential references and per-VU assignment
  session/               # SessionState, expiration and refresh policy
  transport/             # k6 HTTP auth adapter; other adapters later
  telemetry/             # Auth-specific events/metrics
  contracts/             # TypeScript interfaces
```

## 5. Detailed functional requirements

### 5.1 Architecture and reuse

| ID | Requirement | Acceptance criteria |
|---|---|---|
| AUTH-001 | Provide a **standalone reusable authentication module**, independent of each generated scenario. | Payment and Update Address invoke the same login/refresh implementation without duplicating auth code. |
| AUTH-002 | Supply a common provider interface for login, auth application, renewal, invalidation and optional logout. | A provider can be replaced through configuration without modifying scenario logic. |
| AUTH-003 | Reuse auth providers across shared API functions, scenarios and composed journeys. | Customer Search called by two different scenarios uses the configured auth service. |
| AUTH-004 | Support independent scenario sessions by default and deliberate session reuse inside a composed journey. | One VU journey can reuse its login; independent scenarios do not implicitly share auth state. |
| AUTH-005 | Support environment/application/release-specific auth settings without embedding them in generated business code. | Changing auth endpoint or provider config does not require editing generated business operations. |
| AUTH-006 | Support trace-assisted discovery of login, token, cookie, CSRF and renewal patterns, subject to review. | A conversion report identifies proposed auth flows and unresolved fields instead of replaying captured tokens. |

### 5.2 Per-VU identity and session isolation

| ID | Requirement | Acceptance criteria |
|---|---|---|
| AUTH-007 | Each VU/Locust user maintains **independent session state**, including tokens, cookies, CSRF values and expiry. | 100 concurrent VUs cannot read or overwrite one another's runtime sessions. |
| AUTH-008 | Allocate user credentials/identity data through configurable data providers, with unique VU assignment where required. | Distinct credentials can be assigned per VU; any credential sharing is explicit and documented. |
| AUTH-009 | Preserve an authenticated session across transactions and iterations as configured, without requiring relogin for every API call. | A single VU can execute multiple iterations with an existing valid session. |
| AUTH-010 | Separate transaction/iteration variables from VU/session auth state and from explicitly persisted business data. | Clearing iteration data does not accidentally discard a valid VU session. |
| AUTH-011 | Work with multiple load generators without assuming process-wide or cross-pod shared memory. | Two Kubernetes pods cannot accidentally share one in-memory session; identity allocation can avoid collisions. |
| AUTH-012 | Allow multiple auth contexts when an application requires separate service identities or user roles. | One VU can explicitly select the correct role/provider without reusing the wrong credentials. |

### 5.3 Login and credential acquisition

| ID | Requirement | Acceptance criteria |
|---|---|---|
| AUTH-013 | Support configurable authentication strategies, including API form/JSON login, bearer tokens, cookies, API keys and provider-based OAuth/OIDC/SSO where feasible. | Representative tests for each enabled provider obtain usable auth state; unsupported flows fail with an actionable message. |
| AUTH-014 | Acquire credentials from secure runtime references or approved data providers; avoid copying recorded passwords or tokens into generated artifacts. | No plaintext secrets appear in YAML, generated scripts, CSV, manifests or reports. |
| AUTH-015 | Initialize authentication on a configurable lifecycle event, e.g., first protected call or VU/session initialization. | Login occurs according to configured policy and is not accidentally repeated per request. |
| AUTH-016 | Automatically attach required bearer headers, cookies and CSRF values to requests for the correct hosts/scopes. | Protected calls authenticate correctly without scenario-specific token handling. |
| AUTH-017 | Handle authentication redirects and cookie updates safely and consistently with the configured provider. | Cookies are maintained per VU; auth headers are not forwarded to unapproved hosts. |

### 5.4 Expiration, refresh and long-running execution

| ID | Requirement | Acceptance criteria |
|---|---|---|
| AUTH-018 | Track access-token/session expiry using available response metadata or configured validity rules. | Each VU records expiry independently; absence of expiry data is reported and handled by an explicit policy. |
| AUTH-019 | **Automatically refresh or renew authentication for long-running tests**, without requiring scenario code changes. | A multi-hour test can continue across multiple token lifetimes for each VU. |
| AUTH-020 | Allow proactive renewal before expiry and reactive handling of expired/revoked sessions. | Expiring tokens are renewed at a configured margin, and a 401 response triggers the approved recovery path. |
| AUTH-021 | Handle refresh-token rotation and updates to dependent headers/cookies/CSRF data. | The next authenticated request uses the new token set, not a stale value. |
| AUTH-022 | Prevent duplicate or recursive refresh attempts within the same VU/session, including concurrent requests. | A single expiry event does not create an unbounded refresh loop or inconsistent token overwrite. |
| AUTH-023 | Support configurable bounded recovery when refresh fails, such as relogin where permitted, or fail the VU/session. | Invalid refresh credentials do not trigger infinite retries; failure is classified. |
| AUTH-024 | Do not automatically retry state-changing business calls after an authentication error unless retry safety/idempotency is established. | An expired session during Create Payment cannot produce a duplicate payment from blind replay. |
| AUTH-025 | Distinguish expired/invalid authentication (often HTTP 401) from insufficient authorization (often HTTP 403); permit provider-specific exceptions. | Permission errors are not repeatedly “fixed” through unauthorized login loops. |
| AUTH-026 | Support reauthentication after server-side logout, revocation or session invalidation when configuration permits it. | A revoked VU session either recovers safely or fails with a clear reason. |

### 5.5 Security, errors and observability

| ID | Requirement | Acceptance criteria |
|---|---|---|
| AUTH-027 | Apply sensitive-data redaction to traces, analysis reports, runtime logs, error attachments and generated artifacts. | Token/password/cookie values are absent from ordinary logs and published artifacts. |
| AUTH-028 | Keep auth tokens and session cookies **in VU runtime state**; never save them to Phase 2 persistent JSON by default. | Enabling business-data persistence does not silently persist credentials/tokens. |
| AUTH-029 | Explicitly authorize and route calls to external identity providers, consistent with the default **no third-party replay** policy. | External IdP calls are blocked unless approved and configured; the test reports missing authorization. |
| AUTH-030 | Support secure handling of TLS, redirects and auth-header host restrictions through the transport adapter. | An unapproved redirect target receives no sensitive auth header. |
| AUTH-031 | Report login, renewal, relogin, logout and auth failure events independently from application functional assertions. | Logs and metrics show auth failures separately from business API failures. |
| AUTH-032 | Measure auth request timings and attempts; clearly identify whether they contribute to observed transaction elapsed time. | A refresh during Payment is visible, not silently hidden from end-to-end elapsed time. |
| AUTH-033 | Support configurable session cleanup/logout and invalidation, including recovery on failure where feasible. | Session teardown runs on supported lifecycle paths without exposing credentials. |
| AUTH-034 | Make auth failure policy configurable and report whether a VU/iteration/scenario was stopped, recovered or skipped. | Auth failure results cannot be mislabeled as successful business transactions. |

### 5.6 Configuration, interfaces and testability

| ID | Requirement | Acceptance criteria |
|---|---|---|
| AUTH-035 | Define auth configuration separately from business scenario YAML, referenced by provider/profile ID. | The same auth profile is used by multiple generated scenarios. |
| AUTH-036 | Apply existing layered configuration precedence and schema validation, masking secrets in effective-config reports. | OS-env overrides resolve as approved; secrets remain redacted. |
| AUTH-037 | Use typed TypeScript interfaces and injectable providers/transports for unit and integration tests. | Tests can simulate token expiry without requiring live external authentication. |
| AUTH-038 | Maintain provider-level diagnostics on incomplete trace evidence, unsupported flows and configuration errors. | Conversion does not invent an unobserved login/refresh endpoint. |
| AUTH-039 | Generate k6-compatible authentication artifacts; keep the underlying scenario definition target-independent for later Locust support. | k6 bundle uses common auth logic; Locust implementation can implement equivalent contract later. |
| AUTH-040 | Define an explicit authentication contract for each protected API request, independent of transaction measurement and data correlation. | A reusable API operation requests the appropriate auth profile from context without hardcoding token fields. |

## 6. Proposed authentication lifecycle

1. **Create VU context** with identity assignment, provider selection and empty session state.
2. **Before first protected operation:** check session validity; if absent, call provider login/acquisition.
3. **Before subsequent protected operations:** verify token/cookie/session validity; refresh if due.
4. **On credential update:** atomically replace that VU's relevant token/cookie/CSRF state.
5. **On authentication failure:** classify failure; run bounded recovery if configured; do **not** blindly replay non-idempotent business operations.
6. **Between iterations:** retain valid VU session where configured; clear iteration-scoped business values.
7. **On teardown:** optional logout/invalidate session; clear in-memory sensitive state where feasible.

**Illustrative long-running scenario:** VU 1 and VU 2 log in separately, run Payment/Search for 90 minutes, and independently renew their own 15-minute access tokens as needed. Renewal must not replace the other VU's credentials or terminate unrelated scenarios.

## 7. Proposed TypeScript contracts (illustrative, not fixed signatures)

```ts
interface AuthProvider {
  readonly id: string;
  acquire(ctx: AuthContext): AuthState;
  renew?(ctx: AuthContext, current: AuthState): AuthState;
  invalidate?(ctx: AuthContext, current: AuthState): void;
}

interface AuthState {
  accessToken?: string;
  refreshToken?: string;
  expiresAt?: number; // epoch ms, when known
  cookies?: Record<string, string>;
  csrfToken?: string;
  metadata?: Record<string, unknown>;
}

interface AuthManager {
  ensureAuthenticated(ctx: ExecutionContext, profileId: string): AuthState;
  applyAuthentication(ctx: ExecutionContext, profileId: string,
                      request: ApiRequest): ApiRequest;
  handleAuthFailure(ctx: ExecutionContext, profileId: string,
                    response: ApiResponse): AuthRecoveryResult;
}
```

**Integration principle:** `searchCustomer(ctx, input)`, `makePayment(ctx, input)`, and `updateAddress(ctx, input)` call the shared API/HTTP layer. That layer asks `AuthManager` for valid authentication **for that VU**, so no scenario implements `login()` or `refreshToken()` itself.

**k6 constraint:** Do not use run-level `setup()` to obtain one user token and distribute it to all VUs. k6 VUs have isolated runtime state, and standard VU JavaScript cannot rely on writes to a common JSON file during execution. A VU should acquire/renew its own session or use an explicitly approved independent identity-allocation mechanism.

## 8. Proposed configuration example

```yaml
authentication:
  defaultProfile: applicationUser
  profiles:
    applicationUser:
      provider: formLogin
      loginEndpoint: /api/auth/login
      refreshEndpoint: /api/auth/refresh   # Only when supported by the app
      credentials:
        source: vuData
        usernameField: username
        passwordRef: env:TEST_USER_PASSWORD
      session:
        scope: virtualUser
        login: lazy
        reuseAcrossIterations: true
        proactiveRefresh: true
        refreshBeforeExpirySeconds: 60     # Proposed example, not accepted default
        maxRecoveryAttempts: 1             # Proposed example, not accepted default
      token:
        location: responseBody
        accessTokenPath: $.access_token
        refreshTokenPath: $.refresh_token
        expiresInPath: $.expires_in
      externalEndpoints:
        allowlist: []  # Default: no external IdP replay
      metrics:
        reportSeparately: true
```

The example deliberately contains **no captured real secrets**. Provider endpoints and response paths are placeholders, not assumptions about the user's application. Numeric values shown are **illustrative proposals**.

## 9. Acceptance and verification scenarios

| Test | Given / When | Expected result |
|---|---|---|
| AT-AUTH-01 — Shared implementation | Payment and Address scenarios both need login | Both use one configured auth service and provider; no duplicate scenario-specific login code. |
| AT-AUTH-02 — VU isolation | 100 VUs use distinct identities | Each VU uses only its assigned cookies/tokens/CSRF values. |
| AT-AUTH-03 — Long duration | Test runs longer than multiple token lifetimes | Every affected VU renews independently and continues valid business operations. |
| AT-AUTH-04 — Rotating refresh token | IdP returns new access and refresh tokens | Next refresh uses the rotated refresh token. |
| AT-AUTH-05 — Refresh failure | Refresh token invalid or session revoked | Controlled relogin/failure according to policy; no unbounded retries. |
| AT-AUTH-06 — Unsafe replay protection | POST payment returns auth failure | No blind POST retry; explicit idempotency approval required. |
| AT-AUTH-07 — Journey reuse | Search → Payment → Address within same VU journey | One valid session is reused across the sequence unless renewal is necessary. |
| AT-AUTH-08 — Independent scenarios | Search and Payment run in separate k6 scenarios | No assumption of shared VU memory or tokens. |
| AT-AUTH-09 — Secrets | Capture/report/persistence enabled | No plaintext credentials or active tokens in generated/persisted files. |
| AT-AUTH-10 — External IdP safety | Authentication URL points to external host | Authentication traffic blocked unless host is explicitly approved. |
| AT-AUTH-11 — Observability | Refresh occurs during a business transaction | Auth timings/failures identifiable; end-to-end elapsed-time accounting is explicit. |
| AT-AUTH-12 — Provider substitution | Different environment uses OAuth instead of form login | Provider/config update does not require rewriting scenario business logic. |
| AT-AUTH-13 — Trace gap | Browser trace lacks refresh traffic | Framework identifies missing evidence and requests provider configuration; does not fabricate a refresh protocol. |

## 10. Additional decisions to resolve later (NOT approved yet)

1. **AUTH-TBD-01 — Initial required provider list:** Which forms of login (form/API, cookie/CSRF, OAuth client credentials, OAuth user flows, SSO) must ship in the first milestone?
2. **AUTH-TBD-02 — Identity allocation:** Must VUs have unique users by default, or may credentials intentionally be shared under specified workload models?
3. **AUTH-TBD-03 — Proactive refresh margin:** Fixed number of seconds, percent of token lifetime, or configurable per provider?
4. **AUTH-TBD-04 — Refresh failure recovery:** When to relogin, when to stop an iteration/VU, and maximum attempts?
5. **AUTH-TBD-05 — Authentication workload accounting:** Include login/refresh load as separate server traffic; which end-to-end and business timing metrics should include renewal delays?
6. **AUTH-TBD-06 — Interactive SSO/MFA:** Approved test-identity or token-provisioning mechanism where direct API automation is unsupported.
7. **AUTH-TBD-07 — Distributed identity management:** Credential pools, unique assignment and lease recovery across Kubernetes load generators.
8. **AUTH-TBD-08 — Session shutdown:** Should logout execute per VU, per journey, or only when explicitly configured?

These questions are **specific to the authentication subsystem** and do not change the accepted D-01–D-80 record. They can be incorporated into the central TBD backlog during a later revision if requested.

## 11. Definition of done

The authentication module can be considered ready for its initial supported provider set when:

- Multiple generated scenarios call the **same** authentication interface.
- Each virtual user has **independently managed credentials and session state**.
- Token/session expiration, refresh and approved recovery are validated in a **long-running concurrent test**.
- No raw secrets leak into artifacts, diagnostics or persisted business data.
- The module passes the relevant acceptance tests above and works in a k6-compatible build.
- Provider limitations, unsupported interactive flows and unresolved configuration decisions are documented.

---

**Cross-document maintenance:** This is a *supplement* to the main requirements, not a replacement. Once reviewed and accepted, add a reference to this document under the main specification's authentication requirement (D-20 / REQ-020); do not renumber the existing 80 decisions or treat the proposed AUTH-TBD items as accepted ADRs.
