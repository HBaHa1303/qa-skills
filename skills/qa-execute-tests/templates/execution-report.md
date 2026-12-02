---
skill: qa-execute-tests
stage: execution
status: <complete | partial | blocked>
target: <module / PR / suite / charter bundle>
slug: <kebab-case-slug>
date: <YYYY-MM-DD>
artifact_language: <en | vi>
confidence: <high | medium | low>
upstream_refs:
  - <.qa/reports/...>
skipped_stages: []
---

## Handoff Summary

- **Mode & Tier:** `<Mode A/B/C>` on `<Environment Safety Tier>`
- **Tracer-Bullet Slice:** `<Verified | Blocked | N/A (Mode C)> — <REQ-ID / TC-ID / path>`
- **Execution Verdict:** `<Pass | Fail | Blocked>` (`<X>` passed, `<Y>` failed, `<Z>` blocked, `<H>` hardened)
- **Hardened / Authored Tests:** `<TC-*/FC-*/GAP-* -> test file paths>`
- **New Failures / `Repro`s:** `<summary + Defect handoff IDs>`
- **Remaining Risks / Next Step:** `<qa-investigate-defect | (user-only: /qa-triage-defect) | (user-only: /qa-release-gate)>`

## 1. Execution Summary & Environment Safety Tier

- **Target:** `<branch / build / URL>`
- **Environment Safety Tier:** `<safe-to-mutate | shared-caution | read-only>`
- **Tracer-Bullet Slice:** `<Verified | Blocked | N/A (Mode C)>`
- **Commands Executed:** `<exact commands run>`

| Metric | Count | Notes |
|---|---|---|
| Automated Suites Passed / Failed | `0 / 0` | `<exact scope>` |
| Tests Authored / Hardened (`Hardened-Verified`) | `0` | `<Red-before-Green verified>` |
| Exploratory Charters (`EXP-*`) Completed / Blocked | `0 / 0` | `<tier blocks if any>` |

## 2. Automated Tests Authored / Hardened

| Source Ref (`TC-*` / `FC-*` / `GAP-*`) | Test File (`file:line`) | `Test Oracle` Layers (`[UI/API]`, `[DB/State]`, `[Side-Effects]`) | Red-Before-Green Verified | Status |
|---|---|---|---|---|
| `FC-01` | `test/example.test.mjs:12` | `[UI/API]`, `[DB/State]` | `Yes` | `Hardened-Verified` |

## 3. Suite & Exploratory Charter Results (`EXP-*`)

| Charter / Suite ID | Target & `Failure Mode`s | Observations (incl. UI/a11y, Scalability, Telemetry) | Status |
|---|---|---|---|
| `EXP-PAY-001` | `Checkout double-submit` | `<observed behavior>` | `Pass` |

## 4. Failures & Deterministic Repro Handoffs

- **`[FAIL-01]`:** `<symptom>` | **Suspect `Failure Mode`:** `<class>` | **Minimal `Repro`:** `<command/steps with secrets <REDACTED>>` | **Next Action:** `<qa-investigate-defect / (user-only: /qa-triage-defect)>`

## 5. Cleanup, Remaining Gaps & Gate Readiness

- **Cleanup Verified:** `<isolated fixtures removed / local state reset>`
- **Blocked / Unexecuted Checks:** `<list with reason>`
