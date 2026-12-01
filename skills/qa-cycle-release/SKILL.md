---
name: qa-cycle-release
description: Orchestrates an end-to-end release-readiness QA cycle across diff forensics, coverage auditing, open-defect scanning, and the release gate.
disable-model-invocation: true
---

# QA Cycle Release

Coordinate end-to-end release-readiness QA across release diff forensics, coverage adequacy auditing, open-`Defect` scanning, a critical-gap pause checkpoint, and the human-confirmed `Release Gate`, with context-light `.qa/reports/` checkpoints and inline fallbacks when sibling `qa-*` skills are absent.

## Guardrails, Language & Adapter Rules

- **Read-only on application code, tests, and external trackers:** Never modify source files, tests, schemas, `.qa/bugs/`, or external tracker records. Persist artifacts solely under `.qa/reports/<slug>-<stage>.md`.
- **No Raw Secrets Rule:** Never read `.env`, private keys, or credential dumps, and never echo literal tokens, passwords, or keys; mask accidental discoveries as `<REDACTED>` and cite only `file:line` and pointer names.
- **Silent zero-config context load:** Read `GLOSSARY.md`, `docs/adr/`, `docs/qa/context.md`, `docs/qa/bug-tracker.md`, `docs/qa/test-export.md`, and `docs/agents/issue-tracker.md` if present; fall back silently to `.qa/` defaults (`.qa/reports/`, `.qa/suites/`, `.qa/bugs/`) when absent.
- **Bilingual policy:** Keep YAML keys, `GLOSSARY.md` terms, stage names, IDs (`RISK-*`, `GAP-*`, `FC-*`, `WVR-*`, `BUG-*`), `Severity` (`S1-Blocker`–`S4-Minor`), `Priority` (`P0-Immediate`–`P3-Low`), coverage verdicts (`Adequate`, `Needs Hardening`, `Inadequate`), `Unverified` tags, and `Release Gate` verdicts (`Go`, `Conditional-Go`, `No-Go`) in **English**. Conduct all checkpoint summaries, critical-gap prompts, and Draft-then-Confirm questions in the user's prompt language (**English or Vietnamese**). Persisted `.qa/reports/<slug>-<stage>.md` files honor `Artifact language` in `docs/qa/context.md` when set, otherwise matching the prompt language.

---

## Step 1 — Resolve Release Target, `<slug>`, Resume State & Delegation

1. **Derive `<slug>` and release target:** Identify the release tag, branch/PR, commit range, or black-box release bundle and normalize a kebab-case `<slug>` (`^[a-z0-9-]+$`, for example `rel-v2-4-0`).
2. **Context-light resume check (existing `<slug>`):**
   - Check `.qa/reports/<slug>-diff-audit.md`, `.qa/reports/<slug>-coverage-audit.md`, `.qa/reports/<slug>-defect-scan.md`, and `.qa/reports/<slug>-release-gate.md`.
   - If any prior checkpoints exist for `<slug>`, read **only** their YAML frontmatter and `## Handoff Summary` (`<= 25` lines) — never load full prior report bodies unless the user explicitly asks to zoom into a specific report.
   - Present the discovered state (`stage`, `status`, `confidence`, `skipped_stages`, open blockers) and ask whether to **resume** from the next incomplete stage or **re-run** a prior stage.
3. **Tool-agnostic delegation & smart-zone isolation:**
   - For each sibling stage (`qa-audit-diff`, `qa-audit-coverage`, `qa-release-gate`), if `qa-<name>` is available in the active skill set (or under `.agents/skills/qa-<name>/SKILL.md`), apply its full workflow and persist its checkpoint artifact; otherwise load [references/inline-fallbacks.md](references/inline-fallbacks.md) for the minimal stage checklist producing identical artifact schemas.
   - When the host harness supports subagents or delegated workers, run heavy read-only forensics (`qa-audit-diff`, `qa-audit-coverage`) in isolated subagents that persist `.qa/reports/<slug>-<stage>.md` and return only the artifact path plus its `<= 25`-line `## Handoff Summary` to the orchestrator window. Stage 4 (`qa-release-gate`) reads upstream `## Handoff Summary` blocks first and zooms selectively.
