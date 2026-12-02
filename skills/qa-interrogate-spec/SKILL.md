---
name: qa-interrogate-spec
description: Interrogates PRDs, UI flows, API contracts, or vague requirements across 10 Failure Mode classes into Spec Ambiguity items, Testable Acceptance Criteria, and Test Oracles.
---

# QA Interrogate Spec

Proactively interrogate requirements, tickets, UI flows, and API contracts across all 10 `Failure Mode` classes to convert vague specifications into `Testable Acceptance Criterion` items with multi-layer `Test Oracle`s, surfaced `Spec Ambiguity` items, and prioritized risks.

## Boundary & Language Rules

- **Shared contract:** Follow `docs/qa-harness-contract.md` (if present) for checkpoint schema, `No Raw Secrets Rule`, and `Artifact language` policy; use canonical `GLOSSARY.md` terms (if present).
- **In boundary:** PRDs, user stories, feature tickets, Figma/UI flows, API contracts, or vague requirements needing interrogation before test planning or coding.
- **Out of boundary (hand off neutrally):** Pure code/PR review with no spec (`qa-audit-diff` or `qa-audit-codebase`), test-layer strategy (`(user-only: /qa-plan-tests)`), or `TC-*` authoring (`(user-only: /qa-design-tests)`).
- **Conversational language:** Match the user's prompt language (**English or Vietnamese**) for all questions and explanations.
- **Canonical schema & vocabulary:** Keep English headings, `GLOSSARY.md` terms, traceability IDs (`AC-*`, `AMB-*`, `ASM-*`, `RISK-*`), `Failure Mode` names, and tags (`Spec-Only`, `Code-Assisted`, `Unverified-in-Spec`, `[UI/API]`, `[DB/State]`, `[Side-Effects]`, `[ASSUMPTION - NEEDS SIGN-OFF]`). Persisted reports follow `Artifact language` in `docs/qa/context.md` when set, otherwise defaulting to the prompt language.
- **Read-only & No Raw Secrets Rule:** Keep application code, databases, and runtime state untouched—write only `.qa/reports/<slug>-spec-interrogation.md` when chaining `.qa/reports/<slug>-*` checkpoints or explicitly requested, and mask any literal secret as `<REDACTED>` (never modify app code, read `.env` files, or print literal credentials, tokens, or secrets).

---

## Step 1 — Context Load & Mode Detection

1. **Silent context load (zero-config fallback):** Read `GLOSSARY.md`, `docs/qa/context.md`, and referenced `docs/adr/` if present. When `docs/qa/` is absent, fall back silently to zero-config `.qa/` conventions without blocking.
2. **Select interrogation mode automatically:**
   - **`Spec-Only / UI-Only` Mode:** Selected when no repository exists or the input is pure spec/UI documentation without matching codebase targets. Ground all claims strictly in provided spec artifacts (never fabricate hidden implementation facts) and mark code-dependent unknowns (`Implicit Business Rule`, `Cross-Module Side Effect`, `Migration & Compatibility Defect`) as `Unverified-in-Spec` (for example, `Unverified-in-Spec (needs dev/code check)`) paired with concrete PM/Dev verification questions.
   - **`Code-Assisted` Mode:** Selected when a repository is accessible and the spec names routes, endpoints, schemas, migrations, or domain entities. Run targeted read-only lookups **only** on those named routes, schemas, validation guards, and entities to surface Spec-vs-Code drift and active `Implicit Business Rule`s.
3. **Escalation boundary in `Code-Assisted` mode:** Inspect only targets named in the spec. If those targets sit inside undocumented or tangled legacy code requiring deep reverse-engineering, flag `Deep Codebase Forensics Recommended` and recommend `qa-audit-codebase` if installed (or run a minimal read-only check on the named entry points and persistence sites when `qa-audit-codebase` is absent).

---

## Step 2 — Conditional Round 0 Framing Pass

Check whether the input is a one-liner or severely underspecified (missing primary actor, trigger, core success outcome, or primary failure boundary):

