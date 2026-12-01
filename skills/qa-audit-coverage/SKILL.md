---
name: qa-audit-coverage
description: Audits automated test suites and .qa/suites/ cases read-only against acceptance criteria, inferred rules, and 10 Failure Mode classes without requiring line-coverage tools, exposing False-Confidence Tests and coverage gaps.
---

# QA Audit Coverage

Audit automated test suites and manual `.qa/suites/` Markdown cases strictly read-only against `Testable Acceptance Criterion`s (or inferred rules) and all 10 `Failure Mode` classes, exposing `False-Confidence Test`s and issuing an evidence-backed coverage adequacy verdict.

## Guardrails, Language & Boundaries

- **Strictly read-only on source code and tests:** Inspect application code, automated test files, test fixtures, and `.qa/suites/*.md` read-only; leave all source code, tests, schemas, and existing suite files untouched. Persist output solely to `.qa/reports/<slug>-coverage-audit.md` when chaining `.qa/reports/<slug>-*` checkpoints or explicitly requested by the user.
- **No Raw Secrets Rule:** Never read `.env` secret files or echo literal credentials, tokens, passwords, or keys found in test fixtures—mask any discovered literal as `<REDACTED>` and cite only `file:line` and variable name.
- **Zero-config context load:** Read `GLOSSARY.md`, `docs/qa/context.md`, and `docs/qa/test-export.md` if present to align domain terms, system pointers, and `Artifact language`; fall back silently to `.qa/` defaults when absent.
- **Bilingual policy:** Keep `SKILL.md` schema keys, report headings, `GAP-*` / `FC-*` IDs, `Failure Mode` names, adequacy statuses (`Covered-Adequate`, `Weak-False-Confidence`, `Partial`, `Uncovered`, `Designed (Manual-Only)`), verdict values (`Adequate`, `Needs Hardening`, `Inadequate`), and `P0`–`P3` tiers in **English**. Adapt conversational output to the user's prompt language (**English or Vietnamese**), and honor `Artifact language` in `docs/qa/context.md` when writing `.qa/reports/<slug>-coverage-audit.md`.
- **Coverage-only boundary:** Assess requirement/risk coverage adequacy and test trustworthiness exclusively. Leave open `Defect` evaluation and tracker triage to `qa-investigate-defect` / `qa-triage-defect`, and leave formal `Go` / `Conditional-Go` / `No-Go` release decisions to `qa-release-gate`.

---

## Step 1 — Intake Target, Requirements & Dual Test Sources

1. **Resolve audit target & upstream artifacts:**
   - Identify the target feature, PR/diff, release, or module and derive a kebab-case `<slug>` (`^[a-z0-9-]+$`).
   - Load `Testable Acceptance Criterion`s from supplied specs/tickets or read **summary-first** (`## Handoff Summary` + `AC-*` / `RISK-*` tables) from upstream `.qa/reports/<slug>-spec-interrogation.md` and `.qa/reports/<slug>-plan.md` when available, zooming into full bodies only on demand.
   - **Spec-less fallback:** When no formal specification exists, derive `[Inferred Rule]` items from code entry points, validators, state guards, persistence boundaries, or upstream `.qa/reports/<slug>-codebase-dossier.md` / `.qa/reports/<slug>-diff-audit.md`, tagging ambiguous rules as `Spec Ambiguity`.
   - Assign each criterion or inferred rule a Risk Tier (`P0`–`P3`) based on `Blast Radius` and business/security criticality (`P0` for auth, billing, permissions, migrations, and core data integrity).
2. **Collect dual-source test evidence with risk-tiered triage (line-coverage tooling optional):**
   - **Index-first inventory:** List automated test filenames and scan `.qa/suites/*.md` headings (`### TC-*`, skipping `### [Deprecated] TC-*` bodies completely) before reading test implementations.
   - **Large-suite triage (`> 15` automated test files or multi-domain target):** Inspect `P0`/`P1` and high-risk `Failure Mode` suites (`Auth & Permission Leak`, `Migration & Compatibility Defect`, `Concurrency Defect`, `Broken State Transition`, `Silent Failure`) in full; surface-scan `P2`/`P3` test files or lock 1–2 priority modules (logging deferred `P2`/`P3` areas explicitly in `GAP-*` notes rather than overloading context).
   - **Automated suites:** Locate unit, integration, API/contract, and E2E/UI tests covering the locked target (or inspect user-supplied test snippets).
   - **Manual suites:** Inspect active `.qa/suites/*.md` cases (and paths in `docs/qa/test-export.md` if configured), excluding `### [Deprecated] TC-*` entries from active coverage credit.
   - **Coverage reports optional:** Operate fully via semantic code-to-test tracing when no line-coverage tool exists. If a coverage report (`lcov.info`, `coverage-summary.json`, etc.) is present or supplied, treat `% line/branch coverage` strictly as an optional **secondary** signal—never as proof of adequacy.

**Completion criterion:** Target `<slug>`, prioritized `Testable Acceptance Criterion`s / `[Inferred Rule]` list, and full inventory of mapped automated tests and active `.qa/suites/*.md` cases are established.

---

## Step 2 — Dual-Axis Traceability & `False-Confidence Test` Inspection

Load [references/audit-heuristics.md](references/audit-heuristics.md) before classifying tests or evaluating the 10 `Failure Mode` classes.