4. **Standardized checkpoint header (`.qa/reports/<slug>-<stage>.md`):** Every executed stage report opens with this YAML frontmatter immediately followed by a `<= 25`-line `## Handoff Summary` (`Key Counts / Verdict`, `Confirmed IDs`, `Open Assumptions / Blockers`, `Next Recommended Stage`):

```yaml
---
skill: <qa-audit-diff|qa-audit-coverage|qa-cycle-release|qa-release-gate>
stage: <diff-audit|coverage-audit|defect-scan|release-gate>
status: <completed|blocked>
target: <release tag/PR/branch/bundle ref>
slug: <kebab-case-slug>
date: <YYYY-MM-DD>
artifact_language: <en|vi|...>
confidence: <high|medium|partial>
upstream_refs: [<prior .qa/reports/... paths>]
skipped_stages: [<stage: reason>]
---
```

**Completion criterion:** Release target, `<slug>`, resume decision (when prior checkpoints exist), and delegation mode are locked before executing Stage 1.

---

## Step 2 — Stage 1: Release Diff Forensics (`qa-audit-diff`)

1. **When a git repository or diff exists:**
   - Run `qa-audit-diff` (or its inline fallback) against the release branch, tag, or commit range, emphasizing outward `Blast Radius`, `Migration & Compatibility Defect` / rollback surfaces, `Opaque` `Blind Spots`, and diff test-gap signals.
   - Persist `.qa/reports/<slug>-diff-audit.md` with checkpoint frontmatter and `<= 25`-line `## Handoff Summary`.
2. **Graceful black-box skip when no git repository or diff exists:**
   - Do **not** create an empty stub `.qa/reports/<slug>-diff-audit.md` file.
   - Record `diff-audit: no git diff or repository available` in downstream `skipped_stages` (and note it in `## Handoff Summary` of the first executed stage), carrying `skipped_stages` forward through Stage 4.
   - Explicitly mark release diff areas **`Unverified`** so `qa-release-gate` enforces the missing-evidence fail-safe and prevents a clean `Go`.

**Completion criterion:** Either `.qa/reports/<slug>-diff-audit.md` is persisted, or `diff-audit` is cleanly skipped without a stub file and flagged `Unverified` via `skipped_stages`.

---

## Step 3 — Stage 2: Coverage Audit + Open-`Defect` Scan

Execute both Stage 2 checks (passing `.qa/reports/<slug>-diff-audit.md` in `upstream_refs` when present and propagating `skipped_stages`):

1. **Coverage Audit (`qa-audit-coverage` → `.qa/reports/<slug>-coverage-audit.md`):**
   - Audit automated test suites and active `.qa/suites/*.md` cases against release `Testable Acceptance Criterion`s, release notes/changelog, or `[Inferred Rule]`s and all 10 `Failure Mode` classes, screening for `False-Confidence Test` patterns.
   - **Strict boundary:** `qa-audit-coverage` never evaluates `Defect`s or emits `Go`, `Conditional-Go`, or `No-Go`.
2. **Open-`Defect` Scan (read-only → `.qa/reports/<slug>-defect-scan.md`):**
   - Resolve the tracker read-only in strict adapter order (using [references/inline-fallbacks.md](references/inline-fallbacks.md) for query patterns and report schema):
     1. `docs/qa/bug-tracker.md` (standalone or reference-first inheriting `docs/agents/issue-tracker.md`).
     2. `docs/agents/issue-tracker.md` (read-only lookup when `docs/qa/bug-tracker.md` is absent).
     3. `.qa/bugs/` (`BUG-*.md` fallback when no tracker is configured, or offline fallback when external CLI/MCP is unavailable/unauthenticated—marking unavailable external tracker queries `Unverified` with `partial` confidence).
   - Query **two mandatory cohorts** read-only using **metadata-only fields** (`ID`, `title`, labels/`Severity`/`Priority`, state, touched module/file, `URL`)—omit full descriptions and comment threads unless zooming into an `S1-Blocker` / `P0-Immediate` candidate:
     - **Repo-wide high-severity cohort:** All open `S1-Blocker` / `S2-Critical`, `P0-Immediate` / `P1-High`, or blocker-labeled `Defect`s across the entire repository.
     - **Diff-touched module cohort:** All open `Defect`s (any `Severity`/`Priority`) touching modules, endpoints, tables, or files changed in the release diff (plus any `wontfix` residual risks in those modules).
   - Persist `.qa/reports/<slug>-defect-scan.md` with checkpoint frontmatter (`skill: qa-cycle-release`, `stage: defect-scan`) and `<= 25`-line `## Handoff Summary`.

