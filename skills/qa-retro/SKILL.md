---
name: qa-retro
description: Conducts a QA retrospective after escaped defects, No-Go release gates, or noisy sessions to upgrade GLOSSARY.md, QA context pointers, deterministic checks, and benchmark evals.
disable-model-invocation: true
---

# QA Retro

Close the feedback loop after an escaped `Defect`, a `No-Go` or waived `Release Gate`, or a difficult QA session by upgrading the **repository's QA harness and domain memory** rather than patching one symptom in isolation.

## Guardrails & Language Rules

- **Preview-Before-Write Gate:** Present proposed edits to `GLOSSARY.md`, `docs/adr/`, `docs/qa/context.md`, `.qa/suites/`, or CI/lint configs and **wait for explicit human confirmation** before modifying any file.
- **`No Raw Secrets Rule`:** Record only named credential pointers (`ENV_VAR`, `.env.test` key, vault path) when updating `docs/qa/context.md` or fixtures.
- **Language Policy:** Converse in the user's prompt language (**English or Vietnamese**), keeping `GLOSSARY.md` canonical terms, `Failure Mode` classes, and schema keys in English.

---

## Step 1 — Gather Primary Session & Failure Evidence

Inspect the primary evidence available from the current session or user-supplied artifacts:

1. Upstream `.qa/reports/<slug>-*.md` checkpoints (`spec-interrogation`, `diff-audit`, `codebase-dossier`, `plan`, `execution`, `coverage-audit`, `release-gate`).
2. Recent `.qa/bugs/` records, `qa-investigate-defect` root-cause reports, `Suspect Siblings`, or `qa-release-gate` `Waiver`s.
3. Existing `GLOSSARY.md`, `docs/adr/`, `docs/qa/context.md`, `package.json` scripts, and CI/pre-commit workflows.

**Completion criterion:** All relevant session logs, checkpoints, escaped `Defect` reports, and existing harness configs are inventoried.

---

## Step 2 — Audit 6 Harness & Domain Improvement Surfaces

Load [references/retro-checklist.md](references/retro-checklist.md) and evaluate each surface in order:

1. **Living Domain & `GLOSSARY.md` Sync:** Identify confirmed `Implicit Business Rule`s (`RULE-*`), resolved `Spec Ambiguity` decisions (`AMB-*` / `ASM-*`), and hard-to-reverse domain trade-offs that belong in `GLOSSARY.md` or a new ADR under `docs/adr/` (domain definitions stay free of implementation code).
2. **QA Context & Information Access (`docs/qa/context.md`):** Spot missing environment tiers, broken seed/reset commands, undocumented auth role pointers, or absent log/telemetry access that forced `Unverified` or `Inconclusive / Blocked` outcomes.
3. **Deterministic CI / Lint Guardrails:** Classify every mechanical failure (`Silent Failure` empty catches, missing route authz middleware, unvalidated inputs, missing `No Raw Secrets Rule` checks) and prefer a **deterministic lint/static/CI check** over adding prose reminders.
4. **Test Seams & `False-Confidence Test` Prevention:** Identify architectural coupling or missing dependency seams that blocked real `Test Oracle` verification, routing structural refactors to engineering and `FC-*` test fixes to `qa-execute-tests`.
5. **Suite & Eval Hygiene:** Spot stale `.qa/suites/*.md` cases needing `[Deprecated]` status, redundant `E2E/UI` bloat, and escaped `Defect`s that should become permanent automated tests or `evals/` benchmark scenarios.
6. **Agent Context & Steering Pruning:** Flag stale pointers, duplicated rules, or no-op prose in `AGENTS.md` / `CLAUDE.md` / `docs/qa/` that consume attention without changing behavior.

**Completion criterion:** Every surface is checked and concrete candidates are ranked from highest leverage (preventing `S1-Blocker` / `S2-Critical` escapes) to lowest.

---

## Step 3 — Propose, Confirm & Apply Upgrades

1. Present a prioritized proposal table (`#` | `Surface` | `Root Friction` | `Proposed Change` | `Target File` | `Prevention Class`) with a clear `➡️` recommended batch.
2. Wait for explicit human confirmation on which upgrades to apply.
3. Apply only the confirmed edits (or emit `.qa/reports/<slug>-retro.md` when requested) and run the repo's validation/check commands to confirm zero broken configs.

**Completion criterion:** Prioritized proposals presented, explicit human approval obtained before any write, and verified validation output reported for applied changes.
