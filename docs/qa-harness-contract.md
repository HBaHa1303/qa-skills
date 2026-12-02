# QA Harness Shared Contract

Single source of truth for cross-skill invariants, checkpoint schemas, safety defaults, and supplemental quality probes across `qa-skills`.

## 1. Cross-Session Checkpoint Contract (`.qa/reports/<slug>-<stage>.md`)

Persist `.qa/reports/<slug>-<stage>.md` only when chaining multi-session workflows or explicitly requested by the user. Never write empty stub files for skipped stages.

### Canonical YAML Frontmatter

```yaml
---
skill: <skill-name>
stage: <spec-interrogation | diff-audit | codebase-dossier | plan | execution | coverage-audit | investigation | release-gate | retro>
status: <complete | partial | blocked>
target: <PR / branch / module / release tag / ticket>
slug: <kebab-case-slug>
date: <YYYY-MM-DD>
artifact_language: <en | vi>
confidence: <high | medium | low>
upstream_refs:
  - <.qa/reports/...>
skipped_stages:
  - <stage-name>
---
```

### Summary-First Intake & `## Handoff Summary`

- Every checkpoint file places a compact `## Handoff Summary` (`<= 25` lines) immediately after frontmatter containing overall posture/verdict, key IDs (`AC-*`, `RISK-*`, `RULE-*`, `GAP-*`, `TC-*`, `EXP-*`), blockers, and next recommended skill.
- Downstream skills read YAML frontmatter + `## Handoff Summary` first, zooming into full bodies only when a specific `Test Oracle`, `file:line`, or precondition requires detail.

## 2. `Environment Safety Tier` Defaults & `No Raw Secrets Rule`

- **`Environment Safety Tier`:**
  - Read-only / diagnosis / triage / active execution skills (`qa-investigate-defect`, `qa-triage-defect`, `qa-execute-tests`) default to **`read-only`** whenever `docs/qa/context.md` is absent or the target tier is unconfirmed.
  - Planning / design skills (`qa-plan-tests`, `qa-design-tests`) default to **`shared-caution`** whenever `docs/qa/context.md` is absent.
  - Mutating probes, seed scripts, and concurrency loops require `safe-to-mutate` or explicit human confirmation on `shared-caution`, and are always blocked on `read-only`.
- **`No Raw Secrets Rule`:**
  - Never read `.env`, private keys, or credential dumps.
  - Record only role names and named pointers (`ENV_VAR`, `.env.test` key, vault path). Mask any accidental literal secret in diffs, HAR traces, or logs as `<REDACTED>` (and `<REDACTED_PII>` for PII placeholders).

## 3. Supplemental Quality Probes (Mapped to the 10-Class Taxonomy)

While `GLOSSARY.md` locks the 10 top-level `Failure Mode` classes, every spec, diff, codebase, test design, and execution pass should probe these high-leverage operational dimensions inside the existing taxonomy:

1. **Performance, Resource & Query Scalability** (maps to `Implicit Business Rule`, `Boundary & Input Validation Defect`, `Concurrency Defect`, `Cross-Module Side Effect`):
   - N+1 database or RPC query loops inside list/batch endpoints.
   - Unbounded queries, exports, or payloads without pagination/streaming caps (OOM or timeout risk).
   - Missing upstream/downstream HTTP timeouts, circuit breakers, or connection-pool bounds.
   - Heavy synchronous work holding DB locks or blocking request threads.
2. **Observability, Logging & Telemetry Oracles** (maps to `Silent Failure` and `Test Oracle` `[Side-Effects]`):
   - Correlation/request IDs propagated across API, worker, and dead-letter queues.
   - Actionable structured error logs and failure metrics on caught exceptions (never silent drop).
   - Zero PII, session tokens, or raw secrets emitted in logs or telemetry spans.
3. **UI, Accessibility (a11y) & Browser State** (maps to `Boundary & Input Validation Defect`, `Contract / Integration Drift`, `Concurrency Defect`):
   - Keyboard navigation, focus management, semantic landmarks/ARIA labels, and error announcement for screen readers.
   - Double-click / rapid-submit disablement, browser back/forward/refresh mid-flow, stale multi-tab state, and expired session recovery.
   - Viewport overflow, RTL/Unicode/Vietnamese diacritics rendering, and UTF-8 BOM handling on exports.
4. **Test Data, Clock & Fixture Determinism** (maps to `Flaky Behavior` and `Environment Safety Tier`):
   - Pinned clocks/timezones (UTC vs local midnight/DST) and seeded PRNGs in automated tests.
   - Tenant-isolated fixture prefixes and deterministic teardown on `shared-caution` targets.
   - Synthetic-only data (never production PII copies in fixtures or snapshots).

## 4. Invocation Split & Router Boundary (`6 Model-Invoked + 8 User-Only`)

- **Model-invoked (`6`):** `qa-interrogate-spec`, `qa-execute-tests`, `qa-audit-diff`, `qa-audit-codebase`, `qa-investigate-defect`, `qa-audit-coverage`. Description budget: `<= 25` words / `<= 195` chars, third-person leading verb, front-loaded leading words.
- **User-only (`8` — `disable-model-invocation: true` + `policy.allow_implicit_invocation: false`):** `setup-qa-skills`, `qa-ask`, `qa-plan-tests`, `qa-design-tests`, `qa-triage-defect`, `qa-unblock`, `qa-release-gate`, `qa-retro`. Description budget: `<= 18` words / `<= 150` chars, concise human summary with no trigger clauses.
- **Router & Handoffs:** `qa-ask` routes explicitly and advises phase-boundary context strategy without executing QA work. Skills emit natural in-flow handoffs tagging user-only skills as `(user-only: /<skill>)`.

