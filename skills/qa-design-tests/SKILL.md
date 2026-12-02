---
name: qa-design-tests
description: Designs 10-field Markdown test suites with stable IDs and deterministic RFC 4180 CSV exports.
disable-model-invocation: true
---

# QA Design Tests

Transform `qa-plan-tests` handoffs or standalone specs and risk dossiers into parser-safe 10-field Markdown test suites (`.qa/suites/<slug>.md`) with stable `TC-<AREA>-NNN` IDs and deterministic TestRail / Google Sheets CSV exports (`.qa/exports/`). Follow `docs/qa-harness-contract.md` (if present) for shared safety defaults and `Tracer-Bullet Slice` rules, and use canonical `GLOSSARY.md` terms (if present).

## Language, Safety & Adapter Rules

- **Conversational language:** Respond in the user's prompt language (**English or Vietnamese**).
- **Written suite language:** Read `Artifact language` from `docs/qa/context.md` if present (`en` or `vi`); otherwise match the user's prompt language for titles, preconditions, steps, and `Test Oracle` descriptions. Keep Markdown field labels, `GLOSSARY.md` terms, `TC-<AREA>-NNN` IDs, `Priority` (`P0`–`P3`), `Type`, `Automation Candidate`, and `[UI/API]`/`[DB/State]`/`[Side-Effects]`/`[Unobserved - black-box]` prefixes in English.
- **Silent adapter discovery (`docs/qa/` + `.qa/` fallback):**
  - Read `docs/qa/test-export.md` if present for default CSV preset (`TestRail Single-Row`, `TestRail Multi-Row`, or `Google Sheets`), TestRail template mode, and suite/export paths; otherwise default to `.qa/suites/<slug>.md`, `.qa/exports/`, and TestRail Single-Row (`Text`).
  - Read `docs/qa/context.md` if present for `Environment Safety Tier` (`safe-to-mutate`, `shared-caution`, `read-only`), auth role pointers, and external side-effect constraints; default `Environment Safety Tier` to `shared-caution` when absent.
- **No Raw Secrets Rule:** Record only role names and credential pointers (`ENV_VAR`, `.env.test`, vault path) or synthetic invalid inputs inside `Preconditions` and `Steps`. Never write real passwords, tokens, keys, or session cookies.

---

## Step 1 — Ingest Plan Handoff or Run Standalone Triage & Pick Authoring Mode

1. **Consume `qa-plan-tests` Section 6B when present (summary-first):**
   - Read the plan's YAML frontmatter, `## Handoff Summary` (including `Recommended Execution Focus` and `Tracer-Bullet Slice`), and `Section 6B` first, zooming into earlier plan sections or upstream `.qa/reports/<slug>-*.md` dossiers only when a precondition or `Test Oracle` requires clarification.
   - Import only items labeled `Scripted TC` (`Requirement Ref`, prioritized `Failure Mode`s, target layer, `Priority` target, recommended techniques, environment/role preconditions, and `Artifact language`).
   - Keep `Automated-Only (Dev)`, `Exploratory Charter`, and `Out of Scope / Blocked` items out of `.qa/suites/<slug>.md` unless the user explicitly asks to script them.
2. **Execute standalone lightweight triage when `qa-plan-tests` output is absent:**
   - Extract testable requirements and `Requirement Ref` tags from the provided ticket, specification, or `qa-audit-diff` / `qa-audit-codebase` / `qa-interrogate-spec` dossier.
   - Map active `Failure Mode`s across the 10 `GLOSSARY.md` classes and confirm `Environment Safety Tier` constraints (gating destructive/concurrency steps on `read-only` targets).
   - Flag any requirement missing a clear `Test Oracle` as `Needs Clarification (Spec Ambiguity)` instead of inventing behavior, while continuing to design cases for all unambiguous requirements.
3. **Select Authoring Mode (`Batch` default vs. `Slice-First` iterative):**
   - **Batch (default):** Author all Section 6B `Scripted TC` items into `.qa/suites/<slug>.md` and run RFC 4180 CSV export in one pass, ordering the `Tracer-Bullet Slice` `TC-*` cards first inside the first clean domain `## Section: <Section Name>`.
   - **Slice-First (iterative):** Activate when chaining toward `qa-execute-tests`/automation or explicitly asked for `"tracer bullet"`, `"slice first"`, or `"iterative"`. Author only the 1–3 `TC-*` cards covering the primary `P0` `Tracer-Bullet Slice` (`[UI/API] -> [DB/State] -> [Side-Effects]`), record the slice IDs in `## Suite Metadata`, validate via `--validate-only`, and offer handoff to `qa-execute-tests` before expanding the remaining suite via `max + 1`.

---

## Step 2 — Apply Condition-Triggered Formal Techniques & `Anti-Bloat Cap`

Read [references/test-design-techniques.md](references/test-design-techniques.md) before authoring test cases.

1. **Select only techniques triggered by each requirement's risk profile:**
   - **Equivalence Partitioning (EP) & Boundary Value Analysis (BVA):** Input ranges, lengths, numeric/date limits, pagination, quotas (`min-1`, `min`, `min+1`, `max-1`, `max`, `max+1`, `null`/empty/type-invalid).
   - **Decision Tables:** `>= 2` combining conditions, roles, or feature flags.
   - **State Transitions:** Lifecycle/status fields, covering valid paths, **illegal transitions**, **skipped-guard transitions**, and **partial-failure recovery**.
   - **Pairwise:** `>= 3` orthogonal multi-value parameters (avoiding Cartesian explosion).
   - **Negative & Auth/Authz Probes:** Unauthenticated, expired/revoked token, lower-role, cross-tenant IDOR, downstream failure rollback (`Silent Failure`), and duplicate-submit/`Concurrency Defect` checks permitted by the active `Environment Safety Tier`.
