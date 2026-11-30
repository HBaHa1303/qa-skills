# Severity, Priority, Failure Mode, and QA Triage State Reference

## Table of Contents

- [1. Severity Rubric (`S1-Blocker` to `S4-Minor`)](#1-severity-rubric-s1-blocker-to-s4-minor)
- [2. Priority Decision Matrix (`P0-Immediate` to `P3-Low`)](#2-priority-decision-matrix-p0-immediate-to-p3-low)
- [3. Guarded QA Triage States](#3-guarded-qa-triage-states)
- [4. 10-Class Failure Mode Quick Reference](#4-10-class-failure-mode-quick-reference)

---

## 1. Severity Rubric (`S1-Blocker` to `S4-Minor`)

Assess `Severity` strictly from technical and user/business consequence plus `Blast Radius`, independent of release schedule or fix order.

| Severity | Criteria | Typical Examples |
|---|---|---|
| `S1-Blocker` | Production crash/outage, unrecoverable data loss or corruption, `Auth & Permission Leak`, or core business flow completely blocked with no viable workaround | Cross-tenant data exposure, checkout permanently 500s, migration corrupts primary ledger, silent drop of paid orders |
| `S2-Critical` | Major functional or persisted-data failure affecting a primary workflow or bounded customer segment where a painful/manual workaround exists | Bulk export fails for >1,000 rows (single-page export works), password reset broken for SSO-linked accounts |
| `S3-Major` | Secondary feature defect, boundary/validation flaw, or degraded behavior with an acceptable workaround and contained `Blast Radius` | Wrong validation message on optional profile field, filter reset after pagination, non-critical webhook retry delay |
| `S4-Minor` | Cosmetic, copy, alignment, or rare low-consequence edge deviation that does not impede task completion | Typo in tooltip, minor spacing offset on narrow viewport, stale secondary badge counter until refresh |

---

## 2. Priority Decision Matrix (`P0-Immediate` to `P3-Low`)

Derive `Priority` from `Severity` combined with exposure, workaround availability, and active release deadline.

| Severity | High Exposure / No Workaround / Release Imminent | Moderate Exposure / Workaround Exists | Low Exposure / Easy Workaround / Post-Release |
|---|---|---|---|
| `S1-Blocker` | `P0-Immediate` | `P0-Immediate` (or `P1-High` only if gated behind disabled flag) | `P1-High` |
| `S2-Critical` | `P0-Immediate` (if blocking active release) or `P1-High` | `P1-High` | `P2-Normal` |
| `S3-Major` | `P1-High` | `P2-Normal` | `P3-Low` |
| `S4-Minor` | `P2-Normal` (only if brand/legal/release visible) | `P3-Low` | `P3-Low` |

- `P0-Immediate`: Hotfix / halt release until resolved.
- `P1-High`: Fix in current release cycle before Release Gate.
- `P2-Normal`: Schedule in normal engineering backlog.
- `P3-Low`: Defer or batch with related maintenance.

---

## 3. Guarded QA Triage States

Apply QA triage states independently from engineering workflow routing labels (`docs/agents/triage-labels.md` such as `needs-triage`, `ready-for-agent`, `ready-for-human`). Do not overwrite dev routing labels unless explicitly requested.

| QA State | Entry Guard (Mandatory Evidence) | Allowed Next States | Notes |
|---|---|---|---|
| `needs-repro` | Observed symptom or failed check exists, but deterministic `Repro` or multi-layer `Test Oracle` is missing | `confirmed`, `duplicate`, `wontfix` | Recommend `qa-investigate-defect` first; file as `needs-repro` only when user explicitly wants tracking before root cause is known |
| `confirmed` | Deterministic `Repro` (preconditions, inputs, steps/command) + multi-layer `Test Oracle` (actual vs expected across UI/API/DB/logs) | `ready-for-dev`, `duplicate`, `wontfix` | Sufficient to prove the `Defect` exists reliably |
| `ready-for-dev` | Meets `confirmed` + assigned `Severity` & `Priority` + `Failure Mode` + `Blast Radius` / root-cause pointers (when codebase is accessible) | `duplicate`, `wontfix` (or tracker closed -> Mode 3 Retest) | Actionable engineering handoff |
| `duplicate` | Explicit reference to the canonical existing tracker record (`#<id>`, `<KEY-123>`, or `BUG-NNN`) | `confirmed`, `ready-for-dev` (only if proven distinct) | Close or mark duplicate only after human confirmation |
| `wontfix` | Explicit rationale + documented residual risk statement (for downstream `qa-release-gate` visibility) | `confirmed`, `ready-for-dev` (if risk reassessment changes) | Never close silently without recording residual risk |

### Mode 3 Verification Verdicts

| Verdict | Criteria | Recommended Tracker Action (After Human Confirmation) |
|---|---|---|
| `Verified-Fixed` | All 4 checklist blocks pass on target build/environment with multi-layer `Test Oracle` evidence | Post verification comment + close tracker record (or set `status: closed` in `.qa/bugs/`) |
| `Reopen` | Original `Repro` still fails, boundary/negative variant fails, or sibling/side-effect regression detected | Post failure evidence comment + reopen / revert QA state to `confirmed` or `ready-for-dev` |
| `Blocked` | Target build unavailable, environment `read-only` prevents safe verification without approval, or missing seed/auth prerequisite | Post blocker comment detailing missing prerequisite; leave record open |

---

## 4. 10-Class Failure Mode Quick Reference

Classify every `Defect` using one primary class from `GLOSSARY.md` and `ADR-0001`:

1. **Spec Ambiguity**: Underspecified, contradictory, or missing requirement preventing a clear `Test Oracle`.
2. **Implicit Business Rule**: Undocumented domain invariant enforced by legacy code, DB triggers, or jobs.
3. **Boundary & Input Validation Defect**: Off-by-one threshold, missing null/range/type guard, or malformed input handling failure.
4. **Broken State Transition**: Illegal entity lifecycle transition, skipped guard, or stuck intermediate state after partial failure.
5. **Cross-Module Side Effect**: Unintended mutation, event, cache corruption, or downstream failure in another module/table/workflow.
6. **Contract / Integration Drift**: Schema, field semantics, or error-shape mismatch across UI–API, service–service, or third-party boundary.
7. **Concurrency Defect**: Failure under overlapping requests, parallel workers, out-of-order execution, deadlocks, or missing idempotency.
8. **Auth & Permission Leak**: Authentication bypass, token/session scope flaw, broken role/tenant isolation, or IDOR.
9. **Migration & Compatibility Defect**: Schema migration failure, mixed-version skew, dirty legacy data, or backward/forward incompatibility.
10. **Silent Failure**: Dropped work, unpersisted state, or swallowed exception returning a false success signal (e.g., HTTP 200).
