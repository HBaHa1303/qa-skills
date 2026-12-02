# Project Scope & Purity Guardrails

`qa-skills` is a portable, tool-agnostic 14-skill QA methodology harness governed by `GLOSSARY.md`, `docs/qa-harness-contract.md`, and `docs/evaluation-bar.md`. Apply these guardrails whenever editing files, proposing upgrades, reviewing/evaluating skills, auditing open maps/PRs, charting `/wayfinder` maps, or creating/triaging GitHub issues.

## Core Identity & Positive Non-Goals

- **Core identity:** A lean, framework-agnostic QA reasoning, forensics, test-design, verification, and release-gating suite across 14 bounded skills.
- **Target boundaries (what stays outside `qa-skills`):** Keep project generators/scaffolders (`package.json`, `playwright.config.*`, `cypress.config.*`, `pytest.ini`, `npm install`, `storageState` setup recipes), rigid emoji/formatting wrappers, beginner tutorials duplicating `README.md`, and single-repo patches outside this repository.

## Task-Scope Edit Lock & `Out of scope` Output Contract

- **Execution lock:** Edit only files, symbols, and tests strictly required by the active request or ticket. Keep adjacent modules, prose wording, styles, and unrelated tests untouched.
- **Proposal lock:** Evaluate and recommend changes strictly inside the asked goal and the 6 Purity Gates below; filter out speculative feature creep, unrequested refactors, or broad repo redesigns.
- **`Out of scope / Deferred` cap:** When an unrequested adjacent issue is observed during work, leave unrelated files untouched and emit at most **1–2 lines** under `Out of scope / Deferred`—and only when backed by concrete observed evidence and clearing all 6 Purity Gates.

## The 6 Purity Gates

Every proposed change, open map, or new issue must clear all 6 gates before entering active scope:

1. **Evidence-First Gate:** Anchor proposals in observed QA failure evidence (`evals/` recall/trap gaps, `tests/` regressions, or `Skill Graduation Bar` defects). Filter out speculative "nice-to-have" features and generic buzzwords.
2. **14-Skill Topology & Single-Lane Gate:** Route capabilities cleanly inside the existing 14-skill boundaries (`6` model-invoked + `8` user-only), `docs/qa-harness-contract.md`, or existing `references/`/`templates/`. Decline proposals for a 15th skill, overlapping wrapper skills, cycle orchestrators, or duplicating `README.md` onboarding playbooks inside `qa-ask`.
3. **Zero Project-Scaffolding & Tool Lock-In Gate:** Keep `qa-skills` strictly about QA workflows and verification. Decline embedding framework-specific project scaffolders (Playwright/Cypress/Pytest config boilerplate, `npm`/`pnpm`/`yarn`/`pip` install commands, OS shell workarounds, or auth `storageState` recipes) into core skills or `docs/qa-harness-contract.md`.
4. **No Presentation-Ceremony Bloat Gate:** Keep chat outputs clear and concise naturally without forcing multi-layer emoji templates (`📍`/`🧭`/`⏳`), cross-skill formatting blocks across all 14 `SKILL.md` files, or brittle regex/tag-parity tests over chat prose.
5. **Generalizability Gate (No Single-Repo Overfitting):** Bake only portable cross-repo QA patterns into global skill rules; keep downstream app quirks (specific OIDC flows, branch-merge mistakes, third-party installer quirks) out of core skills.
6. **Smart-Zone & Leverage Gate:** Weigh every addition against permanent `Context load` (`AGENTS.md` `<= 45` lines; model-invoked descriptions `<= 25` words / `<= 195` chars; user-only descriptions `<= 18` words / `<= 150` chars), `Cognitive load`, and `< 500`-line skill budgets. Prefer deleting bloat, consolidating into `docs/qa-harness-contract.md`, or deterministic `scripts/validate-skills.mjs` / `tests/` checks over adding prose rules.

## Deterministic Enforcement & Review Workflow

- **Mechanical boundaries enforced by CI:** `scripts/validate-skills.mjs --strict` and `tests/qa-harness-contract.test.mjs` enforce the 14-skill topology lock, framework scaffolding token bans, `AGENTS.md` context-load cap (`<= 45` lines), and `SKILL.md` description budgets. Keep mechanical checks in code rather than restating them in prose.
- **When recommending upgrades, reviewing skills, or charting `/wayfinder` maps:** Run all 6 gates before presenting ideas. Challenge scope creep directly—including when asked for broad changes—place non-qualifying ideas in `Out of scope` with a one-line rationale, and recommend only high-leverage changes that sharpen existing QA skills.
- **When auditing existing open maps or pending branches:** Re-check inherited assumptions against all 6 gates. Flag diluting specs for trimming or `wontfix` closure rather than building new work on top of them.
- **When creating or triaging GitHub issues (`docs/agents/issue-tracker.md`, `docs/agents/triage-labels.md`):**
  - Request concrete QA failure evidence (`needs-info`) when an issue asks for broad UX/tooling additions without an observed QA gap.
  - Close or label `wontfix` issues that introduce project scaffolding, presentation-ceremony bloat, single-repo overfitting, 15th skills, or cycle orchestrators, citing the violated gate concisely.
- **Terminology & Safety Boundaries (`docs/evaluation-bar.md`):** Keep meta-repo contributor terms in `docs/` and `evals/`, keep `GLOSSARY.md` strictly for software QA domain terms, and preserve `No Raw Secrets Rule`, `Environment Safety Tier` defaults, and `disable-model-invocation: true` boundaries.
