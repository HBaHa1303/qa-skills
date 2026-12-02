---
name: qa-execute-tests
description: Executes test suites, EXP-* charters, and tight red Repro loops, and hardens tests against False-Confidence Test gaps under Environment Safety Tier guardrails.
---

# QA Execute Tests

Close the active verification loop: execute automated suites or `EXP-<AREA>-NNN` exploratory charters, build tight red-capable `Repro` loops, and author or harden automated tests against `GAP-*` and `False-Confidence Test` (`FC-*`) findings on test artifacts only.

## Guardrails, Contract & Language Rules

1. **Shared Contract:** Follow `docs/qa-harness-contract.md` (if present) for `Environment Safety Tier` defaults, `No Raw Secrets Rule`, `Mocking Boundary Rule`, `Tracer-Bullet Slice`, and `Artifact language` policy; use canonical `GLOSSARY.md` terms (if present).
2. **Test-Only Write Boundary:** Author or modify **only** test files, test fixtures, and `.qa/reports/<slug>-execution.md`, leaving application production code, schemas, migrations, and external trackers untouched; hand off discovered `Defect`s to `qa-investigate-defect` or `(user-only: /qa-triage-defect)`.
3. **`Environment Safety Tier` Default (`read-only`):** Run only passive read checks or isolated in-memory unit tests whenever `docs/qa/context.md` is absent or the target tier is unconfirmed; permit seeding/mutations on `safe-to-mutate`, require explicit human confirmation before mutating probes on `shared-caution`, and block mutations on `read-only` targets.
4. **`No Raw Secrets Rule`:** Reference credential pointers (`ENV_VAR`, `.env.test` key, vault path) from `docs/qa/context.md` or `.env.example`, masking any accidental literal secret as `<REDACTED>` (never read `.env` or echo raw tokens, passwords, or cookies).
5. **Bilingual Policy:** Converse in the user's prompt language (**English or Vietnamese**) and honor `Artifact language` in `docs/qa/context.md` when persisting `.qa/reports/<slug>-execution.md`, keeping schema keys, `GLOSSARY.md` terms, `Failure Mode` names, `Test Oracle` tags (`[UI/API]`, `[DB/State]`, `[Side-Effects]`), and verdicts (`Pass`, `Fail`, `Blocked`, `Hardened-Verified`) in English.

---

## Step 1 — Fact-First Discovery, Tier-Gated Auto-Scope & Mode Intake

1. **Resolve mode:** **Mode A** (Automate / Harden `FC-*`, `GAP-*`, `TC-*`, or `Automated-Only (Dev)` items), **Mode B** (Execute suites or `EXP-<AREA>-NNN` charters), or **Mode C** (Tight red `Repro` loop).
2. **Fact-First workspace reconnaissance:** Inspect `docs/qa/context.md` (`Default Target Environment` defaulting to `auto-safest`, `Default Priority Focus` defaulting to `P0-first`, ignoring `<...>` placeholder rows), `GLOSSARY.md`, upstream `.qa/reports/<slug>-*` (`## Handoff Summary`, `Recommended Execution Focus`, `Tracer-Bullet Slice`), public configs (`package.json`, test runner configs, `docker-compose*`, `.env.example`/`.env.test.example` key names, auth-state pointer existence), and `git status`. Probe `local` (or an explicit user-named URL) via passive HTTP `HEAD`/`GET` or TCP check before deciding; leave `staging` and `production` unprobed unless explicitly requested.
3. **Tier-Gated Auto-Scope & `➡️` Recommendation:**
   - **Execute directly** when facts confirm a valid, reachable `safe-to-mutate` target, isolated/in-memory unit tests, or passive `read-only` `@smoke` checks.
   - **Pause with a concrete `➡️` recommendation** only when: (a) target is `shared-caution` needing mutation or seeding, (b) multiple valid targets tie without a `Default Target Environment` winner (or `local` is down while `staging` is configured), or (c) `docs/qa/context.md` is absent/`<...>`-only and mutating checks are requested (applying zero-config `read-only` fallback plus a non-blocking (user-only: /setup-qa-skills) cue).
   - **Batch / unattended runs:** Execute safe `read-only` or isolated checks and mark unconfirmed mutating checks `Blocked — requires explicit confirmation on shared-caution` (emitting `status: blocked` in the checkpoint if nothing safe can run).

---

## Step 2 — Execute or Author via `Tracer-Bullet Slice` & `Test Oracle` Rules

Read [references/execution-and-hardening-protocols.md](references/execution-and-hardening-protocols.md) before authoring tests, probing environments, or running exploratory/repro loops:

1. **Mode A (Automate / Harden via 1 `Tracer-Bullet Slice`):**
   - Confirm integration seams upfront if not already locked by plan or context. Enforce the `Mocking Boundary Rule` (mock only external non-idempotent third-party side effects; exercise real guards, transitions, authz, and persistence seams) and encode multi-layer `Test Oracle`s (`[UI/API]`, `[DB/State]`, `[Side-Effects]`; use read-after-write checks in black-box runs and mark hidden internal DB state `[Unobserved - black-box]`).
   - Author and run **Red-before-Green** on **1 primary `P0` `Tracer-Bullet Slice`** end-to-end (with isolated fixture, teardown, and deterministic clock/PRNG), then **stop at 1 verified slice** and recommend expanding remaining slices unless single-pass bulk continuation was explicitly instructed. On `shared-caution`, confirm, isolate prefix (e.g., `QATEST_`), and verify teardown in that 1st slice before expanding; on `read-only`, limit Mode A to isolated/in-memory tests and mark live mutations `Blocked — requires safe-to-mutate/sandbox env`.
2. **Mode B (Execute Suites & `EXP-<AREA>-NNN` Charters):** Run 1 lightweight `P0` smoke/tracer preflight probe first (unless running a single pre-scoped suite command) to verify connectivity, auth pointer, and teardown before running the rest of the suite or charters (`read-only` allows passive `GET`/smoke reads only; mark blocked mutations `Blocked — requires safe-to-mutate/sandbox env`).
3. **Mode C (Tight Red `Repro` Loop):** Run the fastest deterministic command that reproduces the symptom (`Always (Deterministic)` or `Intermittent (Flaky — X/N runs)`) and remove temporary debug probes (`[DEBUG-*]`) before finishing.

---

## Step 3 — Report Observed Evidence & Optional Checkpoint

Read [templates/execution-report.md](templates/execution-report.md) before formatting output and present the 5-section report in chat strictly from observed tool output (`Execution Summary & Environment Safety Tier` incl. `Tracer-Bullet Slice` status, `Automated Tests Authored / Hardened` with `Hardened-Verified` count, `Suite & Exploratory Charter Results`, `Failures & Deterministic Repro Handoffs`, `Cleanup, Remaining Gaps & Gate Readiness`), noting `(user-only: /qa-release-gate)` when ready for release evaluation.

Persist `.qa/reports/<slug>-execution.md` (with checkpoint YAML frontmatter `skill: qa-execute-tests`, `stage: execution`, and `<= 25`-line `## Handoff Summary`) only when chaining `.qa/reports/<slug>-*` checkpoints or explicitly requested.
