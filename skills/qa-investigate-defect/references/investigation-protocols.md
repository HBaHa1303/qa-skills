# Defect Investigation & Flaky Isolation Protocols

## Table of Contents

- [1. 10-Class Failure Mode Diagnostic Signals](#1-10-class-failure-mode-diagnostic-signals)
- [2. Multi-Layer Evidence & Secret Redaction Checklist](#2-multi-layer-evidence--secret-redaction-checklist)
- [3. 4-Axis Flaky Behavior Isolation Playbook](#3-4-axis-flaky-behavior-isolation-playbook)
- [4. Blast Radius & Sibling-Defect Sweep Heuristics](#4-blast-radius--sibling-defect-sweep-heuristics)
- [5. 5-Block Defect Investigation Report Template](#5-5-block-defect-investigation-report-template)

---

## 1. 10-Class Failure Mode Diagnostic Signals

Map observed symptoms and supporting evidence to one primary `Failure Mode` (plus secondary classes if multiple boundaries failed):

| Failure Mode | UI / HTTP / Log Signals | Code & Database Signals |
|---|---|---|
| `Spec Ambiguity` | Conflicting UI copy vs API behavior; stakeholders disagree on expected outcome | Missing or contradictory invariant in specs; tests assert conflicting rules |
| `Implicit Business Rule` | Unexplained 422/409 rejection or hidden mutation missing from product docs | Undocumented constraint in legacy service, DB trigger, cron job, or config |
| `Boundary & Input Validation Defect` | Unhandled 500 on null/empty/zero/max/Unicode input; off-by-one pagination or rounding | Missing guard clause, `<` vs `<=` mismatch, unchecked coercion or length limit |
| `Broken State Transition` | Entity stuck in intermediate status; illegal action succeeds from terminal state | Missing state-machine guard, non-atomic multi-step update without rollback |
| `Cross-Module Side Effect` | Action succeeds locally while breaking billing, notifications, search index, or cache | Shared mutable model, stale cache invalidation, unisolated event/outbox consumer |
| `Contract / Integration Drift` | Deserialization failure, unexpected field type/enum, mismatched HTTP status/shape | Client/server DTO mismatch, unversioned webhook/third-party schema change |
| `Concurrency Defect` | Duplicate records on double-submit, lost counter/balance update, deadlock SQLSTATE | Missing transaction isolation, absent idempotency key, non-atomic read-modify-write |
| `Auth & Permission Leak` | Cross-tenant data visible, unauthorized action returns 200, stale session keeps access | Missing tenant/ownership predicate in query, weak middleware/RBAC check, IDOR |
| `Migration & Compatibility Defect` | Failure only on legacy rows or mixed-version nodes during/after deploy | Nullable/non-null backfill mismatch, old payload schema rejected by new code |
| `Silent Failure` | HTTP 200 or UI success toast while record was never saved or job silently dropped | Empty `catch` block, unawaited async write, ignored non-zero exit/queue rejection |

---

## 2. Multi-Layer Evidence & Secret Redaction Checklist

Gather read-only evidence across accessible layers without modifying source files or executing mutating DB statements:

1. **UI / HTTP / HAR Layer**
   - Capture failing route/action, HTTP method/URL, status code, response body, request/correlation IDs, and console exceptions.
   - Check request timing, duplicate client submissions, redirects, and cache-control headers.
2. **Logs & Telemetry Layer**
   - Correlate by `request_id` / `trace_id` / `job_id` across API, background worker, and gateway logs.
   - Record exact UTC timestamps and stack frames without fabricating missing log lines.
3. **Source Code & Git History Layer (100% Read-Only)**
   - Trace the request/job call graph from entry point to persistence and downstream side-effect emitters.
   - Check recent commits (`git log -n 10 --oneline -- <path>`) and diffs only as context; keep all tracked and untracked source/test files unmodified.
4. **Database & Queue Layer (`SELECT` / `EXPLAIN` Only)**
   - Inspect current entity status, foreign-key/unique constraints, outbox/dead-letter rows, and query plans (`EXPLAIN`).
   - Refuse `INSERT`, `UPDATE`, `DELETE`, `TRUNCATE`, `ALTER`, or `DROP` statements.
5. **No Raw Secrets Redaction**
   - Replace `Authorization` headers, cookies, session IDs, API keys, passwords, private keys, and sensitive PII with `<REDACTED>` or `ENV_VAR` pointer names from `docs/qa/context.md`.

---

## 3. 4-Axis Flaky Behavior Isolation Playbook

When pass/fail outcomes vary across ostensibly identical surface attempts, run targeted diagnostics across all 4 axes. Always default to read-only inspection; request explicit human confirmation before executing multi-run probes or state resets on `safe-to-mutate` or `shared-caution` environments.

| Axis | Common Root Causes | Read-Only / Controlled Isolation Checks | Distinguishing Signal |
|---|---|---|---|
| **1. Concurrency & Overlapping Execution** | Parallel requests, worker contention, absent idempotency key, out-of-order async completion | Inspect locks/transactions/idempotency guards; compare sequential vs overlapping read/dry-run invocations (with human confirmation on live targets) | Fails under parallel load or rapid repeat; passes when serialized |
| **2. Shared Mutable State & Execution Order** | Residual DB rows, dirty Redis/in-memory cache, singleton leakage, test-order dependency | Compare isolated single run vs multi-step sequence; query persisted state/cache keys before and after runs | Passes in clean isolation; fails after specific prior action or test |
| **3. Clock, Timezone & Timing Sensitivity** | Midnight/month-end/DST boundaries, UTC vs local offset, TTL expiry, fixed sleeps/polling race windows | Compare client/server/DB timezones, token/cache TTLs, and async completion latencies vs timeout thresholds | Clusters around time boundaries, slow responses, or expired windows |
| **4. Environment & Network Variance** | Read-replica lag, connection pool exhaustion, cold starts, rate limits, mixed-version nodes, third-party latency | Compare response headers (`x-served-by`, build SHA), pool/replica metrics, config flags, and downstream latency across passing vs failing runs | Correlates with specific host, region, replica lag, or external dependency |

Record the observed rate (`Intermittent (Flaky — X/N runs)`) or `Blocked / Inconclusive` if isolation probes cannot run under current `Environment Safety Tier` constraints.

---

## 4. Blast Radius & Sibling-Defect Sweep Heuristics

After confirming a root cause (or narrowing to leading `Inconclusive` candidates), perform a read-only repository sweep for **`Suspect Siblings`**:

1. **Direct Callers & Entry Points:** Trace every route, CLI command, webhook handler, and background job invoking the faulty function or table.
2. **Pattern Siblings:** Search for the same defective anti-pattern across sibling modules (e.g., missing tenant filter in other controllers, sibling endpoints missing idempotency keys, similar `catch` blocks causing `Silent Failure`, matching off-by-one boundary guards).
3. **Shared Helpers & Schemas:** Check shared validators, serializers, DB triggers, and migrations consumed by unrelated workflows.
4. **Report Without Mutating:** Present `Blast Radius` and `Suspect Siblings` with file path, symbol name, and shared mechanism. Hand off tracker filing or batch triage to (user-only: /qa-triage-defect).

---

## 5. 5-Block Defect Investigation Report Template

Keep section headers and canonical enum values in English; write narrative descriptions in `Artifact language` (from `docs/qa/context.md`) or the user's prompt language.

```markdown
## 1. Symptom & Failure-Mode Classification
- **Observed Deviation:** <concise factual summary>
- **Entry Point / Feature:** <route, UI flow, job, or command>
- **Primary Failure Mode:** <one of the 10 canonical Failure Mode classes>
- **Reproducibility:** <Always (Deterministic) | Intermittent (Flaky — X/N runs) | Blocked / Inconclusive>

## 2. Multi-Layer Evidence Log
- **UI / HTTP / HAR:** <status, route, console/payload excerpt with <REDACTED> secrets>
- **Logs & Telemetry:** <correlated trace/request IDs, stack frames, timestamps>
- **Source Code Trace (Read-Only):** <file:symbol call path and guard findings>
- **Database / Persisted State (`SELECT` / `EXPLAIN` only):** <observed row/queue state or "Not accessible">

## 3. Hypothesis Table
| # | Hypothesis | Verification Check | Evidence For / Against | Status |
|---|---|---|---|---|
| H1 | <falsifiable mechanism> | <read-only check run> | <concrete observation> | Confirmed / Ruled Out / Inconclusive |
| H2 | ... | ... | ... | ... |
| H3 | ... | ... | ... | ... |

## 4. Deterministic Repro
- **Environment & Safety Tier:** `<env>` (`<read-only | shared-caution | safe-to-mutate>`) — Build/URL: `<sha-or-url>`
- **Preconditions:** <role pointer, seed/data state, flags, timezone/concurrency conditions>
- **Minimal Steps / Executable Command:**
  1. <minimal step or redacted CLI/curl/test command>
- **Actual vs Expected (Multi-Layer Test Oracle):**
  - **Actual:** <UI/HTTP + DB/queue/side-effect state>
  - **Expected:** <UI/HTTP + DB/queue/side-effect `Test Oracle`>
- **Reproducibility:** <Always (Deterministic) | Intermittent (Flaky — X/N runs) | Blocked / Inconclusive>

## 5. Root Cause, Blast Radius & Sibling-Defect Sweep
- **Root Cause Determination:** <Proven mechanism OR `Inconclusive / Blocked`: ruled-out items, remaining open hypotheses, exact missing evidence/access required to unblock>
- **Blast Radius:** <affected callers, workflows, tables, jobs, user segments>
- **Suspect Siblings:**
  - `<path/to/file>:<symbol>` — <why it exhibits the same pattern>
- **Recommended Next Action:** <e.g., hand off to (user-only: /qa-triage-defect) for tracker filing/triage, or confirm `safe-to-mutate` probe to unblock>
```
