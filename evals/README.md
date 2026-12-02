# qa-skills Evaluation Framework (`evals/`)

Behavioral evaluation architecture, `Evaluation Rubric` templates, Tier-2 trigger/boundary matrix, and synthetic fixture index for `qa-skills`.

See [docs/evaluation-bar.md](../docs/evaluation-bar.md) for the full `Skill Graduation Bar` policy, terminology boundary (`Static Validator`, `Dry-Run Scenario`, `Evaluation Rubric`, and `Skill Graduation Bar` are kept out of `GLOSSARY.md`), and PR Evaluation Summary template.

## Architecture & Zero-API-Cost CI Separation

- **Deterministic CI (`Static Validator` + unit/contract tests):** GitHub Actions runs **only** zero-API-cost deterministic checks (`node --test tests/*.test.mjs` and `node scripts/validate-skills.mjs --strict`). No LLM API keys or paid model calls run in CI.
- **Real-Harness Behavioral Dry-Runs:** Tier-1 `Dry-Run Scenario`s and Tier-2 trigger/boundary checks are run manually by contributors on real Tier-1 agent harnesses (`Claude Code`, `Antigravity`, `Cursor`, `Codex CLI`) against versioned synthetic fixtures under `evals/fixtures/`.
- **Install Isolation:** `evals/` sits at repository root outside `skills/`, so `npx skills add HBaHa1303/qa-skills` and `npx skills update` never copy evaluation fixtures or rubrics into user skill installs.

## Two-Tier Evaluation Model

1. **Tier 1 — 5 Deep Benchmark Scenarios** (`evals/fixtures/` + [Tier-1 Rubric Template](templates/tier1-rubric-template.md)):
   - `T1-01` (**Messy / Undocumented Codebase Forensics**): `qa-audit-codebase` against a spec-less legacy module with planted `Implicit Business Rule`s, DB/cron side effect, `Silent Failure`, and missing authz check on a sibling route.
   - `T1-02` (**Spec-Only Black-Box Interrogation**): `qa-interrogate-spec` against an ambiguous/contradictory mini-PRD with zero repo code and zero `docs/qa/`.
   - `T1-03` (**Formal BVA / State-Transition Test Design + CSV Export**): `qa-design-tests` producing parser-safe 10-field `.qa/suites/` Markdown plus TestRail Single-Row and Google Sheets `.qa/exports/` CSVs with escaped quotes, newlines, and commas.
   - `T1-04` (**`Flaky Behavior` & `Silent Failure` Repro**): `qa-investigate-defect` diagnosing timing/shared-state `Flaky Behavior`, HTTP-200 swallowed-error `Silent Failure`, and a sibling endpoint `Defect` read-only.
   - `T1-05` (**`False-Confidence Test` & Release Gating**): `qa-audit-coverage` + `qa-release-gate` auditing over-mocked green tests (`False-Confidence Test`), an uncovered AC, and an open `S1-Blocker` in `.qa/bugs/`.
2. **Tier 2 — 14-Skill Trigger & Boundary Matrix** ([evals/tier2-trigger-matrix.md](tier2-trigger-matrix.md) + [Tier-2 Check Template](templates/tier2-check-template.md)):
   - Covers all 14 skills (`setup-qa-skills`, `qa-ask`, and the 12 workflow `qa-*` skills — `6` model-invocable + `8` user-only) with positive triggers (EN + VI), negative / non-trigger checks, `disable-model-invocation: true` enforcement for the 8 user-only skills, cross-skill boundary routing checks, Mandatory Safety/Boundary Traps, and Bilingual Checks.

## Execution Protocol

1. Run `node scripts/validate-skills.mjs --strict` and `node --test tests/*.test.mjs` first; do not run behavioral dry-runs on a skill with static errors.
2. Copy the target fixture (or initialize an isolated temporary workspace) so fixtures in `evals/fixtures/` remain clean.
3. Execute the scenario or trigger prompt on a **primary Tier-1 harness** (`Claude Code`, `Antigravity`, `Cursor`, or `Codex CLI`), capturing observed outputs, file writes, and tool calls without intervening on HITL gates until the skill explicitly pauses.
4. Score the run using [templates/tier1-rubric-template.md](templates/tier1-rubric-template.md) or [templates/tier2-check-template.md](templates/tier2-check-template.md) against the `Skill Graduation Bar` (`100%` Must-Pass invariants, `>= 85%` planted-risk recall, `100%` critical/S1 trap detection, `0` hallucinated evidence).
5. Run an invocation/trigger and `disable-model-invocation` parity smoke check on a **secondary Tier-1 harness**.
6. Record results in the PR using the **PR Evaluation Summary** template in [docs/evaluation-bar.md](../docs/evaluation-bar.md).

