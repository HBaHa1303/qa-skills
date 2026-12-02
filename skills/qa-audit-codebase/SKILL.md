---
name: qa-audit-codebase
description: Audits existing or legacy modules read-only without a targeted diff, reconstructing Implicit Business Rules, state transitions, side effects, and 10 Failure Mode classes.
---

# QA Audit Codebase

Perform read-only static forensics on existing, legacy, or undocumented modules without a PR diff, reconstructing `Implicit Business Rule`s, entity lifecycles, `Cross-Module Side Effect`s, and risks across all 10 `Failure Mode` classes into an evidence-tagged dossier.

## Boundary, Guardrails & Language Policy

- **When to run / hand off:** Audit static modules without a diff here; route PR/commit diffs to `qa-audit-diff`, spec checks to `qa-interrogate-spec`, layer strategy to `(user-only: /qa-plan-tests)`, `TC-*` design to `(user-only: /qa-design-tests)`, and live `Defect`s to `qa-investigate-defect`.
- **Shared contract:** Follow `docs/qa-harness-contract.md` (if present) for checkpoint schema, `No Raw Secrets Rule`, Fact-First Scoping Gate, and `Artifact language` policy; use canonical `GLOSSARY.md` terms (if present).
- **Strictly Read-Only on Target Code:** Inspect source, schemas, and docs read-only, keeping production code, migrations, config, tests, and runtime databases untouched (write only `.qa/reports/<slug>-codebase-dossier.md` when chaining checkpoints or requested; never edit target files).
- **No Raw Secrets Rule:** Inspect `.env.example` and config key names only, masking any accidental literal secret as `<REDACTED>` (never read `.env`, vaults, or private keys, and never print raw tokens, passwords, or connection strings).
- **Bilingual Policy:** Converse in the user's prompt language (**English or Vietnamese**) and honor `Artifact language` in `docs/qa/context.md` when saving dossiers, keeping `GLOSSARY.md` terms, dossier headings, traceability IDs (`RULE-*`, `STATE-*`, `SIDE-*`, `RISK-*`, `BLIND-*`), confidence tags, and `Severity` cues (`S1-Blocker`–`S4-Minor`) in English.

---

## Step 1 — Context Load & Fact-First Scoping Gate

1. **Silent context load:** Read `GLOSSARY.md`, `docs/adr/`, `docs/qa/context.md`, upstream `.qa/reports/` (`## Handoff Summary`), and referenced API or database schema files if present; fall back silently to code inference when absent. Treat docs and existing test suites as unverified claims until traced in production code.
2. **Fact-First reconnaissance:** Map top-level directories, router/entry manifests, `git log -n 10 --stat` churn, and entry-point/auth/mutation density, counting source files before deep-reading implementation bodies.
3. **Scoping Gate (lock 1–2 target modules before deep code inspection):** Whenever the target area exceeds **`20` source files** or spans **multiple independent domains** without an already locked module:
   - **Interactive runs (default):** Read [references/report-template.md](references/report-template.md) (`§3`) and pause after reconnaissance with 2–4 candidate modules plus `➡️ Recommended 1–2 modules: ...` backed by git churn, upstream checkpoints, and entry-point/auth/mutation density, asking the user to confirm before deep inspection (set `status: blocked` if saving a checkpoint while paused).
   - **Targeted / Batch runs:** Auto-lock the 1–2 named or top fact-ranked modules, record remaining domains under `Deferred Modules` and `Blind Spots & Verification Needs`, and proceed.

---

## Step 2 — 4-Surface Anchored Forensics

Read [references/failure-mode-probes.md](references/failure-mode-probes.md) before tracing paths or tagging risks so all 10 `Failure Mode` classes and stack-agnostic 4-surface cues are applied across every reachable execution path in the locked module(s):

1. **Entry Points:** HTTP/REST/GraphQL/RPC routes, UI event triggers, CLI commands, inbound webhooks, cron/scheduled jobs, and queue consumers.
2. **Data & State Mutations:** ORM writes, raw SQL `INSERT`/`UPDATE`/`DELETE`, DB migrations/triggers/views, entity status/enum fields, caches, and outbound queues/events.
3. **Auth, Tenant & Input Guards:** Global or route middleware, inline role and tenant-ownership checks, request parsers/validators, and type coercions.
4. **`Error-Handling & Catch Surfaces`:** `try/catch` blocks, promise rejection handlers, fallback defaults, retry branches, and transaction boundaries.

---

## Step 3 — 10-Class `Failure Mode` Audit & Evidence Tagging

Evaluate every traced execution path against all 10 `Failure Mode` classes from [references/failure-mode-probes.md](references/failure-mode-probes.md) (`Spec Ambiguity`, `Implicit Business Rule`, `Boundary & Input Validation Defect`, `Broken State Transition`, `Cross-Module Side Effect`, `Contract / Integration Drift`, `Concurrency Defect`, `Auth & Permission Leak`, `Migration & Compatibility Defect`, `Silent Failure`).

Cite exact `file:line` (or `file:line-line`) on every `RULE-*`, `STATE-*`, `SIDE-*`, and `RISK-*` entry with one confidence tag:
- **`Confirmed-in-Code`:** Directly traced in an executed code path, query, or schema constraint in inspected files.
- **`Inferred-from-Pattern`:** Deduced from naming, partial branches, or adjacent handlers without complete end-to-end execution proof.
- **`Opaque`:** Hidden behind dynamic dispatch, reflection, external SaaS webhooks, runtime env flags, or out-of-repo DB triggers requiring runtime or human verification.

Report only directly traced code as `Confirmed-in-Code` and isolate every dynamic, external, or deferred surface in `Blind Spots & Verification Needs` (`BLIND-*`) (never state unverified behavior as fact).

---

## Step 4 — Synthesize Dossier, Blind Spots & Checkpoint

Read [references/report-template.md](references/report-template.md) before formatting output and emit the 6-section dossier in chat first (`1. Module Scope & Confidence`, `2. Entry Points & Data/State Flows`, `3. Implicit Business Rules & State Transitions`, `4. Cross-Module Side Effects & Silent Failure Surfaces`, `5. 10-Class Failure Mode Risk Map`, `6. Blind Spots & Verification Needs`), including neutral handoff cues to `qa-interrogate-spec` and `(user-only: /qa-plan-tests)`.

Persist `.qa/reports/<slug>-codebase-dossier.md` (with standardized YAML frontmatter and `<= 25`-line `## Handoff Summary`) only when chaining `.qa/reports/<slug>-*` checkpoints or explicitly requested.
