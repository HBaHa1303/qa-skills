# Project Scope & Purity Guardrails

`qa-skills` is a portable, tool-agnostic 14-skill QA methodology harness governed by `GLOSSARY.md`, `docs/qa-harness-contract.md`, and `docs/evaluation-bar.md`. Apply these guardrails whenever proposing upgrades, auditing existing open maps/PRs, charting `/wayfinder` maps, or creating/triaging GitHub issues.

## Core Identity (What `qa-skills` Is — and Refuses to Become)

- **It IS:** A lean, framework-agnostic QA reasoning, forensics, test-design, verification, and release-gating skill suite across 14 well-bounded skills.
- **It is NOT:** A project generator/scaffolder (`package.json`, `playwright.config.ts`, `npm install`), a rigid UI-formatting/emoji framework, a beginner tutorial hub duplicating `README.md`, or a patchboard for one downstream repo's quirks.

## The 6 Purity Gates

Every proposed change, open map, or new issue must clear all 6 gates before entering active scope:

1. **Evidence-First Gate:** Anchor proposals in observed QA failure evidence (`evals/` recall/trap gaps, `tests/` regressions, or `Skill Graduation Bar` defects). Filter out speculative "nice-to-have" features and generic buzzwords.
2. **14-Skill Topology & Single-Lane Gate:** Route capabilities cleanly inside the existing 14-skill boundaries, `docs/qa-harness-contract.md`, or existing `references/`/`templates/`. Decline proposals for a 15th skill, overlapping wrapper skills, cycle orchestrators, or duplicating `README.md` onboarding playbooks inside `qa-ask`.
3. **Zero Project-Scaffolding & Tool Lock-In Gate:** Keep `qa-skills` purely about QA workflows and verification. Decline embedding framework-specific project scaffolders (Playwright/Cypress/Pytest boilerplate, `npm`/`npx` install flows, OS shell workarounds, or auth `storageState` setup recipes) into core skills or `docs/qa-harness-contract.md`.
4. **No Presentation-Ceremony Bloat Gate:** Keep chat outputs clear and concise naturally without forcing multi-layer emoji templates (`📍`/`🧭`/`⏳`), cross-skill formatting blocks across all 14 `SKILL.md` files, or brittle regex/tag-parity tests over chat prose.
5. **Generalizability Gate (No Single-Repo Overfitting):** Never bake one downstream test repo's temporary friction (a specific app's OIDC flow, a branch-merge mistake, or third-party installer CLI quirks) into permanent global skill rules.
6. **Smart-Zone & Leverage Gate:** Weigh every addition against permanent `Context load` (`SKILL.md` descriptions, `AGENTS.md`), `Cognitive load` (human burden), and `< 500`-line skill budgets. Prefer deleting bloat, consolidating into `docs/qa-harness-contract.md`, or deterministic `scripts/`/`tests/` checks over adding prose rules.

## How Agents Must Apply These Gates

- **When recommending upgrades or charting `/wayfinder` maps:** Run all 6 gates before presenting ideas. Challenge scope creep directly—including when the user asks for something broad—place non-qualifying ideas in `Out of scope` with a one-line rationale, and recommend only high-leverage changes that sharpen existing QA skills.
- **When auditing existing open maps or pending branches:** Re-check inherited assumptions against all 6 gates. Flag diluting specs for trimming or `wontfix` closure rather than building new work on top of them.
- **When creating or triaging GitHub issues (`docs/agents/issue-tracker.md`, `docs/agents/triage-labels.md`):**
  - Request concrete QA failure evidence (`needs-info`) when an issue asks for broad UX/tooling additions without an observed QA gap.
  - Close or label `wontfix` issues that introduce project scaffolding, presentation-ceremony bloat, single-repo overfitting, 15th skills, or cycle orchestrators, citing the violated gate concisely.
- **Terminology & Safety Boundaries (`docs/evaluation-bar.md`):** Keep meta-repo contributor terms in `docs/` and `evals/`, keep `GLOSSARY.md` strictly for software QA domain terms, and preserve `No Raw Secrets Rule`, `Environment Safety Tier` defaults, and `disable-model-invocation: true` boundaries.
