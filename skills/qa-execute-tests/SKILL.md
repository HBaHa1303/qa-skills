---
name: qa-execute-tests
description: Executes test suites, exploratory charters, and red repro loops, and authors or hardens automated tests against False-Confidence Test gaps under Environment Safety Tier guardrails.
---

# QA Execute Tests

Close the active verification loop: execute automated suites or `EXP-<AREA>-NNN` exploratory charters, build tight red-capable `Repro` loops, and author or harden real automated tests against `GAP-*` and `False-Confidence Test` (`FC-*`) findings without modifying application production code.

## Guardrails, Safety & Language Rules

1. **Test-Only Write Boundary:** Author or modify **only** test files, test fixtures, and `.qa/reports/<slug>-execution.md`. Leave application production code, schemas, migrations, and external trackers untouched; when execution uncovers a `Defect`, record the `Repro` and hand off to `qa-investigate-defect` or `qa-triage-defect`.
2. **`Environment Safety Tier` Default (`read-only`):** Load `docs/qa/context.md` if present. When `docs/qa/context.md` is absent or the target tier is unconfirmed, default `Environment Safety Tier` to **`read-only`**: run only passive read checks or purely in-memory/isolated unit tests that touch zero shared or live state. Permit full seed and mutating checks on `safe-to-mutate` targets, require **explicit human confirmation** before running mutating API/UI probes, seed commands, or concurrency loops on `shared-caution` targets, and block mutating checks on `read-only` targets.
3. **`No Raw Secrets Rule`:** Reference credential pointers (`ENV_VAR`, `.env.test` key, vault path) from `docs/qa/context.md`. Never read raw `.env` secrets or echo literal tokens, passwords, or session cookies (`[REDACTED]`).
4. **Bilingual Policy:** Converse in the user's prompt language (**English or Vietnamese**). Follow `Artifact language` in `docs/qa/context.md` when persisting `.qa/reports/<slug>-execution.md`, keeping schema keys, `GLOSSARY.md` terms, `Failure Mode` names, `Test Oracle` tags (`[UI/API]`, `[DB/State]`, `[Side-Effects]`), and verdict labels (`Pass`, `Fail`, `Blocked`, `Hardened-Verified`) in English.

---

## Step 1 — Intake Target, Mode & Safety Gate

1. **Resolve mode from input** (one or more may apply):
   - **Mode A — Automate / Harden Tests:** Consumes `FC-*` / `GAP-*` from `qa-audit-coverage`, `TC-*` from `.qa/suites/<slug>.md`, or `Automated-Only (Dev)` items from `qa-plan-tests`.
   - **Mode B — Execute Suites & Exploratory Charters:** Runs existing automated test suites or `EXP-<AREA>-NNN` charters (API/CLI/browser/UI) against a target environment.
   - **Mode C — Tight Red `Repro` Loop:** Turns a `qa-investigate-defect` hypothesis or failure report into the fastest deterministic red-capable command (failing test, HTTP script, trace replay, or `X/N` flake loop).
2. **Load `docs/qa/context.md` & `GLOSSARY.md` (summary-first for upstream `.qa/reports/<slug>-*.md`):** Confirm `Environment Safety Tier`, test runner command, seed/cleanup rules, and external side-effect mocks/sandboxes.
3. **Gate mutating runs:** If a live/shared target is `read-only` or unconfirmed `shared-caution`, pause for explicit confirmation before executing state-mutating probes or concurrency stress loops.

**Completion criterion:** Mode, target items, `Environment Safety Tier`, test runner/command, and safety approval status are locked.

---

## Step 2 — Execute or Author Under Strict `Test Oracle` & Mocking Rules

Load [references/execution-and-hardening-protocols.md](references/execution-and-hardening-protocols.md) before authoring tests or running exploratory/repro loops:

1. **For Mode A (Automate / Harden Tests):**
   - **Enforce the `Mocking Boundary Rule`:** Mock only external non-idempotent third-party side effects (payments, email/SMS, webhooks). Exercise real validation guards, state transitions, authz checks, and persistence/DB seams rather than stubbing them.
   - **Encode multi-layer `Test Oracle`s:** Assert `[UI/API]` status/payload/rendered state, `[DB/State]` persisted rows/transitions, and `[Side-Effects]` (including observability logs or absence of unintended mutations).
   - **Verify genuine failure sensitivity (Red-before-Green):** When adding an automated `GAP-*` or `TC-*` test, watch it fail against missing behavior or verify via an isolated temporary/mental fault check that an assertion actually breaks when the invariant fails—never ship a tautological `False-Confidence Test`.
   - **Pin determinism:** Freeze clocks/timezones, seed PRNGs, isolate test data prefixes, and tear down created state cleanly.
2. **For Mode B (Execute Suites & `EXP-<AREA>-NNN` Charters):**
   - Run the exact scoped suite command or walk each charter's `Mission` and `Heuristics / Probes` (including UI/a11y keyboard navigation, browser refresh/back, and boundary inputs permitted by the active tier).
   - Capture deterministic `Repro` steps and redacted logs/HTTP status/DB evidence for every failure.
3. **For Mode C (Tight Red `Repro` Loop):**
   - Construct the shortest deterministic command that turns red on the exact reported symptom (`Always (Deterministic)` or measured `Intermittent (Flaky — X/N runs)`). Clean up temporary debug probes (`[DEBUG-*]`) before finishing.

**Completion criterion:** Every targeted test/charter/repro loop has executed with verified output, zero production code edits, and zero uncleaned state or raw secrets.

---

## Step 3 — Report Execution Evidence & Optional Checkpoint

Load [templates/execution-report.md](templates/execution-report.md) and present the 5-section report in chat:

1. **Execution Summary & `Environment Safety Tier`** (run commands, pass/fail/blocked counts, `Hardened-Verified` count)
2. **Automated Tests Authored / Hardened** (`file:line`, linked `TC-*`/`FC-*`/`GAP-*`, `Test Oracle` layers verified, Red-before-Green confirmation)
3. **Suite & Exploratory Charter Results (`EXP-*`)** (per-charter findings, UI/a11y/scalability/telemetry signals observed)
4. **Failures & Deterministic `Repro` Handoffs** (redacted evidence, candidate `Failure Mode`, cue to `qa-investigate-defect` or `qa-triage-defect`)
5. **Cleanup, Remaining Gaps & Gate Readiness**

Persist `.qa/reports/<slug>-execution.md` (with checkpoint YAML frontmatter `skill: qa-execute-tests`, `stage: execution`, and `<= 25`-line `## Handoff Summary`) **only** when chaining `.qa/reports/<slug>-*` checkpoints or explicitly requested.

**Completion criterion:** All executed commands and results reflect directly observed tool output with zero fabricated metrics, zero production edits, and clean teardown.
