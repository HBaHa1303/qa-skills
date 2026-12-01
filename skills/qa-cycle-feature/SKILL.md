---
name: qa-cycle-feature
description: Orchestrates an end-to-end feature QA cycle across spec interrogation, code or diff forensics, test planning, and test case design.
disable-model-invocation: true
---

# QA Cycle Feature

Coordinate an end-to-end feature QA cycle across Pillars 1–3 with automatic input routing, context-light `.qa/` checkpoints, interactive Checkpoint-and-Confirm gates (or explicit batch execution), and self-contained inline fallbacks when sibling `qa-*` skills are absent.

## Guardrails, Language & Adapter Rules

- **Read-only on application code:** Never modify source files, application tests, database schemas, or runtime state. Persist artifacts only under `.qa/reports/`, `.qa/suites/`, and `.qa/exports/`.
- **No Raw Secrets Rule:** Never read `.env`, private keys, or credential dumps, and never echo raw tokens, passwords, or connection strings; record credential pointer locations only (`ENV_VAR`, `.env.test` key, vault path).
- **Silent zero-config context load:** Read `GLOSSARY.md`, `docs/adr/`, `docs/qa/context.md`, and `docs/qa/test-export.md` if present. When `docs/qa/` is absent, fall back silently to `.qa/` defaults (`Environment Safety Tier` = `shared-caution`) without blocking.
- **Bilingual policy:** Keep YAML keys, `GLOSSARY.md` terms, stage names, IDs (`AC-*`, `AMB-*`, `ASM-*`, `RISK-*`, `RULE-*`, `STATE-*`, `SIDE-*`, `BLIND-*`, `EXP-*`, `TC-*`), and status tags in **English**. Conduct all Checkpoint-and-Confirm prompts and chat summaries in the user's prompt language (**English or Vietnamese**). Persisted reports and suites honor `Artifact language` in `docs/qa/context.md` when set, otherwise matching the prompt language.

---

## Step 1 — Resolve Slug, Check Resume State & Route Input

1. **Derive `<slug>` and execution mode:**
   - Normalize a kebab-case `<slug>` (`^[a-z0-9-]+$`) from the ticket ID, PR/branch, or feature title (for example, `feat-142-checkout-coupons`).
   - Detect whether the user explicitly opted into upfront batch execution (`"run full cycle with assumptions"` or an equivalent batch directive). Default to the interactive **Checkpoint-and-Confirm Loop**.
2. **Context-light resume check (existing `<slug>`):**
   - Check `.qa/reports/<slug>-spec-interrogation.md`, `.qa/reports/<slug>-diff-audit.md`, `.qa/reports/<slug>-codebase-dossier.md`, `.qa/reports/<slug>-plan.md`, and `.qa/suites/<slug>.md`.
   - If any prior artifacts exist for `<slug>`, read **only** their YAML frontmatter and `## Handoff Summary` (`<= 25` lines) — never load full prior report bodies unless the user explicitly asks to zoom into a specific report.
   - Present the discovered checkpoint state (`stage`, `status`, `confidence`, `skipped_stages`, open `ASM-*` / `AMB-*` / `BLIND-*`) and ask whether to **resume** from the next incomplete stage or **re-run** an earlier stage.
3. **Classify input mode & lock stage pipeline:**
   - **`Spec / UI only` (no repo):** `qa-interrogate-spec` (`Spec-Only / UI-Only`) → `qa-plan-tests` (`Black-box`) → `qa-design-tests`.
   - **`Spec + Repo` (no diff/PR):** `qa-interrogate-spec` (`Code-Assisted`) → `qa-audit-codebase` (target module) → `qa-plan-tests` (`Grey/White-box`) → `qa-design-tests`.
   - **`Spec + Diff / PR`:** `qa-interrogate-spec` (`Code-Assisted`) → `qa-audit-diff` (escalating narrowly to `qa-audit-codebase` only when `qa-audit-diff` encounters `Opaque` or undocumented modules outside the diff) → `qa-plan-tests` (`Grey/White-box`) → `qa-design-tests`.
   - **`Code / PR-only` (no spec):** **Auto-skip Pillar 1** (`skipped_stages: [spec-interrogation: code/PR-only input]`) without creating an empty stub file → branch Pillar 2 to `qa-audit-diff` (for diff/PR/commit range/working tree, with narrow `Opaque` escalation to `qa-audit-codebase` if needed) or `qa-audit-codebase` (for static module/folder target) → `qa-plan-tests` (`Grey/White-box`) → `qa-design-tests`.

