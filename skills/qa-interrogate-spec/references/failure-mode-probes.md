# 10-Class Failure Mode Spec Probes

## Table of Contents

- [1. Round 0 Framing Questions (Severely Underspecified Inputs)](#1-round-0-framing-questions-severely-underspecified-inputs)
- [2. Dependency-Frontier Grilling Rules](#2-dependency-frontier-grilling-rules)
- [3. Class-by-Class Spec Probes & Code-Assisted Lookup Cues](#3-class-by-class-spec-probes--code-assisted-lookup-cues)
  - [3.1 Spec Ambiguity](#31-spec-ambiguity)
  - [3.2 Implicit Business Rule](#32-implicit-business-rule)
  - [3.3 Boundary & Input Validation Defect](#33-boundary--input-validation-defect)
  - [3.4 Broken State Transition](#34-broken-state-transition)
  - [3.5 Cross-Module Side Effect](#35-cross-module-side-effect)
  - [3.6 Contract / Integration Drift](#36-contract--integration-drift)
  - [3.7 Concurrency Defect](#37-concurrency-defect)
  - [3.8 Auth & Permission Leak](#38-auth--permission-leak)
  - [3.9 Migration & Compatibility Defect](#39-migration--compatibility-defect)
  - [3.10 Silent Failure](#310-silent-failure)
- [4. Supplemental Scalability, Observability & UI/a11y Spec Probes](#4-supplemental-scalability-observability--uia11y-spec-probes)

---

## 1. Round 0 Framing Questions (Severely Underspecified Inputs)

Trigger Round 0 only when the input lacks a clear actor, trigger, or primary happy/failure boundary (for example, a one-line ticket title or a single mockup screen). Ask 3 to 5 concise questions before starting the 10-class sweep:

1. **Primary Actor & Permission Tier:** Who triggers this flow (`unauthenticated`, `member`, `admin`, `webhook`, `cron`), and which tenant/ownership boundary applies?
2. **Trigger & Entry Point:** Where does the flow begin (UI action, REST/GraphQL endpoint, background job, inbound webhook), and what preconditions must already hold?
3. **Core Success Outcome:** What observable UI/API response and persisted state change prove the flow succeeded?
4. **Primary Failure & Rollback Boundary:** What happens when validation, authorization, or a downstream dependency fails mid-flow?
5. **Target Boundary & Non-Goals:** Which entities, platforms, or legacy behaviors are explicitly excluded from this change?

---

## 2. Dependency-Frontier Grilling Rules

When running **Interactive Frontier Grilling**, avoid dumping 25 questions at once. Order rounds along the dependency frontier:

- **Frontier 1 (Foundations):** Actor/Auth (`Auth & Permission Leak`), primary lifecycle states (`Broken State Transition`), and ambiguous definitions (`Spec Ambiguity`). Answers here reshape every downstream rule.
- **Frontier 2 (Contracts & Invariants):** Input limits (`Boundary & Input Validation Defect`), payload/failure contracts (`Contract / Integration Drift`), and domain invariants (`Implicit Business Rule`).
- **Frontier 3 (Resilience & Ripple):** Parallel submissions (`Concurrency Defect`), downstream mutations (`Cross-Module Side Effect`), legacy records (`Migration & Compatibility Defect`), and mid-flow failures (`Silent Failure`).

For every question `Q1..Qn`, include:
- A single focused decision point.
- A concrete recommended default prefixed with `➡️` so the user can reply concisely (e.g., `"Accept all defaults except Q3: allow retry for 24h"`).
- Traceability to the impacted `Failure Mode` class.

---

## 3. Class-by-Class Spec Probes & Code-Assisted Lookup Cues

### 3.1 Spec Ambiguity
- **Probes:**
  - Are units, currencies, rounding modes (half-up vs truncate), timezones (UTC vs user-local), and date inclusivity (`<=` vs `<`) stated?
  - Are sorting order, tie-breakers, empty states, and user-facing failure copy specified?
  - Do two paragraphs, UI labels, or Figma annotations contradict one another?
- **`Code-Assisted` Read-Only Cues:** Compare spec terms against `GLOSSARY.md`, existing UI copy, and existing field names/enums to catch naming drift.
- **`Spec-Only` Unknown Template:** `AMB-*: Confirm exact unit/timezone/rounding and failure message copy for <flow>.`

### 3.2 Implicit Business Rule
- **Probes:**
  - Do quotas, daily/monthly caps, cooldowns, cutoff windows, soft-delete rules, or tier-based eligibility already govern this entity?
  - Does another channel (admin portal, mobile app, scheduled cleanup job) enforce rules omitted from this spec?
- **`Code-Assisted` Read-Only Cues:** Inspect domain validators, constants/config modules, DB check/unique constraints, and scheduled workers referencing the named entity. Expose any rule enforced in code that the spec omits or contradicts as Spec-vs-Code drift.
- **`Spec-Only` Unknown Template (`Unverified-in-Spec`):** `Unverified-in-Spec (needs dev/code check): Confirm whether existing quotas, cutoff windows, or uniqueness rules on <entity> still apply here.`

### 3.3 Boundary & Input Validation Defect
- **Probes:**
  - Are min/max lengths, numeric min/max/decimal precision, empty vs `null` vs whitespace-only strings, and leading/trailing trim rules defined?
  - What about Unicode/emoji/RTL characters, special symbols, timezone/DST/leap-day dates, file size/MIME type limits, and pagination (`page=0`, `limit=0`, `limit > max`)?
  - Are client-side and server-side validation limits identical?
- **`Code-Assisted` Read-Only Cues:** Inspect request schemas (`zod`, `joi`, `pydantic`, DTO validators, OpenAPI constraints) and DB column types (`VARCHAR(n)`, `DECIMAL(p,s)`, `NOT NULL`).
- **`Spec-Only` Unknown Template:** `AMB-*: Define min/max bounds, whitespace handling, and rejection status/message for <field>.`

### 3.4 Broken State Transition
- **Probes:**
  - Is every allowed and forbidden `(current_state, action) -> next_state` pair defined?
  - What happens on cancel, expire, retry, or re-open from terminal or intermediate states?
  - If step 2 of 3 fails, does the entity roll back cleanly or get stuck in an intermediate status?
- **`Code-Assisted` Read-Only Cues:** Inspect status enums, state transition guards, and database writes around the named entity to verify whether the spec misses an existing status value (e.g., `pending_verification`, `archived`).
- **`Spec-Only` Unknown Template:** `AMB-*: Provide the full allowed/forbidden transition matrix for <entity>, including retry and cancellation from <state>.`

### 3.5 Cross-Module Side Effect
- **Probes:**
  - Which notifications (email, SMS, push, in-app), audit logs, analytics events, search indexes, caches, billing/inventory ledgers, or webhooks must trigger—or explicitly NOT trigger?
  - Does updating or deleting a parent record cascade to child entities or active sessions?
- **`Code-Assisted` Read-Only Cues:** Search callers, event emitters, queue producers, cache invalidation keys, and shared tables touched by the named handler/entity.
- **`Spec-Only` Unknown Template (`Unverified-in-Spec`):** `Unverified-in-Spec (needs dev/code check): Confirm which audit logs, caches, billing/inventory ledgers, notifications, or webhooks subscribe to <action>.`

### 3.6 Contract / Integration Drift
- **Probes:**
  - Are request/response schemas, HTTP status codes, failure payload structure (`code`, `message`, `field`), and nullable vs omitted fields explicit?
  - For third-party integrations or webhooks: what timeout, retry/backoff, signature verification, and fallback behavior apply when the partner returns malformed data or 5xx?
- **`Code-Assisted` Read-Only Cues:** Inspect OpenAPI/GraphQL schemas, API serializers, client fetch types, and external service adapters named in the spec.
- **`Spec-Only` Unknown Template:** `AMB-*: Specify status codes, failure payload fields, and third-party timeout/fallback behavior for <endpoint/integration>.`

### 3.7 Concurrency Defect
- **Probes:**
  - What happens on double-click / duplicate submit, network retry with the same payload, or concurrent edits by two users on the same record?
  - Is an idempotency key, optimistic lock (`version`/`updated_at`), or pessimistic lock required?
  - Can a background worker run simultaneously with a user action on the same record?
- **`Code-Assisted` Read-Only Cues:** Check for idempotency-key headers/tables, database transactions, `SELECT ... FOR UPDATE`, or version columns on the named entity.
- **`Spec-Only` Unknown Template:** `AMB-*: Specify duplicate-submit idempotency and concurrent-edit conflict behavior (last-write-wins vs 409 Conflict) for <action>.`

### 3.8 Auth & Permission Leak
- **Probes:**
  - For every role (`unauthenticated`, non-owner `member`, cross-tenant user, `admin`, service token), is allow/deny (`401` vs `403` vs `404`) specified?
  - Does every query/mutation enforce tenant and ownership isolation (preventing IDOR)?
  - Could failure messages, exports, or logs expose sensitive PII, internal IDs, or credential hints?
- **`Code-Assisted` Read-Only Cues:** Inspect route middleware, policy/RBAC decorators, and query `WHERE` tenant/owner filters on the named routes/entities.
- **`Spec-Only` Unknown Template:** `AMB-*: Define the role/tenant permission matrix and expected 401/403/404 response for unauthorized access to <resource>.`

### 3.9 Migration & Compatibility Defect
- **Probes:**
  - How are existing or legacy dirty records handled if new required fields, enums, or constraints are introduced?
  - During rolling deploy skew (old UI talking to new API, or old worker reading new rows), what must stay backward-compatible?
  - If gated behind a feature flag, what happens when the flag toggles off mid-lifecycle?
- **`Code-Assisted` Read-Only Cues:** Inspect recent migrations, nullable defaults, feature-flag checks, and API version headers around the named tables/routes.
- **`Spec-Only` Unknown Template (`Unverified-in-Spec`):** `Unverified-in-Spec (needs dev/code check): Confirm backfill rules for existing <entity> records and behavior under rolling deploy or feature-flag toggle.`

### 3.10 Silent Failure
- **Probes:**
  - When a persistence write, queue publish, webhook, or third-party call fails mid-flow, does the system return an explicit failure (`4xx`/`5xx`/UI alert) or schedule visible retry/compensation?
  - Are non-critical side effects (e.g., analytics) separated from critical state changes so partial failures require explicit error signaling (`4xx`/`5xx` or UI alert), retry, or compensation instead of an HTTP 200 or misleading success toast?
- **`Code-Assisted` Read-Only Cues:** Inspect `try/catch` blocks, `.catch()` handlers, and async worker failure paths in the named flow for empty catches or fallback-success returns.
- **`Spec-Only` Unknown Template:** `AMB-*: Specify explicit error signaling (4xx/5xx or UI alert), retry, or compensation when <downstream step> fails so partial failures surface cleanly.`

---

## 4. Supplemental Scalability, Observability & UI/a11y Spec Probes

Apply these supplemental lenses inside the 10 classes above whenever the spec involves lists/exports, background jobs, third-party calls, or user-facing UI:

- **Performance & Resource Bounds (`Boundary & Input Validation Defect` / `Implicit Business Rule`):** Are max batch/export sizes, pagination caps, query timeouts, and rate limits defined?
- **Observability & Telemetry (`Silent Failure` / `[Side-Effects]` `Test Oracle`):** Are failure metrics, dead-letter alerts, and correlation IDs specified for async failures—without logging PII or credentials?
- **UI, Accessibility (a11y) & Browser State (`Boundary & Input Validation Defect` / `Concurrency Defect`):** Are keyboard-only flows, screen-reader validation errors, browser back/refresh mid-submit, multi-tab stale state, and Unicode/Vietnamese encoding covered?
