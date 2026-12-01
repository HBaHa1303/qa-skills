# Formal Test Design Techniques, Anti-Bloat Cap & Multi-Layer Oracles

## Table of Contents

- [1. Condition-Triggered Technique Selector](#1-condition-triggered-technique-selector)
- [2. Anti-Bloat Cap & Deduplication Rules](#2-anti-bloat-cap--deduplication-rules)
- [3. Multi-Layer Test Oracle Encoding](#3-multi-layer-test-oracle-encoding)
- [4. Append-Safe ID Stability & Suite Maintenance](#4-append-safe-id-stability--suite-maintenance)
- [5. Handoff & Standalone Triage Alignment](#5-handoff--standalone-triage-alignment)
- [6. Supplemental Probes for UI/a11y, Performance Thresholds & Observability Oracles](#6-supplemental-probes-for-uia11y-performance-thresholds--observability-oracles)

---

## 1. Condition-Triggered Technique Selector

Select design techniques based on explicit requirement and `Failure Mode` characteristics (`GLOSSARY.md`). Never apply every technique blindly to simple flows.

| Technique | Trigger Condition | Primary `Failure Mode` Targets | Mandatory Coverage Rules |
|---|---|---|---|
| **Equivalence Partitioning (EP) & Boundary Value Analysis (BVA)** | Input ranges, string/file lengths, numeric/date limits, pagination, quotas, or precision thresholds | `Boundary & Input Validation Defect`, `Implicit Business Rule` | Cover valid/invalid partitions plus `min-1`, `min`, `min+1`, `max-1`, `max`, `max+1`, `null`, empty, and type-invalid values. |
| **Decision Tables** | `>= 2` conditions, roles, eligibility rules, or feature flags combine to determine outcome | `Implicit Business Rule`, `Contract / Integration Drift` | Build compact rule columns covering all distinct decision outcomes; collapse don't-care (`-`) inputs before creating `TC-*` cards. |
| **State Transitions** | Entities with lifecycle/status fields (`draft`, `pending`, `paid`, `cancelled`, `locked`, etc.) | `Broken State Transition`, `Silent Failure` | Cover valid transitions, **illegal transitions**, **skipped-guard transitions** (calling later/terminal actions out of order), and **partial-failure recovery**. |
| **Pairwise (All-Pairs)** | `>= 3` orthogonal multi-value parameters interact (plan x currency x locale, filter combinations, client matrices) | `Contract / Integration Drift`, `Cross-Module Side Effect` | Use 2-way pairwise combinations instead of full Cartesian products unless `P0` billing, ledger, or safety rules demand exhaustive checks. |
| **Negative & Auth/Authz Probes** | Protected endpoints, multi-tenant resources, external side effects, or non-idempotent mutations | `Auth & Permission Leak`, `Silent Failure`, `Concurrency Defect` | Probe unauthenticated, expired/revoked token, lower-privilege role, cross-tenant IDOR, direct URL access, downstream failure rollback, and duplicate submission (subject to `Environment Safety Tier`). |

---

## 2. Anti-Bloat Cap & Deduplication Rules

Apply these guardrails so suites maximize `Defect`-detection power without becoming unmaintainable:

1. **No blind Cartesian explosion:** When `>= 3` parameters vary independently, reduce combinations with Pairwise or representative EP rather than enumerating every tuple.
2. **Respect layer boundaries:** Keep `Automated-Only (Dev)` `Unit`/`Integration` permutations out of scripted `TC-*` suites when consuming a `qa-plan-tests` Section 6 handoff, unless the user explicitly asks to script them.
3. **Merge redundant setup paths:** Avoid cloning identical happy-path navigation flows across `TC-*` cards when only a single input partition changes and shares the same `Test Oracle`.
4. **Tiered depth by `Priority`:**
   - `P0`–`P1`: Full triggered techniques (EP/BVA extremes, Decision Table outcomes, illegal/skipped state guards, Auth/Authz, and `Silent Failure` checks).
   - `P2`–`P3`: Representative valid/invalid partitions and primary transition paths only.
5. **In-place maintenance over duplication:** Scan existing `.qa/suites/<slug>.md` files before authoring new cases; update matching scenarios in place instead of appending duplicate `TC-*` entries.

---

## 3. Multi-Layer Test Oracle Encoding

Preserve the 10-field canonical schema by encoding multi-layer `Test Oracle` assertions directly inside `Expected Result` using structured prefix lines:

- `[UI/API]`: Surface response — HTTP status, payload/error code, visible UI state, validation banner, or redirect target.
- `[DB/State]`: Persisted system state — created/updated records, status column values, audit logs, counters, or session/cache entries.
- `[Side-Effects]`: Downstream effects — emitted events, queued jobs, webhook/email/payment calls, or explicit proof that no unintended cross-module mutation occurred.
- `[Unobserved - black-box]`: Use when operating in pure black-box mode without DB/queue/log visibility; state clearly which lower-layer assertions could not be directly observed rather than fabricating DB facts.

Optional TestRail `Separate Steps` per-step overrides:
- Append ` -> <expected check>` to a numbered step in `Steps` only when an intermediate step requires its own `Steps (Expected Result)` assertion in TestRail Multi-Row mode.
- Steps without ` -> ` leave intermediate `Steps (Expected Result)` cells blank and automatically receive the full multi-layer `Expected Result` on the final step row.

---

## 4. Append-Safe ID Stability & Suite Maintenance

Maintain deterministic `TC-<AREA>-NNN` identifiers across repeated runs on `.qa/suites/<slug>.md`:

1. **ID format:** `TC-<AREA>-NNN` (uppercase `<AREA>` tag such as `AUTH`, `CART`, `PAY`, `ORD` + zero-padded sequence of 3+ digits starting at `001`).
2. **Existing ID preservation:** Keep existing `TC-<AREA>-NNN` IDs stable when refining wording, updating steps, or enriching `Test Oracle` tags.
3. **Deprecation without reuse:** When a requirement is removed or superseded, prefix the card heading with `[Deprecated]` (for example, `### [Deprecated] TC-AUTH-002: Legacy login`) instead of deleting the card and reusing its number.
4. **Next ID assignment:** Compute `max(NNN)` per `<AREA>` across all active and `[Deprecated]` cards in the suite, then assign `max + 1` to each newly added test case.

---

## 5. Handoff & Standalone Triage Alignment

- **From `qa-plan-tests` Section 6B (`Scripted TC`):** Ingest each `Scripted TC` row (`Requirement Ref`, prioritized `Failure Mode`s, target layer, `Priority` target, recommended techniques, environment/role preconditions, `Artifact language`). Leave `Automated-Only (Dev)`, `Exploratory Charter`, and `Out of Scope / Blocked` items out of `.qa/suites/<slug>.md`.
- **Standalone invocation (no `qa-plan-tests` output):** Perform a lightweight triage over the supplied acceptance criteria, ticket, diff, or `qa-audit-*` dossier:
  1. Extract testable requirements and assign `Requirement Ref` tags.
  2. Identify active `Failure Mode`s and `Environment Safety Tier` (`docs/qa/context.md`, defaulting to `shared-caution`).
  3. Flag any oracle-less requirement as `Needs Clarification (Spec Ambiguity)` instead of guessing behavior, then design cases for all unambiguous requirements.

---

## 6. Supplemental Probes for UI/a11y, Performance Thresholds & Observability Oracles

Include targeted `TC-*` scenarios when triggered by the requirement or risk profile (respecting `Anti-Bloat Cap`):

- **UI, a11y & Browser State:** Keyboard-only completion (`Tab`/`Enter`/`Escape`), screen-reader validation/focus restoration, rapid double-submit button lock, browser refresh/back mid-workflow, and Unicode/Vietnamese UTF-8 round-trips.
- **Performance & Resource Bounds:** Maximum supported page size / batch / export boundary (`max` and `max+1` rejection) and explicit timeout handling when a downstream service hangs.
- **Observability & Audit `[Side-Effects]` Oracles:** Assert that critical failures emit structured error logs / correlation IDs / dead-letter entries without exposing raw tokens or PII.
