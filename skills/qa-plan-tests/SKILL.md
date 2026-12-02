---
name: qa-plan-tests
description: Creates risk-based test strategies across layers with safety guardrails, exploratory charters, and Scripted TC handoffs.
disable-model-invocation: true
---

# QA Plan Tests

Allocate requirements and `Failure Mode`s across test layers with Fact-First `Environment Safety Tier` guardrails, one primary `P0` `Tracer-Bullet Slice`, selective Exploratory Testing Charters, and a structured `Scripted TC` handoff for `qa-design-tests`. Follow `docs/qa-harness-contract.md` (if present) for shared safety defaults, checkpoint schema, and `Tracer-Bullet Slice` rules, and use canonical `GLOSSARY.md` terms (if present).

## Language, Output & Terminology Rules

- **Conversational language:** Respond in the user's prompt language (**English or Vietnamese**).
- **Written plan language:** Follow `Artifact language` from `docs/qa/context.md` if set; otherwise match the user's prompt language. Keep YAML keys, `GLOSSARY.md` terms, `Failure Mode` classes, `Environment Safety Tier` values, `Design Action` codes, and `EXP-<AREA>-NNN` IDs in English.
- **Delivery mode:** Output chat-first by default; save to `.qa/reports/<slug>-plan.md` when chaining `.qa/reports/<slug>-*` checkpoints or when requested.

---

## Step 1 — Fact-First Discovery, Mode & Environment Safety Guardrails

1. **Determine execution mode:**
   - **Grey/White-box:** Source code, diffs, DB schemas, or `qa-audit-diff` / `qa-audit-codebase` dossiers are available.
   - **Black-box:** Only specs, tickets, OpenAPI/endpoint contracts, or live UI descriptions are available.
2. **Run bounded Fact-First workspace discovery (`No Raw Secrets Rule`):**
   - Inspect `docs/qa/context.md`, `GLOSSARY.md`, `docs/adr/`, upstream `.qa/reports/<slug>-*.md` (reading YAML frontmatter, `## Handoff Summary`, and `AC-*`/`RISK-*`/`RULE-*` tables first), and public workspace configs (`package.json`, test runner configs, `docker-compose*`, `.env.example`/`.env.test.example` key names only, auth pointer existence, and `git status` / `git log -n 10 --stat`).
   - Record only role names and credential pointer locations (`ENV_VAR`, `.env.test` key, vault path). Never read `.env` or echo raw passwords, tokens, keys, or session cookies.
3. **Resolve defaults & zero-config fallback:**
   - Read `Environment Safety Tier` (`safe-to-mutate`, `shared-caution`, `read-only`), `Default Target Environment` (`auto-safest` default: highest-precedence non-`<...>` target in order `safe-to-mutate` -> `shared-caution` -> `read-only`), and `Default Priority Focus` (`P0-first` default), treating `<...>` cells as unconfigured placeholders.
   - When `docs/qa/context.md` is absent or omits a tier, silently default **`Environment Safety Tier`** to **`shared-caution`** without blocking, emit a concrete `➡️` recommendation from discovered facts, and add a non-blocking cue for (user-only: /setup-qa-skills).
   - Auto-lock the safest valid target and `P0-first` focus without blocking HITL unless `docs/qa/context.md` conflicts or mutating tests are requested against a `read-only`-only target (in which case pause with a `➡️` recommendation).
4. **Extract requirements & flag oracle-less items:**
   - When Pillar 1/2 outputs are absent, extract requirements and acceptance criteria directly from the supplied artifact, scan against the 10 `Failure Mode`s, and verify each requirement has an observable `Test Oracle`.
   - Flag any requirement lacking a clear `Test Oracle` as `Needs Clarification (Spec Ambiguity)` (recommending `qa-interrogate-spec` if installed, or direct user clarification) while continuing to plan all unambiguous items.

---

## Step 2 — Allocate Risk x `Failure Mode` Across Test Layers

Read [references/layer-allocation-matrix.md](references/layer-allocation-matrix.md) before assigning layers.

1. For each requirement and active `Failure Mode` across the 10 `GLOSSARY.md` classes, assign **1 Primary Layer + optional Secondary Layer(s)** from `Unit`, `Integration`, `API/Contract`, `E2E/UI`, and `Manual Exploratory`.
2. **Focus `E2E/UI` on critical journeys:** Push input permutations, boundary checks, and state-guard verification down to `Unit`, `Integration`, or `API/Contract`; reserve `E2E/UI` for critical user journeys, browser state, and cross-layer wiring.
3. **Enforce Black-box mode split:** When operating in **Black-box mode**, separate **QA-Executable Layers** (`API/Contract` if endpoint/contract exists, `E2E/UI`, `Manual Exploratory`) from **Dev-Handoff Recommendations** (`Unit`, `Integration` assigned as `Automated-Only (Dev)` for engineering rather than QA execution).

