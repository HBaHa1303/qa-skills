---
name: qa-investigate-defect
description: Diagnoses observed failures, intermittent Flaky Behavior, and production or test deviations read-only across UI/HAR traces, logs, source code, and database state. Produces falsifiable root-cause hypotheses, 4-axis flaky isolation, a minimal deterministic Repro with multi-layer Test Oracle, and a Suspect Siblings sweep without editing code or mutating trackers.
---

# QA Investigate Defect

Investigate observed failures and `Flaky Behavior` strictly read-only across UI/HAR, logs, repository source code, and persisted state, isolating root cause and producing a minimal deterministic `Repro` plus a `Blast Radius` / `Suspect Siblings` sweep.

## Non-Negotiable Safety & Language Guardrails

1. **100% Read-Only on Repository Source Code:** Keep all application and test files untouched. Never edit source files, commit temporary debug logs, or leave instrumentation behind.
2. **Environment Safety Tier Default (`read-only`):** Load `docs/qa/context.md` if present. Whenever `docs/qa/context.md` is missing or the target environment's tier is unconfirmed, default `Environment Safety Tier` to `read-only`: execute only non-mutating checks (`SELECT` / `EXPLAIN`, log/HAR inspection, source reads, read-only CLI checks). Ask for **explicit human confirmation** before running any state-mutating probe, request replay, seed command, or multi-run harness on `safe-to-mutate` or `shared-caution` targets, and honor external side-effect blocks (payments, emails/SMS, webhooks).
3. **No Raw Secrets Rule:** Never read raw `.env` secret values or paste tokens, passwords, session cookies, API keys, or sensitive PII into reports. Redact all credentials as `[REDACTED]` or `ENV_VAR` pointers.
4. **External Defect Tracker Read-Only:** Reading existing tracker records via `docs/qa/bug-tracker.md` or `docs/agents/issue-tracker.md` for symptom context is allowed; never create, edit, comment on, label, or close external tracker records.
5. **Language & Terminology:** Converse in the user's prompt language (**English or Vietnamese**). Write `Defect` investigation reports in `Artifact language` (`docs/qa/context.md`) if set, otherwise matching the user's prompt language, while keeping `GLOSSARY.md` canonical terms, `Failure Mode` names, status labels, and report headers in English.

---

## Step 0 — Silent Context & Adapter Discovery

Silently inspect available project context without blocking if unconfigured:
- Check `docs/qa/context.md` for `Environment Safety Tier`, credential pointers, non-idempotent side-effect constraints, `Artifact language`, and domain/API/DB pointers.
- Check `docs/qa/bug-tracker.md` or `docs/agents/issue-tracker.md` only if an existing ticket reference was provided for read-only symptom lookup.
- Check `GLOSSARY.md` and `docs/adr/` (or infer domain rules from code when absent).

**Completion criterion:** Target `Environment Safety Tier` (defaulting to `read-only` if unconfirmed), `Artifact language`, and available evidence surfaces are established before touching any system or trace.

---

## Step 1 — Multi-Layer Symptom & Evidence Intake

Collect baseline evidence across whichever of the 4 layers are accessible (read-only), and map the initial symptom to the 10-class `Failure Mode` taxonomy in [references/investigation-protocols.md](references/investigation-protocols.md) (load when classifying symptoms, redacting HAR/DB evidence, or checking the report template):

1. **UI / HTTP / HAR:** Failing action, route/method, status code, response body, console exceptions, correlation IDs (secrets redacted).
2. **Logs & Telemetry:** Correlated API/worker/gateway log lines, stack frames, and UTC timestamps.
3. **Source Code & Diffs (Read-Only):** Static call-path trace from entry point to persistence/side effects and recent `git log` / `git diff` on suspect modules.
4. **Database & Queue State (`SELECT` / `EXPLAIN` only):** Persisted row states, constraints/triggers, outbox/dead-letter queues, and query plans.

**Completion criterion:** Baseline evidence from all accessible layers is logged with secrets redacted and paired with an initial `Failure Mode` classification.

---

## Step 2 — Iterative 3–5 Falsifiable Hypothesis Loop & Stop Rule

Formulate **3 to 5** specific, falsifiable hypotheses before concluding cause. Each hypothesis must name a concrete mechanism, layer/module, and an observable condition that confirms or rules it out.

Test each hypothesis iteratively using the least invasive read-only check first, updating its status:
- **`Confirmed`:** Direct multi-layer evidence proves this mechanism produces the observed deviation.
- **`Ruled Out`:** Observed evidence directly contradicts this mechanism.
- **`Inconclusive`:** Available evidence neither proves nor disproves this mechanism.