- If **sufficiently framed**, skip Round 0 and proceed directly to Step 3.
- If **severely underspecified**, run a **Round 0 Framing Pass** of **3 to 5 foundational questions** (actor/permissions, trigger/entry point, success outcome, failure/rollback boundary, target non-goals) before running the full 10-class sweep. Consult Section 1 of [references/failure-mode-probes.md](references/failure-mode-probes.md) for framing templates.
- In **Batch / Pipeline Mode**, record the 3 to 5 framing questions with proposed defaults marked `[ASSUMPTION - NEEDS SIGN-OFF]` (use `status: blocked` only when no domain target can be inferred at all).

---

## Step 3 — 10-Class `Failure Mode` Interrogation (Adaptive Two-Mode)

Read [references/failure-mode-probes.md](references/failure-mode-probes.md) before sweeping the requirement across all 10 `Failure Mode` classes, using its dependency-frontier grilling rules, deep spec probes, and `Code-Assisted` lookup cues.

### Execution Modes

- **Interactive Frontier Grilling (Default):** Present only unblocked questions at the current dependency frontier with numbered IDs (`Q1..Qn`) and a concrete recommended default prefixed with `➡️`. Wait for user answers to expand the next frontier round until ambiguities are resolved or the user explicitly freezes remaining items as `[ASSUMPTION]`.
- **Batch / Pipeline Mode (Explicit unattended or async audit):** Execute a single-pass 10-class sweep without blocking for interactive turns. Assign every `Spec Ambiguity` a concrete **Proposed Default** tagged `[ASSUMPTION - NEEDS SIGN-OFF]` so downstream planning proceeds uninterrupted.

---

## Step 4 — Traceability IDs & Multi-Layer `Test Oracle`s

Convert resolved behaviors and accepted/proposed defaults into structured traceability records:

1. **Preserve upstream IDs** when present (`FR-12`, `US-4.2`) alongside stable interrogation IDs:
   - `AC-01..N` (`Testable Acceptance Criterion`)
   - `AMB-01..N` (`Spec Ambiguity`)
   - `ASM-01..N` (`[ASSUMPTION]` / `[ASSUMPTION - NEEDS SIGN-OFF]`)
   - `RISK-01..N` (`Failure Mode` risk)
2. **Require multi-layer `Test Oracle`s on every `AC-*`:**
   - **`[UI/API]`:** Status code, response payload, failure message, or rendered UI state.
   - **`[DB/State]`:** Persisted record state, status transition, lock/version counter, or queue/cache state.
   - **`[Side-Effects]`:** Expected audit logs, notifications, ledger entries, webhooks, or explicit absence of unintended cross-module mutations.

---

## Step 5 — Emit 5-Section Report & Optional Checkpoint

Read [references/report-template.md](references/report-template.md) before formatting the final output:

1. **Chat-first delivery:** Present the complete 5-section spec interrogation report in chat (`1. Context & Mode`, `2. Spec Ambiguity & Open Questions`, `3. Testable Acceptance Criteria & Multi-Layer Test Oracles`, `4. 10-Class Failure Mode Checklist`, `5. Handoff Notes`).
2. **Checkpoint persistence (`.qa/reports/<slug>-spec-interrogation.md`):** When chaining `.qa/reports/<slug>-*` checkpoints across sessions or explicitly requested by the user, write the file using a kebab-case `<slug>` (`^[a-z0-9-]+$`) with:
   - Standardized checkpoint YAML frontmatter (`skill`, `stage: spec-interrogation`, `status`, `target`, `slug`, `date`, `artifact_language`, `confidence`, `upstream_refs`, `skipped_stages`).
   - Compact `## Handoff Summary` (`<= 25` lines) immediately after frontmatter.
   - All 5 canonical report sections, with zero raw secrets.
3. **Neutral handoff guidance:** Point to `qa-audit-codebase` (when `Deep Codebase Forensics Recommended`), `qa-audit-diff` (when a PR/diff is present), `(user-only: /qa-plan-tests)` (when ready for test-layer planning), or `(user-only: /qa-unblock)` (when `AMB-*` / `Unverified-in-Spec` items need async PM/Dev clarification); otherwise advise mapping `AC-*`, `RISK-*`, and `ASM-*` directly to test layers and `TC-*` suites.