1. **Trace Axis 1 (Acceptance Criteria / Inferred Rules -> Tests):** Map every `REQ-*` / `[Inferred Rule]` to its automated tests and active `.qa/suites/*.md` cases, recording `Test Oracle` depth (`[UI/API]`, `[DB/State]`, `[Side-Effects]`).
2. **Trace Axis 2 (10-Class `Failure Mode` Taxonomy -> Tests):** Evaluate coverage across all 10 canonical `GLOSSARY.md` classes (`Applicable` or `N/A` with justification):
   - `Spec Ambiguity`
   - `Implicit Business Rule`
   - `Boundary & Input Validation Defect`
   - `Broken State Transition`
   - `Cross-Module Side Effect`
   - `Contract / Integration Drift`
   - `Concurrency Defect`
   - `Auth & Permission Leak`
   - `Migration & Compatibility Defect`
   - `Silent Failure`
3. **Screen every mapped test for all 6 `False-Confidence Test` heuristics:**
   1. **Tautological / trivial assertions** (self-referential checks, mocked-return assertions, or missing assertions).
   2. **Over-mocking collaborators, persistence, or boundaries** (stubbing DB/ORM, authz middleware, or state guards instead of only external non-idempotent third-party I/O).
   3. **Happy-path-only checks** (missing negative, boundary, unauthorized, or failure/rollback paths).
   4. **Missing multi-layer / side-effect `Test Oracle`s** (verifying only HTTP status or UI toast while ignoring persisted state, queues, or sibling mutations).
   5. **Rubber-stamp snapshots or over-broad matchers** (`toMatchSnapshot()`, `toBeDefined()`, `toBeTruthy()`, `status < 500` without field/invariant checks).
   6. **Shared-state, timing-brittle (`sleep`), or exception-swallowing tests** (order-coupled globals, fixed delays, or `try/catch` / conditional blocks that bypass assertions).

**Hard rule:** Any item whose verifying automated coverage fails one or more heuristics above MUST be marked **`Weak-False-Confidence`**—never count a `Weak-False-Confidence` test as `Covered-Adequate`.

**Completion criterion:** Every `REQ-*` / `[Inferred Rule]` and all 10 `Failure Mode` classes are mapped to tests, and every mapped test has been screened against all 6 `False-Confidence Test` heuristics.

---

## Step 3 — Classify Items & Assign Coverage Verdict

1. **Assign one of 5 per-item statuses** (rules in [references/audit-heuristics.md](references/audit-heuristics.md)):
   - **`Covered-Adequate`**: Active automated test(s) verify positive, negative/boundary, and multi-layer `Test Oracle` depth without `False-Confidence Test` flaws.
   - **`Weak-False-Confidence`**: Mapped automated test(s) violate one or more of the 6 `False-Confidence Test` heuristics.
   - **`Partial`**: Sound automated test(s) cover part of the criterion/risk, but miss required variants, multi-layer `Test Oracle` checks, or applicable `Failure Mode`s.
   - **`Uncovered`**: Zero active automated tests and zero active `.qa/suites/*.md` cases verify the item.
   - **`Designed (Manual-Only)`**: Covered by an active `.qa/suites/*.md` case with clear steps and multi-layer `Test Oracle`, without automated coverage yet; flag **`P0` and `P1`** items as automation gaps.
2. **Assign overall coverage verdict** (purely on coverage adequacy and test trustworthiness):
   - **`Inadequate`**: Any `P0` item is `Uncovered` or `Weak-False-Confidence`, any applicable high-risk `Failure Mode` (`Auth & Permission Leak`, `Migration & Compatibility Defect`, `Concurrency Defect`, `Broken State Transition`, or critical `Silent Failure`) lacks sound automated coverage, or systemic `False-Confidence Test` flaws undermine suite trust.
   - **`Needs Hardening`**: Zero `P0` `Uncovered`/`Weak-False-Confidence` gaps, but at least one `P0` item is `Designed (Manual-Only)` or `Partial`, any `P1` item is non-adequate, or `P2`/`P3` `False-Confidence Test` findings need hardening.
   - **`Adequate`**: All `P0` and `P1` items and applicable high-risk `Failure Mode`s are `Covered-Adequate` with verified multi-layer `Test Oracle` depth.

**Completion criterion:** Every audited item carries one of the 5 canonical statuses, every `Weak-False-Confidence` test and `P0`/`P1` manual automation gap is flagged, and the overall verdict (`Adequate`, `Needs Hardening`, or `Inadequate`) is locked without evaluating open `Defect`s or issuing `Go`/`No-Go`.

---

## Step 4 — Emit 5-Part Coverage Adequacy Report & Prioritized Gaps

Follow [references/report-template.md](references/report-template.md) to deliver the 5-part report in chat:
1. **Summary Verdict & Counts** (verdict, 5-status counts, high-risk `Failure Mode` gap count, optional secondary `% line/branch coverage` note).
2. **Acceptance Criterion / Inferred-Rule Traceability Matrix**.
3. **10-Class `Failure Mode` Coverage Matrix**.
4. **`False-Confidence Test` Findings (`FC-*`) & Concrete Fix Recommendations**.
5. **Prioritized Gap List (`P0`–`P3`, `GAP-*`)** — note neutrally that if `qa-design-tests` is installed, it can generate missing `TC-*` suites, and if `qa-execute-tests` is installed, it can harden `FC-*` tests and automate `GAP-*` items (`qa-release-gate` consumes this audit during release gating).

Persist to `.qa/reports/<slug>-coverage-audit.md` (including checkpoint YAML frontmatter and `<= 25`-line `## Handoff Summary`) **only** when chaining `.qa/reports/<slug>-*` checkpoints or explicitly requested by the user.

**Completion criterion:** All 5 report parts are complete, all source and test files remain untouched, no raw secrets appear, and `.qa/reports/<slug>-coverage-audit.md` includes valid checkpoint frontmatter plus `<= 25`-line `## Handoff Summary` if persisted.
