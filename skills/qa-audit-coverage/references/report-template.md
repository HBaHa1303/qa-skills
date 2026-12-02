# Coverage Adequacy Report & Checkpoint Template

## Table of Contents

- [1. Checkpoint YAML Frontmatter & Handoff Summary](#1-checkpoint-yaml-frontmatter--handoff-summary)
- [2. Canonical 5-Part Coverage Adequacy Report](#2-canonical-5-part-coverage-adequacy-report)
- [3. Bilingual & Redaction Rules](#3-bilingual--redaction-rules)

---

## 1. Checkpoint YAML Frontmatter & Handoff Summary

Use this exact header when persisting `.qa/reports/<slug>-coverage-audit.md` (when chaining `.qa/reports/<slug>-*` checkpoints or explicitly requested by the user). Keep `## Handoff Summary` strictly **`<= 25` lines** so downstream sessions can resume context-light.

```markdown
---
skill: qa-audit-coverage
stage: coverage-audit
status: <complete | partial | blocked>
target: <ticket/PR/branch/release/module ref>
slug: <kebab-case-slug>
date: <YYYY-MM-DD>
artifact_language: <en | vi>
confidence: <high | medium | low>
upstream_refs: [<optional .qa/reports/... or .qa/suites/... paths>]
skipped_stages: [<optional stage: reason>]
---

## Handoff Summary

- **Coverage Verdict:** <Adequate | Needs Hardening | Inadequate>
- **Key Counts / Verdict:** Covered-Adequate: <n>, Weak-False-Confidence: <n>, Partial: <n>, Uncovered: <n>, Designed (Manual-Only): <n>; High-Risk Failure Mode Gaps: <n>
- **Confirmed IDs:** <GAP-01, GAP-02, FC-01, ... or None>
- **Open Assumptions / Blockers:** <Inferred rules needing sign-off, missing test suites, or None>
- **Next Recommended Stage:** <(user-only: /qa-design-tests) (fill gaps/harden tests) | qa-execute-tests | (user-only: /qa-release-gate) (fresh session)>
```

---

## 2. Canonical 5-Part Coverage Adequacy Report

Present all 5 parts in chat (and immediately after `## Handoff Summary` when writing `.qa/reports/<slug>-coverage-audit.md`). Never evaluate open `Defect`s or deliver `Go` / `Conditional-Go` / `No-Go` release verdicts.

```markdown
## 1. Summary Verdict & Counts

- **Resolved Target:** `<target module / PR / release / spec + audited test sources>`
- **Sources Inspected:** `<automated test dirs/files>` + `<.qa/suites/*.md files or "None">`
- **Overall Coverage Verdict:** **`<Adequate | Needs Hardening | Inadequate>`** — <1–2 sentence rationale tied to P0/P1 adequacy, Failure Mode coverage, and False-Confidence Test findings>
- **Counts:**
  - `Covered-Adequate`: `<n>`
  - `Weak-False-Confidence`: `<n>`
  - `Partial`: `<n>`
  - `Uncovered`: `<n>`
  - `Designed (Manual-Only)`: `<n>` (`<m>` P0/P1 automation gaps)
  - High-Risk `Failure Mode` Gaps: `<n>`
- **Secondary Signal (Optional):** `<"Not used (no coverage report supplied)" | "Line/branch coverage X% — secondary signal only; overridden where False-Confidence Tests exist">`

## 2. Acceptance Criterion / Inferred-Rule Traceability Matrix

| ID | Acceptance Criterion / Inferred Rule | Risk Tier | Mapped Automated & Manual Tests | Status | Oracle Depth |
|---|---|---|---|---|---|
| `REQ-01` | `<Testable Acceptance Criterion or [Inferred Rule] description>` | `P0` | `<test file:line or TC-AREA-001>` | `<Covered-Adequate \| Weak-False-Confidence \| Partial \| Uncovered \| Designed (Manual-Only)>` | `<UI/API, DB/State, Side-Effects>` |

## 3. 10-Class `Failure Mode` Coverage Matrix

| # | Failure Mode Class | Applicability | Mapped Tests | Coverage Status | Gap / Hardening Note |
|---|---|---|---|---|---|
| 1 | `Spec Ambiguity` | `<Applicable \| N/A — reason>` | `<tests or None>` | `<status or N/A>` | `<note>` |
| 2 | `Implicit Business Rule` | `<Applicable \| N/A — reason>` | `<tests or None>` | `<status or N/A>` | `<note>` |
| 3 | `Boundary & Input Validation Defect` | `<Applicable \| N/A — reason>` | `<tests or None>` | `<status or N/A>` | `<note>` |
| 4 | `Broken State Transition` | `<Applicable \| N/A — reason>` | `<tests or None>` | `<status or N/A>` | `<note>` |
| 5 | `Cross-Module Side Effect` | `<Applicable \| N/A — reason>` | `<tests or None>` | `<status or N/A>` | `<note>` |
| 6 | `Contract / Integration Drift` | `<Applicable \| N/A — reason>` | `<tests or None>` | `<status or N/A>` | `<note>` |
| 7 | `Concurrency Defect` | `<Applicable \| N/A — reason>` | `<tests or None>` | `<status or N/A>` | `<note>` |
| 8 | `Auth & Permission Leak` | `<Applicable \| N/A — reason>` | `<tests or None>` | `<status or N/A>` | `<note>` |
| 9 | `Migration & Compatibility Defect` | `<Applicable \| N/A — reason>` | `<tests or None>` | `<status or N/A>` | `<note>` |
| 10 | `Silent Failure` | `<Applicable \| N/A — reason>` | `<tests or None>` | `<status or N/A>` | `<note>` |

## 4. `False-Confidence Test` Findings & Concrete Fix Recommendations

| Finding ID | Test Location (`file:line` / `TC-*`) | Heuristic Violated (1–6) | Why It Passes Falsely | Concrete Fix Recommendation |
|---|---|---|---|---|
| `FC-01` | `<path/to/test.spec.ts:42>` | `<e.g., #2 Over-Mocking Persistence + #4 Missing Multi-Layer Test Oracle>` | `<Concrete explanation of defect classes missed>` | `<Exact assertion, fixture, or boundary change needed>` |

*(If zero `False-Confidence Test` findings exist, state `None observed across inspected automated and manual suites.`)*

## 5. Prioritized Gap List (`P0`–`P3`)

| Gap ID | Priority | Gap Type | Target (`REQ-*` / `Failure Mode`) | Recommended Action & Handoff |
|---|---|---|---|---|
| `GAP-01` | `P0` | `<Uncovered \| Harden False-Confidence \| Automate Manual-Only \| Deepen Oracle>` | `<REQ-01 / Auth & Permission Leak>` | `<Concrete test to add or harden; hand off to (user-only: /qa-design-tests) if formal test cases are needed>` |
```

---

## 3. Bilingual & Redaction Rules

- **Canonical English invariants:** Keep YAML checkpoint keys/enums, the 5 numbered section headings, `REQ-*` / `FC-*` / `GAP-*` IDs, `Failure Mode` class names, adequacy statuses (`Covered-Adequate`, `Weak-False-Confidence`, `Partial`, `Uncovered`, `Designed (Manual-Only)`), verdict (`Adequate`, `Needs Hardening`, `Inadequate`), and `P0`–`P3` priorities in **English**.
- **Localized narrative:** Write explanations, fix recommendations, and gap notes in the user's prompt language (**English or Vietnamese**), or honor `Artifact language` in `docs/qa/context.md` when persisting `.qa/reports/<slug>-coverage-audit.md`.
- **No Raw Secrets Rule:** Never print literal tokens, passwords, or keys spotted in test fixtures or configs; mask them as `<REDACTED>` and cite only `file:line` and variable/pointer name.
