---
name: qa-ask
description: Routes QA requests to the matching skill and phase-boundary context strategy across qa-skills.
disable-model-invocation: true
---

# QA Ask

Route any QA task to the right `qa-skills` workflow and choose the right context-window transition at each phase boundary without executing QA work or implicitly invoking user-only skills. Follow `docs/qa-harness-contract.md` (if present) for the `6+8` invocation split and cross-session checkpoint schema.

## Language & Vocabulary Rules

- **Conversational language:** Reply in the user's prompt language (**English or Vietnamese**).
- **Canonical terms:** Keep skill names (`setup-qa-skills`, `qa-*`), `GLOSSARY.md` terms (`Defect`, `Failure Mode`, `Test Oracle`, `Repro`, `Blast Radius`, `Release Gate`), and phase actions (`Continue`, `/clear`, `Subagent`, `/handoff`, `/compact`) in English.

---

## Step 1 — Route by Entry Situation

Match the user's situation to the main flow or an on-ramp below. User-only skills (`setup-qa-skills`, `qa-ask`, `qa-plan-tests`, `qa-design-tests`, `qa-triage-defect`, `qa-unblock`, `qa-release-gate`, `qa-retro`) require explicit `/slash` or named user invocation.

### Main QA Flow (`Spec -> Strategy -> Design -> Execute/Harden -> Gate -> Retro`)

1. **`qa-interrogate-spec`:** Start here when a PRD, user story, Figma flow, or API contract has ambiguities or missing `Test Oracle`s (`Spec-Only` or `Code-Assisted`).
2. **`qa-plan-tests` *(user-only)*:** Allocate risks across `Unit`, `Integration`, `API/Contract`, `E2E/UI`, and selective `EXP-<AREA>-NNN` exploratory charters under `Environment Safety Tier` guardrails.
3. **`qa-design-tests` *(user-only)*:** Author parser-safe 10-field `.qa/suites/<slug>.md` cases with stable `TC-<AREA>-NNN` IDs and export RFC 4180 TestRail or Google Sheets CSVs.
4. **`qa-execute-tests`:** Execute `EXP-*` charters, run live/API/UI checks, harden `False-Confidence Test`s, and write or run real automated tests for `GAP-*` / `TC-*` items.
5. **`qa-release-gate` *(user-only)*:** Synthesize diff forensics, execution/coverage evidence, and open `Defect` posture into a human-confirmed `Go`, `Conditional-Go`, or `No-Go` `Release Gate`.
6. **`qa-retro` *(user-only)*:** Run after a release gate (`No-Go` or `Waiver`s), an escaped `Defect`, or a noisy QA session to upgrade `GLOSSARY.md`, `docs/qa/context.md`, CI checks, and `evals/`.

### On-Ramps (Targeted Starting Points)

- **PR, branch diff, or patch needs pre-merge risk review:** Run **`qa-audit-diff`** (1-hop `Blast Radius`, missed siblings, `Diff Risk Posture`).
- **Messy or undocumented module with no diff:** Run **`qa-audit-codebase`** (4-surface forensics, `> 20` file Scoping Gate, `RULE-*` / `STATE-*` / `SIDE-*`).
- **Existing tests feel green but untrustworthy:** Run **`qa-audit-coverage`** (6 `False-Confidence Test` heuristics + dual-axis traceability), then hand `FC-*`/`GAP-*` off to **`qa-execute-tests`**.
- **Broken behavior or `Flaky Behavior` in logs/HAR/UI:** Run **`qa-investigate-defect`** read-only for 3–5 falsifiable hypotheses and minimal `Repro`; if a tight red command is needed on `safe-to-mutate` or confirmed `shared-caution`, pair with **`qa-execute-tests`**.
- **Incoming `Defect` filing, deduplication, or fix retest:** Invoke **`qa-triage-defect`** *(user-only)* for Mode 1/2/3 tracker operations.
- **Blocked by missing PM answers, `Opaque` code behavior, or human env setup:** Invoke **`qa-unblock`** *(user-only)* to generate role-targeted questions and human checklists.
- **Repository has no `docs/qa/` adapters yet:** Invoke **`setup-qa-skills`** *(user-only)* once per repo (works standalone with zero-config `.qa/` defaults even before setup).

---

## Step 2 — Choose the Phase-Boundary Transition

At completed phase boundaries only, load [references/phase-boundaries.md](references/phase-boundaries.md) and apply the 5-option tree top-to-bottom:

1. **Continue (same session):** Default when the next phase needs verbatim reasoning (for example, `qa-interrogate-spec` -> `qa-plan-tests`, or `qa-audit-coverage` -> `qa-execute-tests` on a focused module) and the session remains inside the smart zone.
2. **Subagent:** Best for read-heavy forensics (`qa-audit-codebase`, `qa-audit-diff`, or large-suite `qa-audit-coverage`), keeping raw file scans out of the main planning or execution smart zone.
3. **`/clear` + `.qa/reports/<slug>-<stage>.md` checkpoint:** Best after heavy exploration or between independent stages (`qa-design-tests` -> `qa-execute-tests` -> `qa-release-gate`), keeping only YAML frontmatter + `<= 25`-line `## Handoff Summary`.
4. **`/handoff`:** When switching harnesses, directories, or colleagues mid-stream.
5. **`/compact`:** Fallback when context is still needed in the same harness/directory and you must stay interactive.

Present only the exact recommended skill (or ordered 2–3 skill path), why it fits, whether explicit `/slash` invocation is required for a `*(user-only)*` target, and the recommended phase-boundary transition.
