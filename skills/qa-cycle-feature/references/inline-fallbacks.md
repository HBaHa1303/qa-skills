# Feature Cycle Inline Fallbacks

## Table of Contents

- [1. Shared Checkpoint Frontmatter & Handoff Summary Schema](#1-shared-checkpoint-frontmatter--handoff-summary-schema)
- [2. Fallback: `qa-interrogate-spec` (`.qa/reports/<slug>-spec-interrogation.md`)](#2-fallback-qa-interrogate-spec-qareportsslug-spec-interrogationmd)
- [3. Fallback: `qa-audit-diff` (`.qa/reports/<slug>-diff-audit.md`)](#3-fallback-qa-audit-diff-qareportsslug-diff-auditmd)
- [4. Fallback: `qa-audit-codebase` (`.qa/reports/<slug>-codebase-dossier.md`)](#4-fallback-qa-audit-codebase-qareportsslug-codebase-dossiermd)
- [5. Fallback: `qa-plan-tests` (`.qa/reports/<slug>-plan.md`)](#5-fallback-qa-plan-tests-qareportsslug-planmd)
- [6. Fallback: `qa-design-tests` (`.qa/suites/<slug>.md` + RFC 4180 CSV)](#6-fallback-qa-design-tests-qasuitesslugmd--rfc-4180-csv)

---

Use these minimal stage checklists **only** when the corresponding `qa-<name>` skill is not installed in the active skill set or under `.agents/skills/qa-<name>/SKILL.md`. Every fallback must emit the exact same checkpoint schema and `.qa/` path as the full sibling skill so sessions remain interchangeable and resumable.

---

## 1. Shared Checkpoint Frontmatter & Handoff Summary Schema

Every `.qa/reports/<slug>-<stage>.md` checkpoint must begin with this YAML frontmatter and `<= 25`-line `## Handoff Summary`:

```yaml
---
skill: <qa-interrogate-spec|qa-audit-diff|qa-audit-codebase|qa-plan-tests>
stage: <spec-interrogation|diff-audit|codebase-dossier|plan>
status: <completed|blocked>
target: <ticket/PR/branch/spec ref>
slug: <kebab-case-slug>
date: <YYYY-MM-DD>
artifact_language: <en|vi>
confidence: <high|medium|partial>
upstream_refs: [<prior .qa/reports/... paths>]
skipped_stages: [<stage: reason>]
---

## Handoff Summary

- **Key Counts / Verdict:** `<concise counts and readiness/posture verdict>`
- **Confirmed IDs:** `<AC-*/RISK-*/RULE-*/STATE-*/EXP-* or None>`
- **Open Assumptions / Blockers:** `<ASM-*, AMB-*, BLIND-*, or none>`
- **Next Recommended Stage:** `<next stage or action>`
```

**Invariants:**
- Keep `## Handoff Summary` strictly `<= 25` lines.
- Never create empty stub files for skipped stages; list skipped stages in `skipped_stages` and mention them in `## Handoff Summary` on the first executed report.
- Never write raw secrets (`.env` values, passwords, tokens, keys); mask accidental discoveries as `<REDACTED>`.

---

## 2. Fallback: `qa-interrogate-spec` (`.qa/reports/<slug>-spec-interrogation.md`)

1. **Select mode:** `Spec-Only / UI-Only` (no repo; mark code-dependent unknowns `Unverified-in-Spec`) or `Code-Assisted` (inspect only routes/schemas/entities named in the spec).
2. **Conditional Round 0:** If the requirement is severely underspecified (missing actor, trigger, success outcome, or failure boundary), draft 3–5 foundational questions first (with `➡️` defaults, or `[ASSUMPTION - NEEDS SIGN-OFF]` in batch mode).
3. **10-Class `Failure Mode` Sweep:** Evaluate `Spec Ambiguity`, `Implicit Business Rule`, `Boundary & Input Validation Defect`, `Broken State Transition`, `Cross-Module Side Effect`, `Contract / Integration Drift`, `Concurrency Defect`, `Auth & Permission Leak`, `Migration & Compatibility Defect`, and `Silent Failure`.
4. **Assign IDs & Multi-Layer `Test Oracle`s:**
   - Tag questions `AMB-01..N` (`Q1..Qn`), assumptions `ASM-01..N` (`[ASSUMPTION - NEEDS SIGN-OFF]`), risks `RISK-01..N`, and criteria `AC-01..N`.
   - Every `AC-*` must specify `[UI/API]`, `[DB/State]`, and `[Side-Effects]` oracle lines.
5. **Emit sections in `.qa/reports/<slug>-spec-interrogation.md`:**
   - Checkpoint frontmatter (`skill: qa-interrogate-spec`, `stage: spec-interrogation`) + `## Handoff Summary`
   - `## 1. Context & Mode`
   - `## 2. Spec Ambiguity & Open Questions`
   - `## 3. Testable Acceptance Criteria & Multi-Layer Test Oracles`
   - `## 4. 10-Class Failure Mode Checklist`
   - `## 5. Handoff Notes`

---

## 3. Fallback: `qa-audit-diff` (`.qa/reports/<slug>-diff-audit.md`)

1. **Resolve diff:** Explicit PR/commit range, current branch vs default base, working tree (`git diff`), or pasted patch (`diff-only` mode).
2. **Triage large diffs (`> 15` files or `> 600` changed lines):** Audit Tier 1 files deeply (auth/authz, DB migrations/schemas, state transitions, persistence/billing/external I/O, APIs/events, flags, jobs) and log Tier 2 surface-scanned files (styles, copy, lockfiles, generated assets) under `Blind Spots`.
3. **Trace outward `Blast Radius`:** Inspect modified hunks, 1-hop callers/consumers, and sibling handlers lacking newly added guards (log `Diff-Only Mode` limits if repo access is unavailable).
4. **10-Class Audit & Posture:** Record `RISK-*` findings with `file:line`, evidence tag (`Confirmed-in-Code` | `Inferred-from-Pattern` | `Opaque`), and `Severity` cue (`S1-Blocker`–`S4-Minor`). Assign `Diff Risk Posture` (`High-Risk` | `Medium-Risk` | `Low-Risk`). Escalate narrowly to `qa-audit-codebase` fallback only if `Opaque` modules outside the diff block understanding.
5. **Emit sections in `.qa/reports/<slug>-diff-audit.md`:**
   - Checkpoint frontmatter (`skill: qa-audit-diff`, `stage: diff-audit`) + `## Handoff Summary`
   - `## 1. Diff Scope & Risk Summary`
   - `## 2. Outward Blast Radius`
   - `## 3. 10-Class Failure Mode Findings`
   - `## 4. Diff Test-Gap & Must-Verify Before Merge`
   - `## 5. Blind Spots`

---

## 4. Fallback: `qa-audit-codebase` (`.qa/reports/<slug>-codebase-dossier.md`)

1. **Reconnaissance & Scoping Gate:** Count source files and domains; in orchestrator runs, auto-lock 1–2 modules directly touched by the feature/spec and record deferred areas in `Blind Spots & Verification Needs` (`BLIND-*`).
2. **4-Surface Forensics:** Trace (a) Entry Points (routes, UI triggers, CLI, webhooks, cron/queues), (b) Data & State Mutations (ORM/SQL writes, status fields, caches, events), (c) Auth/Tenant/Input Guards, and (d) Error-Handling & Catch Surfaces.
3. **10-Class Audit & Evidence Tags:** Catalog `RULE-*` (`Implicit Business Rule`), `STATE-*` transitions, `SIDE-*` (`Cross-Module Side Effect`), and `RISK-*` findings with `file:line` and `Confirmed-in-Code` | `Inferred-from-Pattern` | `Opaque`. Isolate all unverified surfaces in `BLIND-*`.
4. **Emit sections in `.qa/reports/<slug>-codebase-dossier.md`:**
   - Checkpoint frontmatter (`skill: qa-audit-codebase`, `stage: codebase-dossier`) + `## Handoff Summary`
   - `## 1. Module Scope & Confidence`
   - `## 2. Entry Points & Data/State Flows`
   - `## 3. Implicit Business Rules & State Transitions`
   - `## 4. Cross-Module Side Effects & Silent Failure Surfaces`
   - `## 5. 10-Class Failure Mode Risk Map`
   - `## 6. Blind Spots & Verification Needs`

---

## 5. Fallback: `qa-plan-tests` (`.qa/reports/<slug>-plan.md`)

1. **Lock Mode & Safety Tier:** Set `Grey/White-box` or `Black-box` (splitting QA-Executable Layers from Dev-Handoff Recommendations). Read `docs/qa/context.md` for `Environment Safety Tier` (`safe-to-mutate` | `shared-caution` | `read-only`), defaulting to `shared-caution`. Gate mutating/concurrency tests on `read-only` targets as `Out of Scope / Blocked`.
2. **Enforce Mocking Boundary & Oracle Check:** Mock only non-idempotent third-party side effects (payments, email/SMS, outbound webhooks); keep persistence and authz real. Flag oracle-less items as `Needs Clarification (Spec Ambiguity)`.
3. **Layer Allocation:** Assign 1 Primary Layer (`Unit` | `Integration` | `API/Contract` | `E2E/UI` | `Manual Exploratory`) + justified Secondary Layer(s), pushing boundary/state permutations down from `E2E/UI`.
4. **Selective Charters (`EXP-<AREA>-NNN`):** Author 7-field charters (`Charter ID`, `Target & Failure Modes`, `Environment & Role`, `Timebox`, `Mission`, `Heuristics / Probes`, `Oracle Signals & Debrief Prompt`) only for high-uncertainty, legacy, or complex concurrency/UX flows (omit for simple CRUD).
5. **Section 6 Design Action Handoff:** Label every row `Scripted TC`, `Automated-Only (Dev)`, `Exploratory Charter`, or `Out of Scope / Blocked`, passing **only** `Scripted TC` items in Section 6B.
6. **Emit sections in `.qa/reports/<slug>-plan.md`:**
   - Checkpoint frontmatter (`skill: qa-plan-tests`, `stage: plan`) + `## Handoff Summary`
   - `## 1. Scope & Inputs Summary`
   - `## 2. Environment Safety & Data/Mocking Plan`
   - `## 3. Risk-Based Test Strategy & Layer Matrix`
   - `## 4. Exploratory Testing Charters`
   - `## 5. Exit / Readiness Notes & Open Risks`
   - `## 6. Handoff Block for qa-design-tests`

---

## 6. Fallback: `qa-design-tests` (`.qa/suites/<slug>.md` + RFC 4180 CSV)

1. **Consume Section 6B (`Scripted TC` only):** Keep `Automated-Only (Dev)`, `Exploratory Charter`, and `Out of Scope / Blocked` out of `.qa/suites/<slug>.md`. If `plan` was bypassed or partial, extract requirements and flag missing oracles as `Needs Clarification (Spec Ambiguity)`.
2. **Apply Triggered Techniques (with Anti-Bloat Cap):** Use EP/BVA (boundary values), Decision Tables (`>= 2` combining conditions), State Transitions (valid, illegal, skipped-guard, partial-failure recovery), Pairwise (`>= 3` orthogonal parameters), and Negative/Authz probes permitted by `Environment Safety Tier`.
3. **Write `.qa/suites/<slug>.md` with ID stability:**
   - Scan existing `.qa/suites/<slug>.md` first; preserve active `TC-<AREA>-NNN` IDs, mark obsolete cases `### [Deprecated] TC-<AREA>-NNN: <Title>`, and assign `max + 1` per `<AREA>` to new scenarios.
   - Begin with `## Suite Metadata` (`Suite Name`, `Source Refs`, `Technique Summary`, `Artifact Language`) and `## Section: <Section Name>`.
   - Format every `### TC-<AREA>-NNN: <Title>` card with all 10 fields: `Priority` (`P0`–`P3`), `Type` (`Functional` | `Boundary` | `Negative` | `State` | `Auth/Authz` | `Regression` | `Smoke`), `Requirement Ref`, `Automation Candidate` (`Yes` | `No` | `Existing`), `Preconditions` (role + credential pointer only), numbered `Steps` (`>` or `/` for breadcrumbs; ` -> ` only for TestRail step-expected overrides), and `Expected Result` with `[UI/API]`, `[DB/State]`, and `[Side-Effects]` (or `[Unobserved - black-box]`) lines.
4. **CSV Export (when auto-configured in `docs/qa/test-export.md` or requested by user):**
   - Format strictly per RFC 4180 (quote cells containing `,`, `"`, `\n`, or `\r`; double internal quotes `""`; use UTF-8 with BOM when writing CSV files for Excel compatibility) and write to `.qa/exports/<slug>-{testrail|sheets}.csv`:
   - **TestRail Single-Row (`Text`):** `Title,Section,Template,Type,Priority,Preconditions,Steps,Expected Result,References` (`Template` = `Test Case (Text)`).
   - **TestRail Multi-Row (`Separate Steps`):** `Title,Section,Template,Type,Priority,Preconditions,Steps (Step),Steps (Expected Result),References` (`Template` = `Test Case (Steps)` on step 1, blank metadata on subsequent steps).
   - **Google Sheets CSV:** `ID,Section,Title,Type,Priority,Requirement Ref,Preconditions,Steps,Expected Result,Automation Candidate,Status,Actual Result,Bug Link,Notes` (execution columns blank).
