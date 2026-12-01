# Release Cycle Inline Fallbacks

## Table of Contents

- [1. Shared Checkpoint Frontmatter & Handoff Summary Schema](#1-shared-checkpoint-frontmatter--handoff-summary-schema)
- [2. Fallback: `qa-audit-diff` (`.qa/reports/<slug>-diff-audit.md`)](#2-fallback-qa-audit-diff-qareportsslug-diff-auditmd)
- [3. Fallback: `qa-audit-coverage` (`.qa/reports/<slug>-coverage-audit.md`)](#3-fallback-qa-audit-coverage-qareportsslug-coverage-auditmd)
- [4. Stage Checklist: Open-`Defect` Scan (`.qa/reports/<slug>-defect-scan.md`)](#4-stage-checklist-open-defect-scan-qareportsslug-defect-scanmd)
- [5. Fallback: `qa-release-gate` (`.qa/reports/<slug>-release-gate.md`)](#5-fallback-qa-release-gate-qareportsslug-release-gatemd)

---

Use these minimal stage checklists **only** when the corresponding `qa-<name>` skill is not installed in the active skill set or under `.agents/skills/qa-<name>/SKILL.md` (Section 4 also defines the canonical Open-`Defect` Scan schema used on every `qa-cycle-release` run). Every fallback must emit the exact same `.qa/reports/<slug>-<stage>.md` checkpoint schema so sessions remain interchangeable and resumable.

---

## 1. Shared Checkpoint Frontmatter & Handoff Summary Schema

Every `.qa/reports/<slug>-<stage>.md` checkpoint must begin with this YAML frontmatter and `<= 25`-line `## Handoff Summary`:

```yaml
---
skill: <qa-audit-diff|qa-audit-coverage|qa-cycle-release|qa-release-gate>
stage: <diff-audit|coverage-audit|defect-scan|release-gate>
status: <completed|blocked>
target: <release tag/PR/branch/bundle ref>
slug: <kebab-case-slug>
date: <YYYY-MM-DD>
artifact_language: <en|vi>
confidence: <high|medium|partial>
upstream_refs: [<prior .qa/reports/... paths>]
skipped_stages: [<stage: reason>]
---

## Handoff Summary

- **Key Counts / Verdict:** `<concise counts and stage verdict>`
- **Confirmed IDs:** `<RISK-*/GAP-*/FC-*/BUG-*/WVR-* or None>`
- **Open Assumptions / Blockers:** `<critical gaps, Unverified areas, Opaque edges, or None>`
- **Next Recommended Stage:** `<next stage or remediation action>`
```

**Invariants:**
- Keep `## Handoff Summary` strictly `<= 25` lines.
- Never create empty stub files for skipped stages; record `diff-audit: no git diff or repository available` in `skipped_stages` and `## Handoff Summary` of the first executed stage, carrying `skipped_stages` forward across downstream checkpoints.
- Never write raw secrets (`.env` values, passwords, tokens, keys); mask accidental discoveries as `<REDACTED>`.

---

## 2. Fallback: `qa-audit-diff` (`.qa/reports/<slug>-diff-audit.md`)

1. **Graceful skip check:** If no git repository, commit range, PR diff, or pasted patch exists, **skip this stage** without writing `.qa/reports/<slug>-diff-audit.md`; record `diff-audit: no git diff or repository available` in downstream `skipped_stages` and mark release diff areas `Unverified`.
2. **Triage large diffs (`> 15` files or `> 600` changed lines):** Audit Tier 1 files deeply (auth/authz, DB migrations/schemas, state transitions, persistence/billing/external I/O, public APIs/events, feature flags, background jobs) and record Tier 2 surface-scanned files (styles, copy, lockfiles, generated assets) under `Blind Spots`.
3. **Trace outward `Blast Radius` & rollback readiness:** Inspect modified hunks, 1-hop callers/consumers, sibling handlers lacking newly added guards, and schema/migration rollback safety.
4. **10-Class `Failure Mode` Sweep & Posture:** Evaluate `Spec Ambiguity`, `Implicit Business Rule`, `Boundary & Input Validation Defect`, `Broken State Transition`, `Cross-Module Side Effect`, `Contract / Integration Drift`, `Concurrency Defect`, `Auth & Permission Leak`, `Migration & Compatibility Defect`, and `Silent Failure`. Tag `RISK-*` findings with `file:line`, `Confirmed-in-Code` | `Inferred-from-Pattern` | `Opaque`, and `S1-Blocker`–`S4-Minor`, then assign `Diff Risk Posture` (`High-Risk` | `Medium-Risk` | `Low-Risk`).
5. **Emit `.qa/reports/<slug>-diff-audit.md`:**
   - Checkpoint frontmatter (`skill: qa-audit-diff`, `stage: diff-audit`) + `## Handoff Summary`
   - `## 1. Diff Scope & Risk Summary`
   - `## 2. Outward Blast Radius`
   - `## 3. 10-Class Failure Mode Findings`
   - `## 4. Diff Test-Gap & Must-Verify Before Merge`
   - `## 5. Blind Spots`

---

## 3. Fallback: `qa-audit-coverage` (`.qa/reports/<slug>-coverage-audit.md`)

1. **Collect release requirements & dual test sources:** Extract `Testable Acceptance Criterion`s from release notes/specs (or `[Inferred Rule]`s from diff/code) prioritized `P0`–`P3`. Inspect automated tests and active `.qa/suites/*.md` cases (excluding `[Deprecated]`). Treat line/branch `%` reports as optional secondary signals only.
2. **Screen for all 6 `False-Confidence Test` heuristics:** (1) tautological/trivial assertions, (2) over-mocking DB/authz/state guards, (3) happy-path-only checks, (4) missing multi-layer/side-effect `Test Oracle`s, (5) rubber-stamp snapshots or over-broad matchers (`status < 500`, `toBeDefined()`), and (6) shared-state/timing-brittle/exception-swallowing tests. Any violation forces **`Weak-False-Confidence`**.
3. **Classify items & emit coverage verdict only:** Assign `Covered-Adequate`, `Weak-False-Confidence`, `Partial`, `Uncovered`, or `Designed (Manual-Only)` across requirements and all 10 `Failure Mode` classes. Assign overall coverage verdict (`Adequate` | `Needs Hardening` | `Inadequate`). **Never evaluate `Defect`s or emit `Go`/`Conditional-Go`/`No-Go` in this report.**
4. **Emit `.qa/reports/<slug>-coverage-audit.md`:**
   - Checkpoint frontmatter (`skill: qa-audit-coverage`, `stage: coverage-audit`) + `## Handoff Summary`
   - `## 1. Summary Verdict & Counts`
   - `## 2. Acceptance Criterion / Inferred-Rule Traceability Matrix`
   - `## 3. 10-Class Failure Mode Coverage Matrix`
   - `## 4. False-Confidence Test Findings & Concrete Fix Recommendations` (`FC-*`)
   - `## 5. Prioritized Gap List (P0–P3)` (`GAP-*`)

---

## 4. Stage Checklist: Open-`Defect` Scan (`.qa/reports/<slug>-defect-scan.md`)

1. **Resolve tracker adapter read-only (zero mutations):**
   - **`docs/qa/bug-tracker.md` present:** Use configured read/search operations (inheriting base CLI from `docs/agents/issue-tracker.md` in `reference-first` mode) and QA label mappings.
   - **`docs/qa/bug-tracker.md` absent, `docs/agents/issue-tracker.md` present:** Run read-only queries using `docs/agents/issue-tracker.md`.
   - **Neither present or external CLI/MCP unavailable/unauthenticated:** Scan `.qa/bugs/BUG-*.md` locally; if an external tracker was configured but unreachable, mark external tracker coverage `Unverified` and set `confidence: partial`.
2. **Query two mandatory open-`Defect` cohorts (metadata-only first):** Fetch `ID`, `title`, labels/`Severity`/`Priority`, state, touched module/file, and `URL`—omit full record bodies and comment threads unless zooming into an `S1-Blocker` / `P0-Immediate` candidate:
   - **Cohort A — Repo-wide high-severity/priority:** All open `S1-Blocker` / `S2-Critical`, `P0-Immediate` / `P1-High`, or blocker-labeled `Defect`s anywhere in the repository.
   - **Cohort B — Diff-touched modules:** All open `Defect`s (all `Severity`/`Priority` levels) touching files, endpoints, tables, or modules changed in `.qa/reports/<slug>-diff-audit.md` (mark Cohort B `Unverified (no diff-audit)` if `diff-audit` was skipped). Also note any `wontfix` residual risks in changed areas.
3. **Emit `.qa/reports/<slug>-defect-scan.md`:**
   - Checkpoint frontmatter (`skill: qa-cycle-release`, `stage: defect-scan`) + `## Handoff Summary`
   - `## 1. Tracker Adapter & Scan Scope` (`Adapter source`, `Cohorts queried`, `Unverified tracker gaps`)
   - `## 2. Repo-Wide Open S1/S2 & P0/P1/Blocker Defects` (`ID`, `Title`, `Severity`, `Priority`, `QA State`, `Module`, `Blocker Status`)
   - `## 3. Open Defects Touching Diff-Changed Modules` (`ID`, `Title`, `Severity`, `Priority`, `Touched Module/File`, `Notes`)
   - `## 4. Accepted Residual Risks (wontfix) & Unverified Tracker Surfaces`

---

## 5. Fallback: `qa-release-gate` (`.qa/reports/<slug>-release-gate.md`)

1. **Enforce missing-evidence fail-safe:** Any skipped or unavailable evidence pillar (including skipped `diff-audit` or unreachable tracker) MUST be marked **`Unverified`** in the criteria matrix and **blocks a clean `Go`**.
2. **Apply strict `No-Go` -> `Conditional-Go` -> `Go` rubric:**
   - **`No-Go`:** Any open `S1-Blocker` or `P0-Immediate` `Defect` (cannot be directly waived—must be fixed or explicitly downgraded with technical justification), `Inadequate` or `Unverified` `P0`/`Auth & Permission Leak`/Data Integrity coverage, unsafe/missing migration rollback plan, or unexplained failing `P0`/`P1` tests.
   - **`Conditional-Go`:** Zero open `S1-Blocker`/`P0-Immediate` `Defect`s, verified `P0` flows, passing migration/rollback readiness, and **100%** of accepted `S2-Critical`/`S3-Major` `Defect`s, `Needs Hardening` items, or non-critical `Unverified` areas backed by a complete **7-field `Waiver`** (`Waiver ID`, `Item / Defect Ref`, `Risk Description`, `Mitigation / Workaround`, `Follow-up Ticket & Target Deadline`, `Approver (Human Owner)`, `Confirmed (Yes/No)`).
   - **`Go`:** Zero open `S1`/`S2`/`P0` `Defect`s, `Adequate` critical coverage, verified `Blast Radius` and migration/rollback readiness, passing critical tests, and zero `Unverified` required areas.
3. **Execute mandatory 2-step Draft-then-Confirm human gate:**
   - **Gate Step A:** Present **Draft Gate Summary** (proposed verdict, criteria matrix, blockers, pending 7-field `Waiver`s with `Confirmed: No (Pending)`, missing context questions) and **wait for explicit human confirmation**.
   - **Gate Step B:** After confirmation, emit **Final Release Gate Report** (`Go` | `Conditional-Go` | `No-Go`) and persist `.qa/reports/<slug>-release-gate.md` with checkpoint frontmatter (`skill: qa-release-gate`, `stage: release-gate`) and `<= 25`-line `## Handoff Summary`.