**Transparent Stop Rule (`Inconclusive / Blocked`):** Whenever required evidence is missing (e.g., unavailable logs, no DB read access, `read-only` tier prohibits a needed replay without human approval, or all testable hypotheses are `Ruled Out` / `Inconclusive`), **stop transparently as `Inconclusive / Blocked`** instead of guessing root cause. List:
1. Hypotheses `Ruled Out` (with contradicting evidence),
2. Remaining `Inconclusive` hypotheses, and
3. Exact missing evidence, access, or confirmed environment action needed to proceed.

**Completion criterion:** Every proposed hypothesis (3–5 total) has an evidence-backed status (`Confirmed`, `Ruled Out`, or `Inconclusive`), and either one root cause is `Confirmed` or investigation stops explicitly as `Inconclusive / Blocked`.

---

## Step 3 — 4-Axis `Flaky Behavior` Isolation Protocol

Whenever pass/fail outcomes vary across ostensibly identical surface attempts, run structured isolation across all 4 axes before declaring root cause (consult [references/investigation-protocols.md](references/investigation-protocols.md) for the full diagnostic matrix):

1. **Concurrency & Overlapping Execution (`Concurrency Defect`):** Parallel requests, worker contention, absent idempotency keys, out-of-order async completion.
2. **Shared Mutable State & Execution Order:** Residual DB rows, dirty caches, in-memory singletons, test-order pollution across sequential runs.
3. **Clock, Timezone & Timing Sensitivity:** Wall-clock boundaries (midnight/DST/UTC offsets), TTL expiry, polling timeouts, latency-sensitive windows.
4. **Environment & Network Variance:** Replica lag, connection-pool exhaustion, cold starts, rate limits, mixed-version skew (`Migration & Compatibility Defect`), third-party latency.

Ask for explicit human confirmation before running multi-run loops or state-reset probes against `safe-to-mutate` or `shared-caution` environments. Record observed frequency as `Always (Deterministic)`, `Intermittent (Flaky — X/N runs)`, or `Blocked / Inconclusive`.

**Completion criterion:** All 4 axes are evaluated against evidence and `Reproducibility` is classified explicitly with run counts when intermittent.

---

## Step 4 — Minimal Deterministic `Repro` & Read-Only `Blast Radius` Sweep

1. **Minimize `Repro`:** Strip incidental clicks, payload fields, and setup noise until only essential triggers remain. Include:
   - `Environment & Safety Tier` + Build/Commit/URL
   - `Preconditions` (role pointer, seed/fixture state, flags, timezone/concurrency state)
   - `Minimal Steps / Executable Command` (redacted CLI/`curl`/test command or exact UI steps)
   - `Actual vs Expected (Multi-Layer Test Oracle)` (UI/HTTP output, persisted DB/queue/event state, and side-effect check)
   - `Reproducibility` (`Always (Deterministic)` | `Intermittent (Flaky — X/N runs)` | `Blocked / Inconclusive`)
2. **Read-Only `Blast Radius` & Sibling-`Defect` Sweep (`Suspect Siblings`):** Search callers, sibling endpoints, shared helpers, triggers, and downstream consumers for the same faulty pattern or missing guard. List every match as `Suspect Siblings` with file/symbol references and shared mechanism.

**Completion criterion:** Minimal `Repro` carries a multi-layer `Test Oracle` and safety tier, and `Blast Radius` / `Suspect Siblings` are enumerated read-only.

---

## Step 5 — Emit the 5-Block Investigation Report

Present the investigation output using the canonical 5-block structure (template in [references/investigation-protocols.md](references/investigation-protocols.md)):
1. **Symptom & Failure-Mode Classification**
2. **Multi-Layer Evidence Log** (all secrets `[REDACTED]`)
3. **Hypothesis Table** (`#` | `Hypothesis` | `Verification Check` | `Evidence For / Against` | `Status`)
4. **Deterministic `Repro`** (with `Environment & Safety Tier`, `Preconditions`, `Minimal Steps / Executable Command`, multi-layer `Test Oracle`, and `Reproducibility`)
5. **Root Cause, `Blast Radius` & Sibling-`Defect` Sweep** (`Suspect Siblings` list; or `Inconclusive / Blocked` unblock checklist)

Keep output chat-first (persist to `.qa/reports/<slug>-investigation.md` only when requested). For tracker filing or triage, note neutrally: *"If `qa-triage-defect` is installed, hand off this report to file or triage the tracker record; otherwise share the report or save locally under `.qa/reports/` if requested."*

**Completion criterion:** All 5 report blocks are complete, zero source or tracker files were mutated, zero raw secrets appear, and any missing evidence is surfaced transparently as `Inconclusive / Blocked`.