| Stage | Skill (or Inline Fallback) | Checkpoint Artifact | Core Output |
|---|---|---|---|
| Stage 1 | `qa-audit-diff` | `.qa/reports/<slug>-diff-audit.md` | `Diff Risk Posture`, `Blast Radius`, rollback cues (or graceful skip) |
| Stage 2A | `qa-audit-coverage` | `.qa/reports/<slug>-coverage-audit.md` | 5-status coverage matrix, `FC-*`, `GAP-*`, coverage verdict |
| Stage 2B | Open-`Defect` Scan | `.qa/reports/<slug>-defect-scan.md` | Repo-wide `S1`/`S2` + `P0`/`P1`/blocker + diff-touched open `Defect`s |
| Stage 4 | `qa-release-gate` | `.qa/reports/<slug>-release-gate.md` | 2-step Draft-then-Confirm `Release Gate` & 7-field `Waiver` register |

**Completion criterion:** `.qa/reports/<slug>-coverage-audit.md` (without `Defect` triage or `Go`/`No-Go` verdicts) and `.qa/reports/<slug>-defect-scan.md` (covering both cohorts read-only) are persisted with valid `## Handoff Summary` blocks.

---

## Step 4 — Stage 3: Critical-Gap Checkpoint & Stage 4: `Release Gate` (`qa-release-gate`)

1. **Critical-Gap Checkpoint (Pause 1 Beat):**
   - Inspect `## Handoff Summary` across Stage 1–2 checkpoints for critical gaps:
     - Any `P0` `Uncovered` or `Weak-False-Confidence` gap in `.qa/reports/<slug>-coverage-audit.md`, **or**
     - Any open `S1-Blocker` or `P0-Immediate` `Defect` in `.qa/reports/<slug>-defect-scan.md` (or `S1-Blocker` finding in `.qa/reports/<slug>-diff-audit.md`).
   - If any critical gap exists, **pause 1 beat**, present the critical gaps concisely in the user's language, and ask whether to:
     - **Stop and remediate first:** Run `qa-design-tests` (to design/harden missing `P0` tests) or `qa-investigate-defect` / `qa-triage-defect` (to investigate, fix, or re-triage open `Defect`s), **or** pause and resume `qa-release-gate` later in a fresh session via `<slug>` (all Stage 1–2 checkpoints are already saved on disk), **or**
     - **Proceed into `qa-release-gate`:** Explicitly warn that `qa-release-gate` enforces **`No-Go`** for unresolved `S1-Blocker` / `P0-Immediate` `Defect`s or `Inadequate` `P0` coverage, and requires complete 7-field **`Waiver`s** for any eligible `S2-Critical` / `S3-Major` / `Needs Hardening` / non-critical `Unverified` items.
2. **Stage 4 — `Release Gate` (`qa-release-gate` → `.qa/reports/<slug>-release-gate.md`):**
   - Pass all completed `.qa/reports/<slug>-*.md` paths in `upstream_refs` and preserve `skipped_stages` (keeping any skipped diff-audit or unavailable tracker surface tagged `Unverified` to block a clean `Go`).
   - Run `qa-release-gate`'s **mandatory 2-step Draft-then-Confirm human gate** (or the inline fallback in [references/inline-fallbacks.md](references/inline-fallbacks.md)):
     - **Gate Step A:** Present the **Draft Gate Summary** (proposed verdict, criteria matrix, blockers, pending 7-field `Waiver`s, and missing-context confirmation questions) and **wait for explicit human confirmation**.
     - **Gate Step B:** After receiving explicit human confirmation, emit the **Final `Release Gate` Report** (`Go` | `Conditional-Go` | `No-Go`) and persist `.qa/reports/<slug>-release-gate.md`.
3. **Final Cycle Summary:** Report all created/updated `.qa/reports/<slug>-*.md` paths, `skipped_stages`, `Unverified` areas, confirmed `WVR-*` IDs, and the final `Release Gate` verdict.

**Completion criterion:** Critical-gap checkpoint was respected, `qa-release-gate` completed both Draft and human-confirmed Final steps, `.qa/reports/<slug>-release-gate.md` is persisted, and zero source files, tests, or external trackers were modified.