---

## Step 3 — Enforce `Environment Safety Tier` & Mocking Boundary Plan

Apply the tier and mocking rules in [references/layer-allocation-matrix.md](references/layer-allocation-matrix.md):

1. **Apply `Environment Safety Tier` guardrails:**
   - `safe-to-mutate`: Full seed/reset scripts, destructive negative tests, and concurrency probes permitted.
   - `shared-caution` *(default)*: Require isolated test accounts/prefixes (`QATEST_`) and explicit cleanup steps (prohibiting destructive/bulk seeds or cross-tenant interference); sandbox or mock non-idempotent external side effects.
   - `read-only`: Permit passive read/smoke observation only; gate all mutating, destructive, or concurrency checks as `Blocked — requires safe-to-mutate/sandbox env` (`Out of Scope / Blocked`).
2. **Enforce the `Mocking Boundary Rule` (`False-Confidence Test` guard):** Mock only external third-party non-idempotent side effects (payments, emails/SMS, webhooks). Preserve real persistence, schema constraints, and authz boundaries across `Integration`, `API/Contract`, and `E2E/UI`.

---

## Step 4 — Generate Selective Charters (`EXP-<AREA>-NNN`) & Pin `Tracer-Bullet Slice`

1. Author 7-field charters (`Charter ID`, `Target & Failure Modes`, `Environment & Role`, `Timebox`, `Mission`, `Heuristics / Probes`, `Oracle Signals & Debrief Prompt`) **selectively** for:
   - `Spec Ambiguity` zones or `Implicit Business Rule` probing
   - Legacy or undocumented UI flows
   - Complex multi-step UX, state-recovery, or `Concurrency Defect` zones
2. **Reserve charters for ambiguity and complexity:** Allocate straightforward, well-specified CRUD flows straight to scripted layers and log their exclusion briefly in Section 4.
3. **Defect handoff cue:** Bind each charter's debrief prompt to capture a deterministic `Repro` and hand off discoveries to `qa-investigate-defect` if available (or standard local `Repro` capture inline).
4. **Pin `Recommended Execution Focus` & 1 Primary `P0` `Tracer-Bullet Slice`:**
   - Select one primary `P0` `Tracer-Bullet Slice` proving `[UI/API] -> [DB/State] -> [Side-Effects]` end-to-end (or read-after-write verification in black-box runs) as the starting vertical slice.
   - Record `Recommended Execution Focus` and `- **Tracer-Bullet Slice:** <REQ-ID> — <end-to-end path>` in `## Handoff Summary`, and place that item as the first row of Section 6B tagged `[Tracer-Bullet]`.

---

## Step 5 — Produce 6-Section Strategy Report & Section 6 Handoff

Load [templates/test-plan-report.md](templates/test-plan-report.md) when formatting the output or saving `.qa/reports/<slug>-plan.md`.

1. **Render all 6 sections in order:**
   - `` `1. Scope & Inputs Summary` ``
   - `` `2. Environment Safety & Data/Mocking Plan` ``
   - `` `3. Risk-Based Test Strategy & Layer Matrix` ``
   - `` `4. Exploratory Testing Charters` ``
   - `` `5. Exit / Readiness Notes & Open Risks` ``
   - `` `6. Handoff Block for qa-design-tests` ``
2. **Label every Section 6 entry with one `Design Action`:**
   - `Scripted TC`: Passed to `qa-design-tests` for formal `TC-<AREA>-NNN` authoring.
   - `Automated-Only (Dev)`: Dev-owned `Unit` / `Integration` checks (excluded from `qa-design-tests` unless explicitly requested).
   - `Exploratory Charter`: Covered by an `EXP-<AREA>-NNN` charter in Section 4.
   - `Out of Scope / Blocked`: Excluded by boundary or gated by `read-only` tier / unresolved `Spec Ambiguity`.
3. **Hand off ONLY `Scripted TC` items:** Populate Section 6B exclusively with `Scripted TC` rows (placing the primary `P0` slice first, tagged `[Tracer-Bullet]`) carrying `Requirement Ref`, prioritized `Failure Mode`s, target layer, `Priority` target, recommended design techniques, environment/role preconditions, and `Artifact language`.
4. **Checkpoint persistence (when saving `.qa/reports/<slug>-plan.md`):** Include canonical checkpoint YAML frontmatter (`skill: qa-plan-tests`, `stage: plan`, `status: <complete | partial | blocked>`, `confidence: <high | medium | low>`) and a compact `## Handoff Summary` (`<= 25` lines) containing `Recommended Execution Focus` and `Tracer-Bullet Slice`.
5. **Handoff:** Offer `(user-only: /qa-design-tests)` to author formal `TC-*` suites from Section 6B, or `qa-execute-tests` (if installed) to execute `EXP-<AREA>-NNN` charters or automate tests.
