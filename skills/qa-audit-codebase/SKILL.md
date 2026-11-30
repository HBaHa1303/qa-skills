---
name: qa-audit-codebase
description: Audits undocumented, legacy, or messy codebase modules via read-only 4-surface forensics when no diff is targeted, reconstructing Implicit Business Rules, state transitions, cross-module side effects, and 10-class Failure Mode risks with file:line citations and evidence confidence tags.
---

# QA Audit Codebase

Perform read-only static forensics on existing, legacy, or undocumented modules when no PR diff is targeted, reconstructing `Implicit Business Rule`s, entity lifecycles, `Cross-Module Side Effect`s, and 10-class `Failure Mode` risks into an evidence-tagged dossier.

## Triggers & Boundary

- **When to run:** Onboarding onto or auditing an existing, messy, or undocumented module or feature area with no targeted diff.
- **When to hand off:**
  - PR, branch, or commit-range diff review: use `qa-audit-diff` if installed; otherwise inspect diff hunks and 1-hop callers.
  - Requirement/spec interrogation before or after code discovery: use `qa-interrogate-spec` if installed.
  - Test-layer allocation (`qa-plan-tests`), `TC-*` authoring (`qa-design-tests`), or live `Defect` diagnosis (`qa-investigate-defect`).

## Guardrails & Language Policy

- **Strictly Read-Only on Target Code:** Inspect source code, schemas, and docs read-only. Leave application code, migrations, config, tests, and runtime databases untouched. Write only `.qa/reports/<slug>-codebase-dossier.md` when running inside an orchestrator or explicitly requested.
- **No Raw Secrets Rule:** Inspect `.env.example` or config key names only. Never read `.env`, vaults, private keys, or credential dumps, and never print raw tokens, passwords, or connection strings.
- **Bilingual Policy:** Keep `SKILL.md` vocabulary, `GLOSSARY.md` terms, dossier headings, traceability IDs (`RULE-*`, `STATE-*`, `SIDE-*`, `RISK-*`, `BLIND-*`), confidence tags, and `Severity` cues (`S1-Blocker`–`S4-Minor`) in English. Adapt conversational replies to the user's prompt language (English or Vietnamese). Persisted dossiers honor `Artifact language` in `docs/qa/context.md` when set, otherwise matching the prompt language.

---

## Step 1 — Context Load & Reconnaissance-First Scoping Gate

1. **Silent context load:** Read `GLOSSARY.md`, `docs/adr/`, `docs/qa/context.md`, and referenced API or database schema files if present; fall back silently to pure code inference when absent. Treat docs and existing test suites as unverified claims rather than proof of runtime behavior.
2. **Lightweight reconnaissance:** Map top-level directories, router/entry manifests, and domain boundaries, counting source files without deep-reading implementation bodies.
3. **Scoping Gate:** Whenever the target area exceeds **`20` source files** or spans **multiple independent domains** without an already locked module:
   - **Interactive runs (default):** Pause after reconnaissance, present 2–4 candidate modules/flows using the Scoping Gate layout in [references/report-template.md](references/report-template.md), and ask the user to lock **1–2 target modules**. Record unchosen areas for `Deferred Modules`. If saving a checkpoint while paused, set `status: blocked`.
   - **Orchestrator / auto-scoped runs:** Auto-lock onto the 1–2 modules directly touched by the named feature or spec, record remaining domains under `Deferred Modules` and `Blind Spots & Verification Needs`, and proceed.

**Completion criterion:** Context sources checked, source count and domain count evaluated, and 1–2 target modules locked before deep code inspection.

---

## Step 2 — 4-Surface Anchored Forensics

Messy codebases often hide business logic outside clean MVC layers and carry stale or `False-Confidence Test`s. Anchor directly on **4 concrete runtime surfaces** instead of folder names or test assertions. Load [references/failure-mode-probes.md](references/failure-mode-probes.md) for stack-agnostic search cues and dynamic-dispatch fallbacks:

1. **Entry Points:** HTTP/REST/GraphQL/RPC routes, UI event triggers, CLI commands, inbound webhooks, cron/scheduled jobs, and queue consumers.
2. **Data & State Mutations:** ORM writes, raw SQL `INSERT`/`UPDATE`/`DELETE`, DB migrations/triggers/views, entity status/enum fields, caches, and outbound queues/events.
3. **Auth, Tenant & Input Guards:** Global or route middleware, inline role and tenant-ownership checks, request parsers/validators, and type coercions.
4. **Error-Handling & Catch Surfaces:** `try/catch` blocks, promise rejection handlers, fallback defaults, retry branches, and transaction boundaries.

