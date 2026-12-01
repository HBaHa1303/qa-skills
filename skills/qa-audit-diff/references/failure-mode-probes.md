# Diff Forensics Probes & Heuristics

## Table of Contents

- [1. Large-Diff Tier Classification Cues](#1-large-diff-tier-classification-cues)
- [2. 1-Hop Caller & Sibling-Pattern Sweep Cues](#2-1-hop-caller--sibling-pattern-sweep-cues)
- [3. 10-Class Failure Mode Diff Probes](#3-10-class-failure-mode-diff-probes)
- [4. Diff Test-Gap & False-Confidence Heuristics](#4-diff-test-gap--false-confidence-heuristics)
- [5. Supplemental Scalability, Observability & UI/a11y Diff Probes](#5-supplemental-scalability-observability--uia11y-diff-probes)

---

## 1. Large-Diff Tier Classification Cues

Activate Tier 1 / Tier 2 partitioning whenever the resolved diff exceeds **`15` files** or **`600` changed lines** (additions + deletions).

| Tier | Audit Depth | Target File & Change Signals |
|---|---|---|
| **Tier 1 (Deep Audit)** | Full diff-hunk analysis, 1-hop `Blast Radius`, sibling sweep, 10-class `Failure Mode` classification | Auth/authz middleware & session guards; DB migrations, schemas, seeds & raw SQL; state enums/transitions & workflows; persistence, billing, payments & external HTTP/webhook I/O; public APIs, DTOs, serializers & event schemas; feature flags, env-driven routing & background job/cron handlers |
| **Tier 2 (Surface Scan)** | Quick sanity scan for accidental logic/secret leaks; log explicitly in `Blind Spots` | Pure UI copy/i18n text, CSS/styling tokens, formatting/lint-only whitespace changes, static media/icons, lockfiles, generated build artifacts, pure snapshot/fixture data |

**Escalation rule:** Promote any Tier 2 file to Tier 1 immediately if its surface scan reveals inline event handlers, conditional rendering around permissions, embedded SQL/API calls, or literal credentials (never echo secret values—redact per the **No Raw Secrets Rule**).

---

## 2. 1-Hop Caller & Sibling-Pattern Sweep Cues

### Static / Typed Codebases
- **Symbol references:** Search for modified function, method, class, type, enum, or constant names across routes, controllers, services, workers, and UI clients.
- **Route & event mounts:** Check router tables, GraphQL resolvers, queue/topic subscribers, and webhook registries invoking or emitted by changed handlers.
- **Shared types & DTOs:** Inspect every producer and consumer of altered request/response interfaces or database model definitions.

### Dynamic / Messy Codebases (`Opaque` Edge Handling)
- **String & path greps:** Search for route URL fragments, event/topic string literals, SQL table/column names, and config/feature-flag keys touched in the diff.
- **Middleware & wrapper chains:** Check global vs. per-route middleware arrays or decorators when adding or modifying endpoints.
- **Dynamic dispatch guardrail:** When callers rely on reflection, computed property names, external SaaS webhooks, or out-of-repo DB triggers that cannot be verified statically, stop guessing and tag the unresolved edge **`Opaque`** in both `Outward Blast Radius` and `Blind Spots`.

### Sibling-Pattern Sweep Checklist
1. Did the diff add an auth, tenant, rate-limit, or null/range guard to one endpoint/handler? Search sibling handlers in the same module or resource family for the missing guard.
2. Did the diff fix an off-by-one, rounding, timezone, or status transition in one path (e.g., `POST /orders`)? Check parallel paths (e.g., `PATCH /orders`, bulk import, cron job, retry worker).
3. Did the diff change a shared helper's return shape, thrown exception, or nullability? Inspect all 1-hop callers for unchecked assumptions.

---

## 3. 10-Class Failure Mode Diff Probes

### 1. Spec Ambiguity
- **Diff signals:** Changed default values, thresholds, copy, or branching without a linked spec, ticket rationale, or `GLOSSARY.md` alignment; behavior contradicting existing domain terms.
- **Probe:** Can an unambiguous multi-layer `Test Oracle` be stated from the diff and PR context alone? If not, log `RISK-*` as `Spec Ambiguity`.

### 2. Implicit Business Rule
- **Diff signals:** Hardcoded magic numbers, cutoff windows, overrides, or conditional bypasses added or removed in one handler.
- **Probe:** Does an existing invariant in `GLOSSARY.md`, `docs/qa/context.md`, or sibling code contradict the new rule?

### 3. Boundary & Input Validation Defect
- **Diff signals:** Altered regexes, schema validators, `>` vs. `>=`, pagination offsets, string trim/empty/null checks, file size/MIME limits, or numeric precision.
- **Probe:** Test mental boundary inputs: `0`, `-1`, `null`, `undefined`, empty string/array, max length, Unicode, and missing optional fields.

### 4. Broken State Transition
- **Diff signals:** Added/renamed status enum values, removed preconditions before state updates, early returns between multi-step writes, or new retry/cancel branches.
- **Probe:** Check whether partial failure leaves records stuck in an intermediate state or allows illegal transitions (e.g., `cancelled -> paid`).

### 5. Cross-Module Side Effect
- **Diff signals:** Modified shared helper signatures, cache keys/TTLs, event payloads, audit logs, inventory/billing counters, or shared DB tables.
- **Probe:** Trace 1-hop consumers of that table, cache, event, or helper to see which unchanged workflow receives altered state or skips invalidation.

### 6. Contract / Integration Drift
- **Diff signals:** Renamed/removed JSON fields, changed nullability, altered HTTP status codes or error envelopes, or changed webhook/SDK payload expectations.
- **Probe:** Check whether frontend clients, mobile consumers, external webhooks, or downstream services in the repo were updated in lockstep.

### 7. Concurrency Defect
- **Diff signals:** Check-then-act queries outside a transaction, read-modify-write without row/optimistic locking, missing idempotency keys on retries/webhooks, or module-level mutable state across async calls.
- **Probe:** Trace what happens when two identical requests or parallel workers hit the changed code simultaneously.

### 8. Auth & Permission Leak
- **Diff signals:** New routes missing auth/role middleware, `WHERE` clauses dropping `tenant_id`/`user_id` filters, broadened wildcard permissions, serialized sensitive fields, or literal secrets/tokens in code/configs.
- **Probe:** Never echo any discovered secret literal; redact and flag by `file:line` and variable name. Check IDOR and unauthenticated fallback paths.

### 9. Migration & Compatibility Defect
- **Diff signals:** `NOT NULL` columns added without default/backfill, dropped/renamed columns still read by running instances, type narrowing, or unmigrated legacy enum values.
- **Probe:** Evaluate rolling-deploy skew (old code + new schema, and new code + legacy rows) and rollback safety.

### 10. Silent Failure
- **Diff signals:** New `try/catch` blocks logging and returning `null`/`[]`/HTTP `200`, unawaited promises or fire-and-forget workers without failure handling, or fallback defaults masking persistence failure.
- **Probe:** Ask what the caller and user observe when the DB write, queue publish, or third-party HTTP call fails mid-flow.

---

## 4. Diff Test-Gap & False-Confidence Heuristics

Flag a test gap in `Diff Test-Gap & Must-Verify Before Merge` whenever:
1. **Untested Tier 1 change:** Auth, migration, state transition, concurrency, or contract code changed with zero new or updated tests in the diff.
2. **Untouched 1-hop consumer or sibling:** A changed helper/contract affects callers or sibling endpoints that have no corresponding integration or contract verification.
3. **`False-Confidence Test` in diff:** New tests mock the persistence layer or system under test so heavily that the modified SQL/validation/state transition is never exercised, assert only HTTP `200` without checking persisted state/side effects (`Test Oracle`), or test only the happy path while skipping boundary/negative cases introduced by the hunk.

---

## 5. Supplemental Scalability, Observability & UI/a11y Diff Probes

Screen Tier 1 diffs for these operational risks alongside the 10 `Failure Mode` classes:

1. **Query & Payload Scalability:** Loops executing DB/RPC queries per item (N+1), unbounded `SELECT` or CSV/JSON exports without pagination/streaming caps, or new outbound HTTP calls missing explicit timeouts.
2. **Observability & Secret Hygiene:** Removed correlation IDs, swallowed error telemetry in `catch` blocks, or logger statements serializing request headers, tokens, or unredacted PII.
3. **UI, a11y & Browser State:** Interactive elements built from non-semantic `<div>`/`<span>` without keyboard/ARIA support, form submit buttons lacking pending/disabled guards against double-submit, or client state ignoring browser refresh/stale-tab transitions.