**Completion criterion:** `<slug>`, execution mode (interactive or batch), resume decision (if prior checkpoints exist), and exact routed pipeline are confirmed before executing Stage 1.

---

## Step 2 — Execute Routed Stages with Tool-Agnostic Delegation

Run each routed stage in order, passing prior checkpoint paths in `upstream_refs` and keeping every report aligned with the standardized checkpoint contract:

- **Tool-agnostic delegation rule:** For each stage (`qa-interrogate-spec`, `qa-audit-diff`, `qa-audit-codebase`, `qa-plan-tests`, `qa-design-tests`), if `qa-<name>` is available in the active skill set (or under `.agents/skills/qa-<name>/SKILL.md`), apply its full workflow and persist its checkpoint artifact; otherwise load [references/inline-fallbacks.md](references/inline-fallbacks.md) for the minimal stage checklist producing identical artifact schemas.
- **Smart-zone context isolation:** When the host harness supports subagents or delegated workers, run heavy read-only forensics (`qa-audit-diff`, `qa-audit-codebase`) in an isolated subagent that writes `.qa/reports/<slug>-<stage>.md` and returns only the artifact path plus its `<= 25`-line `## Handoff Summary`. Keep downstream stage intake summary-first: pass `upstream_refs` and load only prior YAML frontmatter, `## Handoff Summary`, and the targeted handoff table (`AC-*` or `Section 6B`) unless zooming is explicitly needed.
- **No empty stub files:** Never write placeholder or empty `.qa/reports/<slug>-<stage>.md` files for auto-skipped stages. Instead, record skipped stages in `skipped_stages` (for example, `skipped_stages: [spec-interrogation: code/PR-only input]`) and note them in `## Handoff Summary` on the first executed stage report, carrying `skipped_stages` forward across downstream reports.
- **Standardized checkpoint header (`.qa/reports/<slug>-<stage>.md`):** Every stage report opens with this YAML frontmatter immediately followed by a `<= 25`-line `## Handoff Summary` (`Key Counts / Verdict`, `Confirmed IDs`, `Open Assumptions / Blockers`, `Next Recommended Stage`):

```yaml
---
skill: <qa-interrogate-spec|qa-audit-diff|qa-audit-codebase|qa-plan-tests>
stage: <spec-interrogation|diff-audit|codebase-dossier|plan>
status: <completed|blocked>
target: <ticket/PR/branch/spec ref>
slug: <kebab-case-slug>
date: <YYYY-MM-DD>
artifact_language: <en|vi|...>
confidence: <high|medium|partial>
upstream_refs: [<prior .qa/reports/... paths>]
skipped_stages: [<stage: reason>]
---
```

### Stage Artifacts & Routing Map

| Stage | Skill (or Inline Fallback) | Checkpoint Artifact | Notes |
|---|---|---|---|
| Pillar 1 | `qa-interrogate-spec` | `.qa/reports/<slug>-spec-interrogation.md` | Skipped on `Code / PR-only`; uses Batch Mode when `"run full cycle with assumptions"` is active |
| Pillar 2 (Diff) | `qa-audit-diff` | `.qa/reports/<slug>-diff-audit.md` | Escalates narrowly to `qa-audit-codebase` only on `Opaque` modules outside the diff |
| Pillar 2 (Module) | `qa-audit-codebase` | `.qa/reports/<slug>-codebase-dossier.md` | Auto-locks 1–2 feature-relevant modules in orchestrator runs when `> 20` files or multiple domains |
| Pillar 3 (Plan) | `qa-plan-tests` | `.qa/reports/<slug>-plan.md` | Passes only `Scripted TC` rows in Section 6B; enforces `Environment Safety Tier` guardrails |
| Pillar 3 (Design) | `qa-design-tests` | `.qa/suites/<slug>.md` | Preserves existing `TC-<AREA>-NNN` IDs and `[Deprecated]` entries; writes 10-field Markdown cards |