**Completion criterion:** Every reachable entry point in the locked module(s) traced across its guards, mutations, and catch surfaces, with unresolvable dynamic or external edges queued for `Blind Spots & Verification Needs`.

---

## Step 3 — 10-Class Failure Mode Audit & Evidence Tagging

Evaluate every traced execution path against all 10 `Failure Mode` classes (consult [references/failure-mode-probes.md](references/failure-mode-probes.md) for deep probing heuristics):

1. **`Spec Ambiguity`:** Contradictory rules across handlers, UI copy vs backend validation, or dead/conflicting feature flags.
2. **`Implicit Business Rule`:** Hardcoded thresholds, silent defaults, cron cleanups, or SQL constraints absent from `GLOSSARY.md` or docs.
3. **`Boundary & Input Validation Defect`:** Inconsistent validation across entry points, unguarded raw SQL or type coercion, off-by-one pagination or date math.
4. **`Broken State Transition`:** Scattered status writes without centralized guards, missing terminal-state checks, or multi-step writes outside a transaction.
5. **`Cross-Module Side Effect`:** Hidden triggers, event emitters, shared-table writes, or cache mutations coupling separate workflows.
6. **`Contract / Integration Drift`:** Unversioned external API clients, hardcoded response assumptions, or diverging internal DTO serializers.
7. **`Concurrency Defect`:** Check-then-act sequences without locks or atomic updates, non-idempotent webhook/payment handlers, or overlapping cron jobs without locking.
8. **`Auth & Permission Leak`:** Endpoints bypassing auth middleware, missing tenant/user filtering in queries (IDOR), or sensitive fields in default serializers.
9. **`Migration & Compatibility Defect`:** Legacy nullable/dirty-data assumptions in code, deprecated columns still read or written, or mixed-schema expectations.
10. **`Silent Failure`:** Empty or log-only `catch` blocks, unawaited async failures, or fallback defaults masking failed persistence behind a misleading HTTP 200.

### Mandatory `file:line` Citations & Confidence Tags

Every cataloged `Implicit Business Rule` (`RULE-*`), state transition (`STATE-*`), `Cross-Module Side Effect` (`SIDE-*`), and `Failure Mode` risk (`RISK-*`) MUST cite exact `file:line` (or `file:line-line`) and one confidence tag:

- **`Confirmed-in-Code`:** Directly traced in an executed code path, query, or schema constraint in inspected files.
- **`Inferred-from-Pattern`:** Deduced from naming, partial branches, or adjacent handlers without complete end-to-end execution proof.
- **`Opaque`:** Hidden behind dynamic dispatch, reflection, external SaaS webhooks, runtime env flags, or out-of-repo DB triggers/procedures requiring runtime or human verification.

**Completion criterion:** All 10 `Failure Mode` classes checked and every `RULE-*`, `STATE-*`, `SIDE-*`, and `RISK-*` entry backed by `file:line` and a valid confidence tag.

---

## Step 4 — Synthesize Dossier, Blind Spots & Checkpoint

Load [references/report-template.md](references/report-template.md) for the exact 6-section output layout and checkpoint contract:

1. `` `Module Scope & Confidence` `` — audited paths, source file count, entry-point count, overall confidence, deferred modules, and consulted docs.
2. `` `Entry Points & Data/State Flows` `` — 4-surface map from entry points through guards, mutations, external calls, and catch surfaces.
3. `` `Implicit Business Rules & State Transitions` `` — `RULE-*` and `STATE-*` catalogs with `file:line` and confidence tags.
4. `` `Cross-Module Side Effects & Silent Failure Surfaces` `` — `SIDE-*` coupling and catch/fallback hotspots with `file:line`.
5. `` `10-Class Failure Mode Risk Map` `` — prioritized `RISK-*` findings with `Severity` cues (`S1-Blocker`–`S4-Minor`), `file:line`, confidence tags, and failure scenarios.
6. `` `Blind Spots & Verification Needs` `` — explicit `BLIND-*` ledger of `Opaque` surfaces, dynamic dispatch, external DB/SaaS rules, runtime flags, and deferred modules so unverified behavior is never stated as confirmed fact, plus handoff cues for `qa-interrogate-spec` and `qa-plan-tests`.

Present the dossier in chat first. When executed inside an orchestrator or explicitly requested, write `.qa/reports/<slug>-codebase-dossier.md` starting with the standardized YAML frontmatter and a `## Handoff Summary` (`<= 25` lines) for context-light session resume.

**Completion criterion:** All 6 sections populated, every unverified surface isolated in `Blind Spots & Verification Needs`, zero raw secrets exposed, and checkpoint file written with `<= 25`-line `## Handoff Summary` when persistence is requested.
