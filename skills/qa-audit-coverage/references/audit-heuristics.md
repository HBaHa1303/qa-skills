# Coverage Audit Heuristics, Failure-Mode Matrix & Verdict Rubric

## Table of Contents

- [1. 6 False-Confidence Test Detection Heuristics](#1-6-false-confidence-test-detection-heuristics)
- [2. Manual Suite (.qa/suites/) Adequacy Checks](#2-manual-suite-qasuites-adequacy-checks)
- [3. 10-Class Failure Mode Coverage Matrix](#3-10-class-failure-mode-coverage-matrix)
- [4. Per-Item Classification & Overall Verdict Rubric](#4-per-item-classification--overall-verdict-rubric)

---

## 1. 6 False-Confidence Test Detection Heuristics

Whenever an automated test (or manual case) triggers any heuristic below, classify its mapped item as **`Weak-False-Confidence`** (or **`Partial`** only if a separate, non-flawed test covers the core path while another test is flawed—never **`Covered-Adequate`** if all mapped tests for that criterion fail a heuristic).

| # | Heuristic | Concrete Signatures (Code & Test Suites) | Why It Produces False Confidence | Concrete Hardening Fix |
|---|---|---|---|---|
| **1** | **Tautological / Trivial Assertions** | Asserting `expect(true).toBe(true)`, `assert x == x`, recomputing the expected value with the same formula/helper under test, asserting against a literal returned from a mock stub, or tests with zero assertions. | The test passes by construction and cannot disagree with broken production logic. | Derive expected values from an independent source of truth (worked examples, specification literals, golden fixtures) and assert observable output + persisted state. |
| **2** | **Over-Mocking Collaborators, Persistence, or Boundaries** | Stubbing the repository/ORM/DB client, auth middleware, state machine, or validator inside the test that claims to verify that boundary; asserting only `mockFn.toHaveBeenCalled()` while skipping real query/schema/constraint execution. | Tests stay green when SQL queries fail, migrations break, permissions leak, or state guards are bypassed. (Mock only non-idempotent third-party I/O such as payments, email/SMS, or external webhooks.) | Exercise real in-memory/test DB persistence, real middleware/authz checks, and real state transition guards in integration or API/contract tests; restrict mocks to external side effects. |
| **3** | **Happy-Path-Only Checks** | Testing only valid `200 OK` / success flows while omitting invalid types, boundary limits (`min - 1`, `max + 1`, empty/null), illegal state transitions, unauthorized roles/tenants, and downstream failure paths. | Boundary off-by-ones, missing validation guards, and permission leaks ship undetected beneath green happy-path suites. | Add negative, boundary, unauthorized-role/cross-tenant, and illegal-transition cases matched to the requirement's risk tier. |
| **4** | **Missing Multi-Layer / Side-Effect `Test Oracle`s** | Asserting only HTTP `200`/`201` or UI toast text without checking persisted DB rows/columns, cache invalidation, emitted queue/event payloads, or absence of unintended mutations in sibling tables/modules. | `Silent Failure` and `Cross-Module Side Effect` defects return HTTP 200 or show a success banner while dropping writes or corrupting sibling state. | Extend assertions to verify `[UI/API]`, `[DB/State]`, and `[Side-Effects]` (including verifying unchanged sibling records on failure/rollback). |
| **5** | **Rubber-Stamp Snapshots or Over-Broad Matchers** | Giant unreviewed `.toMatchSnapshot()` files updated blindly, or loose checks such as `.toBeDefined()`, `.toBeTruthy()`, `status < 500`, `expect.any(Object)`, `assert len(items) > 0` without verifying values, invariants, or failure codes. | Returned payloads can drop critical fields, return wrong calculations, or return HTTP 400/404 (`< 500`) and still pass. | Replace broad matchers and giant snapshots with explicit invariant assertions on exact status codes, business fields, totals, and persisted state. |
| **6** | **Shared-State, Timing-Brittle (`sleep`), or Exception-Swallowing Tests** | Reliance on fixed `sleep`/`setTimeout` waits, shared mutable globals or non-isolated DB rows creating test-order coupling, or `try/catch` blocks / `if (res.ok)` guards that skip assertions when an exception or unexpected status occurs. | Timing-brittle suites mask `Concurrency Defect`s or produce `Flaky Behavior`; exception-swallowing tests pass silently when assertions never execute. | Isolate state per test (fresh fixtures/transactions), replace `sleep` with deterministic event/condition polling, and fail explicitly with `expect(...).rejects` / unconditional assertions. |

---

## 2. Manual Suite (`.qa/suites/`) Adequacy Checks

When auditing Markdown suites under `.qa/suites/*.md` (and `docs/qa/test-export.md` targets):

1. **Skip `[Deprecated]` cases:** Cases prefixed with `### [Deprecated] TC-*` are preserved for ID stability and receive zero active coverage credit.
2. **Verify deterministic steps & `Test Oracle` depth:** Active `TC-<AREA>-NNN` cases must contain numbered deterministic steps, explicit preconditions (no raw secrets), and multi-layer `Expected Result` bullets (`[UI/API]`, `[DB/State]`, `[Side-Effects]`). A manual case checking only `[UI/API]` when persistence/side effects apply is `Partial` (missing multi-layer `Test Oracle`).
3. **Track automation status (`Automation Candidate`):**
   - Cases covered only in `.qa/suites/*.md` (no automated test mapped) are classified as **`Designed (Manual-Only)`**.
   - Any **`P0`** or **`P1`** item classified as **`Designed (Manual-Only)`** must be flagged in the Prioritized Gap List as an **automation gap** (unless explicitly marked non-automatable physical/visual exploratory, in which case keep the visibility flag).

---

## 3. 10-Class `Failure Mode` Coverage Matrix

Evaluate all 10 `GLOSSARY.md` classes for the target feature, diff, or release module. Mark non-applicable classes `N/A` with a 1-line justification rather than omitting them.

| Failure Mode Class | Adequate Verification Signals | Common `Weak-False-Confidence` / `Partial` Trap |
|---|---|---|
| **1. `Spec Ambiguity`** | Ambiguous rules resolved to explicit `Testable Acceptance Criterion`s before test assertion; tests encode exact oracle rather than guessing. | Tests codify unconfirmed behavior or pass on vague `toBeTruthy()` checks. |
| **2. `Implicit Business Rule`** | Tests verify invariants enforced in code, DB triggers, or sibling workflows (e.g., rounding, soft-delete filters, quota caps). | Only spec-visible rules tested; legacy invariants or DB constraints mocked out. |
| **3. `Boundary & Input Validation Defect`** | Tests exercise min/max boundaries, off-by-one edges, empty/null/malformed inputs, and exact validation rejection payloads. | Happy-path-only inputs tested; validation mocked or checked only with `status >= 400`. |
| **4. `Broken State Transition`** | Tests cover allowed transitions, illegal transition rejections, guard conditions, and rollback/recovery on mid-flow failure. | Only happy transition tested; DB status column after failed transition left unchecked. |
| **5. `Cross-Module Side Effect`** | Tests verify downstream listeners, queues, caches, counters, and sibling modules—plus absence of unintended mutations. | Event bus or downstream service stubbed with `toHaveBeenCalled()` without payload/state checks. |
| **6. `Contract / Integration Drift`** | Contract/integration tests verify exact request/response schemas, field types, nullability, and failure shapes across producer and consumer. | Producer and consumer tested solely against independent handwritten mocks that have drifted. |
| **7. `Concurrency Defect`** | Parallel/duplicate requests, idempotency keys, optimistic locks, or race-prone updates tested without fixed `sleep` hacks. | Sequential single-request test only, or `sleep(500)` masking non-deterministic timing. |
| **8. `Auth & Permission Leak`** | Tests verify unauthenticated rejection (`401`), wrong-role denial (`403`), cross-tenant/IDOR isolation, and absence of sensitive fields in responses/logs. | Auth middleware mocked out (`req.user = admin`) across all controller/integration tests. |
| **9. `Migration & Compatibility Defect`** | Tests verify schema migrations up/down or against dirty legacy rows, backward/forward payload compatibility, and non-null backfills. | Tests run only against freshly seeded empty DBs; migration scripts never exercised. |
| **10. `Silent Failure`** | Tests force downstream/DB/queue failures and assert error propagation, non-200 failure response, and clean rollback without swallowed exceptions. | `try/catch` in test or prod code swallows failure; test checks only HTTP 200 without DB verification. |

---

## 4. Per-Item Classification & Overall Verdict Rubric

### Per-Item Status Definitions
- **`Covered-Adequate`**: Active automated test(s) cover the positive trigger, required boundary/negative variants, and multi-layer `Test Oracle`s (`[UI/API]`, `[DB/State]`, `[Side-Effects]` where applicable), with zero `False-Confidence Test` flaws.
- **`Weak-False-Confidence`**: Mapped automated test(s) exist, but every mapped test (or the primary verifying test) fails one or more of the 6 `False-Confidence Test` heuristics. Never counted as adequate.
- **`Partial`**: Sound automated test(s) exist for part of the criterion/risk (e.g., happy path), but key negative/boundary variants, multi-layer `Test Oracle` depth, or applicable `Failure Mode` checks are missing.
- **`Uncovered`**: Zero active automated tests and zero active `.qa/suites/*.md` cases cover the item.
- **`Designed (Manual-Only)`**: Covered by an active manual case in `.qa/suites/*.md` with clear steps and multi-layer `Test Oracle`, without automated test coverage yet. Flag **`P0`/`P1`** items for automation.

### Overall Coverage Verdict Rules (Coverage Only — Never Evaluates `Defect`s or `Go`/`No-Go`)
- **`Inadequate`**:
  - Any **`P0`** item is **`Uncovered`** or **`Weak-False-Confidence`**; OR
  - Any applicable high-risk `Failure Mode` (`Auth & Permission Leak`, `Migration & Compatibility Defect`, `Concurrency Defect`, `Broken State Transition`, or `Silent Failure` on critical writes) lacks sound automated verification; OR
  - Systemic `False-Confidence Test` flaws invalidate trust in the suite.
- **`Needs Hardening`**:
  - Zero `P0` `Uncovered` or `Weak-False-Confidence` automated gaps, AND at least one of:
    - A **`P0`** item is **`Designed (Manual-Only)`** (automation gap) or **`Partial`**; OR
    - Any **`P1`** item is **`Uncovered`**, **`Weak-False-Confidence`**, **`Partial`**, or **`Designed (Manual-Only)`**; OR
    - `P2`/`P3` `False-Confidence Test` findings require assertion or oracle hardening.
- **`Adequate`**:
  - All **`P0`** and **`P1`** items and applicable high-risk `Failure Mode`s are **`Covered-Adequate`** with verified multi-layer `Test Oracle` depth and zero `Weak-False-Confidence` critical paths; remaining gaps are only minor `P2`/`P3` items or intentionally manual `P2`/`P3` cases.