## 5. Fact-First Auto-Evaluation & Environment Scope Contract

- **Context Defaults (`docs/qa/context.md` Section 1):** Read `Default Target Environment` (`auto-safest` default: highest-precedence non-`<...>` target in order `safe-to-mutate` -> `shared-caution` -> `read-only` smoke) and `Default Priority Focus` (`P0-first` default). Treat `<...>` cells as unconfigured placeholders.
- **Bounded Reconnaissance & Passive Probe:** Inspect `docs/qa/context.md`, `GLOSSARY.md`, `docs/adr/`, upstream `.qa/reports/<slug>-*` (`## Handoff Summary`), public configs (`package.json`, test runner configs, `docker-compose*`, `.env.example`/`.env.test.example` key names only, auth-state pointer existence), and `git status` / `git log -n 10 --stat` under `No Raw Secrets Rule`. Probe `local` (or an explicit user-named URL) via passive HTTP `HEAD`/`GET` or TCP check; never probe `staging` or `production` unsolicited.
- **Tier-Gated Auto-Scope:**
  - Planning/read-only (`qa-plan-tests`, `qa-audit-codebase`): auto-lock safest target/focus without blocking HITL unless `docs/qa/context.md` conflicts or mutating tests are forced onto `read-only` targets. In `qa-audit-codebase` `> 20`-file Scoping Gate pauses, emit `➡️ Recommended 1–2 modules: ...` ranked by git churn, upstream checkpoints, and entry-point/auth/mutation density.
  - Execution (`qa-execute-tests`): run directly on verified `safe-to-mutate`, isolated unit tests, or passive `read-only` `@smoke` checks; pause with a `➡️` recommendation when `shared-caution` needs mutation/seeding, equally valid targets tie without a `Default Target Environment` winner (or `local` is down while `staging` exists), or `docs/qa/context.md` is absent/`<...>`-only for mutating runs.
- **Zero-Config & Batch Mode:** When `docs/qa/context.md` is absent, apply safe default tiers, run public workspace discovery to emit a concrete `➡️` recommendation, and add a non-blocking `/setup-qa-skills` cue. In unattended Batch mode, execute safe checks and mark unconfirmed mutating checks `Blocked — requires explicit confirmation on shared-caution` (or auto-lock top 1–2 modules in `qa-audit-codebase`).

## 6. Tracer-Bullet Vertical Slicing (`Tracer-Bullet Slice`)

- **Definition:** One primary `P0` end-to-end vertical slice proving `[UI/API] -> [DB/State] -> [Side-Effects]` (or read-after-write verification in black-box runs) before bulk authoring or execution.
- **Plan -> Design -> Execute Flow:**
  - `qa-plan-tests`: anchor `- **Tracer-Bullet Slice:** <REQ-ID> — <end-to-end path>` in `## Handoff Summary` and tag its Section 6B row `[Tracer-Bullet]` first.
  - `qa-design-tests`: **Batch default** orders `Tracer-Bullet Slice` `TC-*` cards first inside the first domain `## Section: <Name>` for full-suite/CSV export; **Slice-First iterative mode** authors only those 1–3 `TC-*` cards, validates via `export-csv.mjs --validate-only`, and records `- **Tracer-Bullet Slice**: <TC-IDs> (<REQ-ID>)` in `## Suite Metadata`.
  - `qa-execute-tests`: **Mode A** confirms seams upfront, runs Red-before-Green on **1 automated `Tracer-Bullet Slice`**, and stops at 1 verified slice before expanding unless single-pass bulk continuation was explicitly instructed; **Mode B** runs 1 `P0` smoke/tracer preflight probe first; **`read-only`** permits local/in-memory tests or 1 passive `P0` probe only; **`shared-caution`** requires explicit confirmation, isolated prefix, and verified teardown in that 1st slice.

## 7. Bilingual Policy, `Mocking Boundary Rule` & Progressive Disclosure Standard

- **Bilingual & `Artifact language`:** Converse in the user's prompt language (**English or Vietnamese**). Honor `Artifact language` in `docs/qa/context.md` when persisting `.qa/reports/` or `.qa/suites/` (defaulting to the prompt language), keeping schema keys, `GLOSSARY.md` terms, `Failure Mode` names, traceability IDs, confidence/severity tags, and verdicts in English.
- **`Mocking Boundary Rule`:** Mock only external non-idempotent third-party side effects (payments, email/SMS, webhooks); exercise real validation guards, state transitions, authz checks, and persistence/DB seams.
- **3-Tier SSOT & Positive Framing:** Keep `SKILL.md` focused on workflow steps, mandatory 1-line standalone safety/language hooks, and pointers (`Read [references/<file>.md](references/<file>.md) before <gate>.`; ``Follow `docs/qa-harness-contract.md` (if present) for ...``; ``Use canonical `GLOSSARY.md` terms (if present).``). State instructions in positive target behavior, pairing unavoidable hard-trap guardrails with the positive target first.
