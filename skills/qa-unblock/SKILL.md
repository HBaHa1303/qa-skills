---
name: qa-unblock
description: Synthesizes Spec Ambiguity items, Opaque codebase blind spots, and Inconclusive blockers into targeted stakeholder questionnaires and human unblock checklists.
disable-model-invocation: true
---

# QA Unblock

Turn unresolved `Spec Ambiguity` (`AMB-*` / `Unverified-in-Spec`), `Opaque` codebase blind spots (`BLIND-*`), `Inconclusive / Blocked` diagnosis blockers, and `Unverified` `Release Gate` gaps into crisp, send-ready questions grouped by recipient plus step-by-step human environment checklists.

## Guardrails & Language Rules

- **Read-only & No Raw Secrets Rule:** Never modify production code or read `.env` secret files. Never ask recipients to paste raw passwords, API keys, tokens, or session cookies into chat; instruct humans to store credentials via `docs/qa/context.md` pointer names (`ENV_VAR`, `.env.test`, vault path).
- **Conversational & Artifact Language:** Match the user's prompt language (**English or Vietnamese**) for instructions and questions, or honor `Artifact language` (`docs/qa/context.md`) when generating send-ready drafts, while keeping `GLOSSARY.md` terms and IDs (`AMB-*`, `BLIND-*`, `RISK-*`, `WVR-*`) in English.

---

## Step 1 — Collect Open Blockers Across Artifacts

Inspect the provided conversation context or `.qa/reports/<slug>-*.md` checkpoints (summary-first):

1. **`qa-interrogate-spec`:** Open `AMB-*`, `[ASSUMPTION - NEEDS SIGN-OFF]` (`ASM-*`), and `Unverified-in-Spec` items.
2. **`qa-audit-codebase` / `qa-audit-diff`:** `BLIND-*` / `Opaque` edges (dynamic dispatch, out-of-repo DB triggers, SaaS dashboard rules, runtime feature flags).
3. **`qa-investigate-defect`:** Missing evidence items from `Inconclusive / Blocked` reports (missing logs, `read-only` replay approval, missing DB `SELECT`/`EXPLAIN` access).
4. **`qa-release-gate` / `setup-qa-skills`:** `Unverified` criteria, pending `Waiver` owners/deadlines, or missing test environment/auth pointers.

**Completion criterion:** Every open blocker is tagged with its source ID, `Priority`/`Severity` signal, and whether it requires a **decision/fact from another person** or a **human-only environment action**.

---

## Step 2 — Group & Compress by Recipient Role

Load [references/questionnaire-templates.md](references/questionnaire-templates.md) and route each blocker to the exact person who owns the answer—never dump one mixed technical wall onto non-technical readers:

- **Product / PM (`AMB-*`, `ASM-*`, `Waiver` business risk):** Frame in domain behavior and user outcomes with concrete `➡️` default choices so the PM can reply `"Approve defaults except Q2"`.
- **Backend / Frontend Dev (`Unverified-in-Spec`, `Opaque` code/flags, `Suspect Siblings`):** Cite exact `file:line`, symbol names, and 1-line verification questions.
- **Infra / DBA / DevOps (`Opaque` DB triggers, prod logs/traces, `Environment Safety Tier` access):** Give the exact read-only `SELECT`/`EXPLAIN` query or log filter needed (`[REDACTED]` examples).
- **Human QA / Operator Checklist (manual env/credential/sandbox setup):** Emit an ordered step-by-step checklist mapping each manual step (test account creation, `.env.test` key population, sandbox toggle) directly to `docs/qa/context.md` pointers.

**Completion criterion:** Every question is single-point, recipient-routed, backed by a `➡️` default or 30-second verification cue, and grouped into ready-to-send blocks.

---

## Step 3 — Emit Send-Ready Output & Optional Export

Present each recipient block cleanly in chat (copy-paste ready for Slack/Jira/GitHub/email) plus a compact **Blocker Resolution Tracker** (`ID` | `Owner` | `Blocks Skill/Gate` | `Status: Waiting`), and save to `.qa/reports/<slug>-unblock.md` only if requested.

**Completion criterion:** Zero raw secrets requested or printed, every blocker assigned an owner role, and all copy-paste blocks ready to send immediately.