2. **Enforce the `Anti-Bloat Cap`:** Collapse don't-care decision rules, prefer Pairwise over Cartesian products for non-critical combinations, and avoid cloning identical happy-path setup steps when only an input partition with an identical `Test Oracle` changes.
3. **Encode multi-layer `Test Oracle`s inside `` `Expected Result` ``:**
   - Include `[UI/API] ...`, `[DB/State] ...`, and `[Side-Effects] ...` lines inside `` `Expected Result` `` (or `[Unobserved - black-box] ...` when lower layers are inaccessible).

---

## Step 3 — Author Parser-Safe Suite (`.qa/suites/<slug>.md`) with Stable IDs

Load [templates/test-suite.md](templates/test-suite.md) and write or update `.qa/suites/<slug>.md`.

1. **Use Structured Markdown Cards:**
   - Begin the file with `## Suite Metadata` (`Suite Name`, `Source Refs`, `Technique Summary`, `Artifact Language`, and `Tracer-Bullet Slice` when anchored) followed by clean domain `## Section: <Section Name>` headings.
   - Order `Tracer-Bullet Slice` `TC-*` cards first inside the first clean domain `## Section: <Section Name>`.
   - Format every case under `### TC-<AREA>-NNN: <Title>` with all 10 canonical fields:
     `id`, `title`, `section`, `priority` (`P0`–`P3`), `type` (`Functional` | `Boundary` | `Negative` | `State` | `Auth/Authz` | `Regression` | `Smoke`), `preconditions`, numbered `steps`, multi-layer `expected_result`, `automation_candidate` (`Yes` | `No` | `Existing`), and `requirement_ref`.
   - Use `>` or `/` for UI navigation breadcrumbs inside `Steps`, reserving ` -> ` exclusively for optional TestRail `Separate Steps` per-step expected overrides (`1. <action> -> <step expected>`).
2. **Enforce append-safe ID stability on existing suites (index-first scan):**
   - Scan only `## Section:` and `### TC-<AREA>-NNN` / `### [Deprecated] TC-<AREA>-NNN` headings in `.qa/suites/<slug>.md` first to collect active IDs and `max + 1` per `<AREA>`, reading full card bodies only for scenarios being updated or deprecated.
   - Preserve existing `TC-<AREA>-NNN` IDs when updating scenarios in place.
   - Prefix obsolete cases with `[Deprecated]` (`### [Deprecated] TC-<AREA>-NNN: <Title>`) rather than deleting and reusing their IDs.
   - Assign `max + 1` per `<AREA>` to newly added scenarios.

---

## Step 4 — Validate & Export Deterministic RFC 4180 CSV

1. **Primary path (Node.js available) — run [scripts/export-csv.mjs](scripts/export-csv.mjs):**
   - In **Slice-First** mode, run `node skills/qa-design-tests/scripts/export-csv.mjs --input .qa/suites/<slug>.md --validate-only` first; in **Batch** mode, run `node skills/qa-design-tests/scripts/export-csv.mjs --input .qa/suites/<slug>.md` (auto-reads `docs/qa/test-export.md` if present, validates all 10 fields with 1-based line numbers, skips `[Deprecated]` cases by default, and writes deterministic RFC 4180 CSVs with UTF-8 BOM ON by default to `.qa/exports/`).
   - Supported CLI flags: `--preset testrail | sheets | all`, `--separate-steps` (TestRail Multi-Row) or `--single-row` (TestRail `Text` template), `--bom` (default) or `--no-bom`, `--out-dir <dir>` or `--output <file.csv>`, `--include-deprecated`, `--validate-only`.
   - Fix any reported line-numbered validation failures in `.qa/suites/<slug>.md` and re-run until exit code is `0`.
2. **Prompt-level RFC 4180 fallback (when Node.js is absent or chat-only output is requested):**
   - Format the CSV directly using strict RFC 4180 quoting: enclose any cell containing `,`, `"`, `\n`, or `\r` in `"..."`, escape every internal `"` as `""`, keep multi-line `Steps` and `Expected Result` inside quoted cells, and advise saving as UTF-8 with BOM when opening Vietnamese text in Excel.
   - **TestRail Single-Row (`Text`):** `Title,Section,Template,Type,Priority,Preconditions,Steps,Expected Result,References` (`Template` = `Test Case (Text)`, prefix `Title` with `TC-<AREA>-NNN: `).
   - **TestRail Multi-Row (`Separate Steps`):** `Title,Section,Template,Type,Priority,Preconditions,Steps (Step),Steps (Expected Result),References` (`Template` = `Test Case (Steps)` on step 1 with blank metadata on subsequent steps; honor per-step `->` overrides or leave intermediate `Steps (Expected Result)` blank and place the full multi-layer `Expected Result` on the final step row).
   - **Google Sheets CSV:** `ID,Section,Title,Type,Priority,Requirement Ref,Preconditions,Steps,Expected Result,Automation Candidate,Status,Actual Result,Bug Link,Notes` (leave execution columns `Status`, `Actual Result`, `Bug Link`, `Notes` blank).
3. **Handoff:** In **Slice-First** mode, hand the validated `Tracer-Bullet Slice` to `qa-execute-tests` (if installed) to automate and verify it before `max + 1` expansion; in **Batch** mode, note neutrally that `qa-execute-tests` (if installed) can convert `Automation Candidate: Yes` cases into runnable automated tests or execute the suite under `Environment Safety Tier` guardrails.