**Completion criterion:** Each executed stage writes its valid checkpoint artifact under `.qa/reports/` or `.qa/suites/<slug>.md` with accurate `upstream_refs`, `skipped_stages`, and `<= 25`-line `## Handoff Summary`.

---

## Step 3 — Checkpoint-and-Confirm Loop (or Batch Assumptions Mode)

1. **Interactive Checkpoint-and-Confirm Loop (Default):**
   - After each stage completes and saves its checkpoint file, summarize key findings, confirmed IDs, open questions/`ASM-*`/`BLIND-*`, and the saved checkpoint path in chat.
   - Ask the user to select one action:
     - **`Continue`** to `<next stage>`
     - **`Adjust`** / revise this stage (resolve open questions, narrow modules, or override routing)
     - **`Stop`** here (resume later in a fresh session using `<slug>` to keep context lean)
   - Pause immediately if a stage sets `status: blocked` and requires user input before continuing.
2. **Upfront Batch Opt-In (`"run full cycle with assumptions"`):**
   - When explicitly requested upfront, execute all routed stages end-to-end without inter-stage pauses (isolating heavy Pillar 2 code/diff reads in a subagent when supported):
     - Run `qa-interrogate-spec` in Batch Mode, tagging unresolved ambiguities `[ASSUMPTION - NEEDS SIGN-OFF]` (`ASM-*`).
     - Carry all `[ASSUMPTION - NEEDS SIGN-OFF]`, `Unverified-in-Spec`, and `Opaque` / `BLIND-*` items forward via `## Handoff Summary` and `upstream_refs`.
     - Halt early only if `status: blocked` leaves no inferable target.
   - Present a consolidated list of every unresolved `[ASSUMPTION - NEEDS SIGN-OFF]` and `Opaque` surface at cycle completion for human review.

**Completion criterion:** Either every inter-stage gate is explicitly confirmed (`Continue`), cleanly halted (`Stop`), or executed under explicit `"run full cycle with assumptions"` batch opt-in with all assumptions surfaced.

---

## Step 4 — Conditional CSV Export & Cycle Summary

1. **Always persist `.qa/suites/<slug>.md`:** Verify all 10 canonical test-case fields are valid before finishing `qa-design-tests`.
2. **Check `docs/qa/test-export.md` before exporting CSV:**
   - **Default preset configured (`TestRail Single-Row`, `TestRail Multi-Row`, or `Google Sheets`):** Auto-export the CSV to `.qa/exports/` (`<slug>-testrail.csv` or `<slug>-sheets.csv`) using `skills/qa-design-tests/scripts/export-csv.mjs` (if `qa-design-tests` and Node.js are available) or the prompt-level RFC 4180 CSV fallback in [references/inline-fallbacks.md](references/inline-fallbacks.md).
   - **Absent `docs/qa/test-export.md` or unconfigured placeholder preset:** Do **not** auto-export CSV. Ask the user whether to export now and which preset (`TestRail Single-Row`, `TestRail Multi-Row`, or `Google Sheets`) to generate.
3. **Final Cycle Summary:** Present all created/updated `.qa/` artifact paths, `skipped_stages`, `TC-*` / `EXP-*` / `RISK-*` counts, any `Automated-Only (Dev)` items, and any remaining `[ASSUMPTION - NEEDS SIGN-OFF]` or `Opaque` items needing verification.

**Completion criterion:** `.qa/suites/<slug>.md` is persisted, CSV export follows the `docs/qa/test-export.md` auto-export vs prompt rule, and the final summary surfaces all artifacts and open assumptions.
