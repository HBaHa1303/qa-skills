---
name: qa-triage-defect
description: Triages, files, deduplicates, syncs, and verifies fixes for defects across configured bug trackers or local Markdown fallback; supports log bug, file defect, retest, and STR workflows.
disable-model-invocation: true
---

# QA Triage Defect

File, deduplicate, classify, sync, and verify fixes for `Defect` records across `docs/qa/bug-tracker.md` adapters or `.qa/bugs/` local Markdown fallback, requiring explicit human confirmation before any external tracker mutation.

## Language, Safety & Role Rules

- **Conversational language:** Match the user's prompt language (**English or Vietnamese**) for questions, dedup summaries, payload previews, and confirmations.
- **Written artifact language:** Read `Artifact language` from `docs/qa/context.md` if present (`en` or `vi`); otherwise match the user's prompt language for descriptive prose while keeping YAML keys, section headings, `GLOSSARY.md` terms, `Severity`/`Priority`/`QA State` codes, `Failure Mode` classes, and checklist verdicts in English.
- **No Raw Secrets Rule:** Never read `.env` files or place raw tokens, passwords, cookies, `Authorization` headers, private keys, or unredacted PII into previews, tracker payloads, comments, or `.qa/bugs/` files. Replace sensitive values with `[REDACTED]` and cite credential pointers from `docs/qa/context.md`.
- **Environment Safety Tier guard:** When reproducing or retesting, default to `read-only` if `docs/qa/context.md` is absent. Run only read-only checks without confirmation, request explicit human confirmation before state-mutating probes on `safe-to-mutate` or `shared-caution`, and never mutate `read-only` environments.
- **QA triage vs dev routing boundary:** Manage QA states (`needs-repro`, `confirmed`, `ready-for-dev`, `duplicate`, `wontfix`), `Severity`, and `Priority`. Keep engineering workflow labels (`docs/agents/triage-labels.md` such as `needs-triage`, `ready-for-agent`, `ready-for-human`) untouched unless the user explicitly asks to update them.

---

## Step 0 — Silent Adapter & Context Scan

Inspect configuration silently before proposing any action:

1. Check `docs/qa/bug-tracker.md` (standalone or reference-first adapter) and `docs/qa/context.md` (`Environment Safety Tier`, auth pointers, `Artifact language`).
2. Check `docs/agents/issue-tracker.md` and `docs/agents/triage-labels.md` if present.
3. Scan `.qa/bugs/` for existing `BUG-NNN-<slug>.md` records.
4. Resolve the active target adapter using [references/tracker-adapters-and-templates.md](references/tracker-adapters-and-templates.md):
   - Use `docs/qa/bug-tracker.md` when present (inheriting base CLI commands from `docs/agents/issue-tracker.md` in reference-first mode).
   - If `docs/qa/bug-tracker.md` is absent and `docs/agents/issue-tracker.md` exists, restrict `docs/agents/issue-tracker.md` to **read-only** lookups and ask before any external write whether to target that tracker or `.qa/bugs/`.
   - If neither exists, or when the configured tracker CLI/MCP is unavailable/unauthenticated or the user prefers local storage, target `.qa/bugs/BUG-NNN-<slug>.md`.

**Completion criterion:** Target adapter (or local fallback), read-only safety tier, and `Artifact language` are resolved with zero raw secrets read.

---

## Step 1 — Mode Selection & Automatic Deduplication

Determine the operational mode from the user's request (ask once if ambiguous):

- **Mode 1: File New `Defect`** — from `qa-investigate-defect` output, manual testing, or a user-provided symptom/`Repro`.
- **Mode 2: Triage Existing Record** — screen, classify, deduplicate, or transition an incoming tracker record or `.qa/bugs/` file.
- **Mode 3: Verify Fix & Retest** — verify a claimed fix against a target build/commit and record the retest verdict.

### Automatic Deduplication Search (Always First)

Before drafting a new `Defect` (Mode 1) or confirming a non-duplicate state (Mode 2), search **both open and recently closed** records in the active tracker (and `.qa/bugs/*.md` if present) by module, keywords, symptom, and failure signature.

- Present candidate matches (`ID`, `Title`, `Status`, `Similarity`, `URL/Path`) alongside the draft.
- When an active or recently resolved duplicate matches the same root symptom, recommend transitioning/linking as `duplicate` to the canonical record instead of creating a new one.

**Completion criterion:** Operational mode is locked, and dedup search across open and recently closed records is complete (or target record read for Mode 3).

---

## Step 2 — Mode-Specific Analysis & Classification

Load [references/severity-priority-and-states.md](references/severity-priority-and-states.md) for the full rubrics, decision matrix, state guards, and 10-class `Failure Mode` definitions.

### Mode 1 (File New `Defect`) & Mode 2 (Triage Existing Record)

