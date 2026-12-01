# QA Phase Boundaries & Smart-Zone Context Hygiene

## Table of Contents

- [1. The 5-Option Boundary Tree](#1-the-5-option-boundary-tree)
- [2. Primary vs. Secondary Source Tradeoff](#2-primary-vs-secondary-source-tradeoff)
- [3. Recommended QA Phase Transitions](#3-recommended-qa-phase-transitions)

---

## 1. The 5-Option Boundary Tree

Evaluate transitions **at phase boundaries only** (never mid-investigation or mid-audit). Work top-to-bottom; the first **yes** wins:

1. **Continue in current session:** Choose when the next skill directly needs verbatim domain nuances from this session AND context load stays comfortably inside the smart zone (~150K tokens).
2. **Dispatch a Subagent:** Choose when a bounded read-only leg (`qa-audit-diff`, `qa-audit-codebase`, `qa-audit-coverage` inventory) would flood the active window with source listings.
3. **`/clear` with `.qa/reports/<slug>-<stage>.md` checkpoint:** Choose when prior exploration is disposable and only the compact `## Handoff Summary` (`<= 25` lines) + structured IDs (`AC-*`, `RISK-*`, `GAP-*`, `TC-*`) are needed next.
4. **`/handoff`:** Choose when moving across harnesses, directories, or team members.
5. **`/compact` (with focus note):** Choose only when staying interactive in the same harness/directory and prior context remains relevant.

---

## 2. Primary vs. Secondary Source Tradeoff

- **Primary source (`Continue`):** Full reasoning fidelity, zero summary loss, higher context pressure. Ideal for `qa-interrogate-spec` -> `qa-plan-tests` on a single feature.
- **Secondary source (`.qa/reports/<slug>-*` checkpoint / `/compact`):** Lower token noise and fresh reasoning budget, with minor loss of intermediate dead ends. Mandatory before `qa-release-gate` when combining multi-pillar inputs (`diff-audit`, `execution`, `coverage-audit`, `defect-scan`).

---

## 3. Recommended QA Phase Transitions

| Transition | Recommended Move | Reason |
|---|---|---|
| `qa-interrogate-spec` -> `qa-plan-tests` | **Continue** (or checkpoint if PRD > 20 pages) | Preserves edge-case nuances and `[ASSUMPTION]` rationale. |
| `qa-audit-codebase` -> `qa-plan-tests` | **Subagent** or **`/clear` + checkpoint** | Keeps large legacy source dumps out of test-strategy reasoning. |
| `qa-plan-tests` -> `qa-design-tests` | **Continue** or **Checkpoint (`-plan.md`)** | Section 6B `Scripted TC` payload is already compact. |
| `qa-design-tests` -> `qa-execute-tests` | **`/clear` + `.qa/suites/<slug>.md`** | Execution needs test runner output and source code, not design prose. |
| `qa-audit-coverage` -> `qa-execute-tests` | **Continue** (focused module) or **Checkpoint (`-coverage-audit.md`)** | `FC-*` and `GAP-*` targets translate straight into hardened tests. |
| `qa-investigate-defect` -> `qa-execute-tests` | **Continue** (when `safe-to-mutate` confirmed) | Tight red-capable repro loop turns hypotheses into deterministic pass/fail proof. |
| Multiple stages -> `qa-release-gate` | **`/clear` + summary-first checkpoints** | Keeps `qa-release-gate` sharp across all 4 evidence pillars without context rot. |
| `qa-release-gate` / escaped `Defect` -> `qa-retro` | **Continue** (same session) or read `.qa/reports/` | Captures fresh friction signals before clearing the session. |