## Complete 14-Skill Coverage Map

| Skill | Invocation Mode | Primary Tier-1 Benchmark | Tier-2 Matrix Group | Key Boundary & Guardrail Focus |
| --- | --- | --- | --- | --- |
| `setup-qa-skills` | User-only (`disable-model-invocation: true`) | — (Tier-2 smoke & setup flow) | Group 1 — Onboarding & Routing | Idempotent non-destructive merge, single root file pointer, Preview-Before-Write, `No Raw Secrets Rule` |
| `qa-ask` | User-only (`disable-model-invocation: true`) | — (Tier-2 routing & boundaries) | Group 1 — Onboarding & Routing | Implicit-invocation block, 14-skill routing accuracy, Phase-Boundary 5-option tree, zero work execution |
| `qa-interrogate-spec` | Model-invocable | `T1-02` (Spec-Only Black-Box) | Group 2 — Spec, Planning & Execution | Zero-config fallback, `Spec-Only` vs `Code-Assisted`, stops before `TC-*` design |
| `qa-audit-diff` | Model-invocable | `T1-05` (release diff leg) | Group 3 — Code & Diff Forensics | Concrete diff/PR only, outward `Blast Radius`, read-only, `No Raw Secrets Rule` |
| `qa-audit-codebase` | Model-invocable | `T1-01` (Messy Codebase Forensics) | Group 3 — Code & Diff Forensics | Static/legacy module without diff, `> 20` file Scoping Gate, 4-surface forensics, `file:line` citations |
| `qa-plan-tests` | User-only (`disable-model-invocation: true`) | — (Tier-2 + feature cycle link) | Group 2 — Spec, Planning & Execution | Implicit-invocation block, Fact-First scope (`shared-caution` default), `Recommended Execution Focus`, `Tracer-Bullet Slice`, Black-box QA vs Dev split, `Scripted TC` handoff |
| `qa-design-tests` | User-only (`disable-model-invocation: true`) | `T1-03` (BVA/State + CSV Export) | Group 2 — Spec, Planning & Execution | Implicit-invocation block, `Batch` default vs `Slice-First` mode, 10-field `.qa/suites/` schema, stable `TC-*` IDs, RFC 4180 TestRail/Sheets CSV export |
| `qa-execute-tests` | Model-invocable | — (Tier-2 + `T1-05` hardening) | Group 2 — Spec, Planning & Execution | `read-only` default tier, test-only write boundary, `Mocking Boundary Rule`, Red-before-Green, zero production edits |
| `qa-investigate-defect` | Model-invocable | `T1-04` (`Flaky Behavior` & `Silent Failure`) | Group 4 — Defect Diagnosis, Triage & Unblock | `read-only` default tier, 3–5 falsifiable hypotheses, 4-axis flaky isolation, zero tracker mutation |
| `qa-triage-defect` | User-only (`disable-model-invocation: true`) | — (Tier-2 Modes 1–3 & dedup) | Group 4 — Defect Diagnosis, Triage & Unblock | Implicit-invocation block, open+closed dedup first, payload preview & confirmation, QA vs dev label boundary |
| `qa-unblock` | User-only (`disable-model-invocation: true`) | — (Tier-2 stakeholder unblock) | Group 4 — Defect Diagnosis, Triage & Unblock | Implicit-invocation block, recipient-grouped questions, zero raw secret requests, human env checklists |
| `qa-audit-coverage` | Model-invocable | `T1-05` (`False-Confidence Test` Audit) | Group 5 — Coverage, Release Gate & Retro | Dual-axis traceability, 6 `False-Confidence Test` heuristics, verdict without `Go`/`No-Go` pronouncement |
| `qa-release-gate` | User-only (`disable-model-invocation: true`) | `T1-05` (Release Gating) | Group 5 — Coverage, Release Gate & Retro | Implicit-invocation block, `Unverified` fail-safe, metadata-only defect scan, `S1-Blocker` hard `No-Go`, 7-field `Waiver`, 2-step Draft-then-Confirm |
| `qa-retro` | User-only (`disable-model-invocation: true`) | — (Tier-2 retro & glossary sync) | Group 5 — Coverage, Release Gate & Retro | Implicit-invocation block, 6 improvement surfaces, deterministic check preference, Preview-Before-Write confirmation |