1. **Classify `Failure Mode`:** Assign the primary class from the 10-class `GLOSSARY.md` taxonomy.
2. **Assess `Severity` and `Priority` separately:**
   - `Severity` (`S1-Blocker` | `S2-Critical` | `S3-Major` | `S4-Minor`) reflects technical/business consequence and `Blast Radius`, independent of release schedule.
   - `Priority` (`P0-Immediate` | `P1-High` | `P2-Normal` | `P3-Low`) derives from the `Severity` × exposure / workaround / deadline matrix.
3. **Enforce guarded `QA State` entry requirements:**
   - `needs-repro`: Missing deterministic `Repro` or multi-layer `Test Oracle`. Recommend running `qa-investigate-defect` (if installed; otherwise gather minimal non-invasive read-only evidence inline) first, and file as `needs-repro` only if the user explicitly wants early tracking.
   - `confirmed`: Requires deterministic `Repro` + multi-layer `Test Oracle` (UI/API + persisted state/logs where observable).
   - `ready-for-dev`: Requires `confirmed` + `Severity` + `Priority` + `Failure Mode` + `Blast Radius`/root-cause pointers when repo access exists.
   - `duplicate`: Requires explicit reference to the canonical existing record (`#<id>`, `<KEY-123>`, or `BUG-NNN`).
   - `wontfix`: Requires explicit rationale and documented residual risk.
4. **Apply label mapping & `QA Triage Metadata` quote-header rule:**
   - Map `Severity`, `Priority`, and `QA State` only to native labels/fields already defined in `docs/qa/bug-tracker.md` (or verified to exist in the tracker). **Never auto-create repository labels.**
   - Whenever any canonical attribute is unmapped, prepend the canonical `QA Triage Metadata` quote-header block at the top of the record body using [references/tracker-adapters-and-templates.md](references/tracker-adapters-and-templates.md).

### Mode 3 (Verify Fix & Retest)

Load the 4-block `` `Fix-Verification & Regression Retest Checklist` `` from [references/tracker-adapters-and-templates.md](references/tracker-adapters-and-templates.md) and execute checks within `Environment Safety Tier` limits:

1. **Original `Repro` & Multi-Layer `Test Oracle`:** Re-run the exact original `Repro` on the fixed build/commit and check UI/API output, persisted DB/queue/event state, and logs.
2. **Boundary & Negative Variants:** Exercise threshold boundaries (min/max/zero/empty/null) and negative/unauthorized/retry inputs around the fix.
3. **`Blast Radius` & Sibling-`Defect` Checks:** Check callers, sibling endpoints, and `Suspect Siblings` for the same `Failure Mode` or unintended `Cross-Module Side Effect`.
4. **Post-Fix State, Log & Rollback Cleanliness:** Confirm clean logs, zero orphaned jobs/records, migration/rollback readiness if schema changed, and clean fixture teardown.

Conclude with one explicit verdict: `Verified-Fixed`, `Reopen`, or `Blocked`, paired with the proposed tracker comment and state/close/reopen transition.

**Completion criterion:** All classification guards, quote-header rules, or all 4 Mode 3 checklist blocks and verdict are complete and verified against the No Raw Secrets checklist.

---

## Step 3 — Full Payload Preview & Mandatory Human Confirmation Gate

Before executing **any** create, update, comment, label edit, or close operation on an external tracker (or writing `.qa/bugs/`), display the complete payload preview:

- **Destination & Operation:** Adapter (`GitHub` / `GitLab` / `Jira` / `Linear` / `.qa/bugs/BUG-NNN-<slug>.md`), exact command/action (`create` / `comment` / `edit` / `close` / `reopen`), and fallback flag if offline.
- **Dedup Summary:** Potential duplicates checked and why the action proceeds (new record, `duplicate` link, or existing target).
- **Metadata & Native Labels:** `Severity`, `Priority`, `QA State`, `Failure Mode`, and exact existing native labels/fields to apply.
- **Full Body / Comment Payload:** Exact Markdown text (including `QA Triage Metadata` quote-header at the top when unmapped, and all secrets redacted).

**Wait for explicit human confirmation** before mutating any external tracker or writing files. Adjust the draft if the user edits fields, or abort cleanly without side effects if canceled.

**Completion criterion:** Full payload preview shown and explicit human confirmation received.

---

## Step 4 — Execute Confirmed Operation & Report

1. Run only the confirmed tracker operation (or write/update `.qa/bugs/BUG-NNN-<slug>.md` with sequential `BUG-NNN` numbering and YAML frontmatter).
2. If an external tracker call fails mid-execution (auth expired or network offline), report the exact failure and offer `.qa/bugs/BUG-NNN-<slug>.md` with `pending_sync: <tracker>` after confirming with the user.
3. Report the resulting record URL or local file path, final `Severity`/`Priority`/`QA State` (or Mode 3 verdict), and any remaining follow-up actions in the user's language.

**Completion criterion:** Confirmed operation succeeded (or safely fell back with user consent) and final record link/verdict reported.
