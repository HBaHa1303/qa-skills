---
name: setup-qa-skills
description: Guides interactive repository setup for qa-skills adapters, environment safety context, and root agent instruction pointers.
disable-model-invocation: true
---

# Setup QA Skills

Idempotently onboard `qa-skills` into a repository by scanning existing agent and project conventions, configuring standalone or reference-first QA adapters under `docs/qa/`, adding a minimal `## QA skills` pointer to one root agent file, and setting `.qa/` versioning preferences.

## Language & Terminology Rules

- **Conversational language:** Detect the user's prompt language (**English or Vietnamese**) and conduct all questions, previews, summaries, and confirmations in that language.
- **Canonical schema & vocabulary:** Keep YAML keys, file paths, canonical triage scales (`S1-Blocker`–`S4-Minor`, `P0-Immediate`–`P3-Low`, `needs-repro` / `confirmed` / `ready-for-dev` / `duplicate` / `wontfix`), `Environment Safety Tier` values (`safe-to-mutate` | `shared-caution` | `read-only`), and `GLOSSARY.md` terms in English.

---

## Step 0 — Silent Repository Scan

Inspect the workspace silently before asking any question. Read filenames, headings, and non-secret config structure only:

1. **Root agent instruction files:** Check for `CLAUDE.md`, `AGENTS.md`, and `GEMINI.md` at repository root, and note whether any already contains a `## QA skills` section.
2. **Existing agent & domain docs:** Check for `docs/agents/issue-tracker.md`, `docs/agents/triage-labels.md`, `docs/agents/domain.md`, `GLOSSARY.md`, `GLOSSARY-MAP.md`, and `docs/adr/`.
3. **Existing QA config & `.qa/` store:** Check for `docs/qa/bug-tracker.md`, `docs/qa/test-export.md`, `docs/qa/context.md`, and `.qa/`.
4. **Git & tracker signals:** Check `.gitignore` for `.qa/` and run `git remote -v` (if inside a git repo) to infer host (`github` / `gitlab`) and `<owner>/<repo>`.
5. **Project & environment templates:** Check `package.json` scripts/test configs, OpenAPI/DB schema paths, and environment template filenames (`.env.example`, `.env.test.example`) for key names only. Enforce the **No Raw Secrets Rule**: never read `.env` or secret values.

**Completion criterion:** All 5 scan areas checked and translated into scan-derived defaults before prompting the user.

---

## Step 1 — Core Configuration (One Bundled Round)

Present a brief summary of what Step 0 detected, then ask **one** bundled round of 4 questions with scan-derived defaults pre-filled:

1. **Target root agent file (`## QA skills` pointer):**
   - If exactly one of `CLAUDE.md`, `AGENTS.md`, or `GEMINI.md` exists, default to updating that file.
   - If multiple exist, ask which **single** file to update (never duplicate `## QA skills` across multiple root files unless the user explicitly asks).
   - If none exists, recommend creating `AGENTS.md` (or let the user pick `CLAUDE.md` or `GEMINI.md` — create only one).
2. **Tracker adapter (`docs/qa/bug-tracker.md`):**
   - Choose preset: `GitHub`, `GitLab`, `Jira`, `Linear`, or `Local Markdown`.
   - When `docs/agents/issue-tracker.md` is detected, recommend **Reference-first** mode (inherits base CLI/repo conventions from `docs/agents/issue-tracker.md` and stores only QA-specific deltas). Otherwise generate a 100% standalone adapter.
   - Load [references/tracker-presets.md](references/tracker-presets.md) when configuring the selected preset, Jira/Linear project/team keys, label mappings, or the `QA Triage Metadata` quote-header fallback.
3. **Test export preset (`docs/qa/test-export.md`) & `Artifact language`:**
   - Default CSV preset: `TestRail Single-Row` (default), `TestRail Multi-Row`, or `Google Sheets`.
   - `Artifact language`: `en` (default) or `vi` (controls written `Defect` reports and test case descriptions while preserving English schemas).
4. **`.qa/` versioning choice:**
   - **Commit `.qa/`** (shared team store for `.qa/suites/`, `.qa/reports/`, `.qa/bugs/`), OR
   - **Ignore `.qa/`** (append `.qa/` to `.gitignore` as a personal scratchpad).

**Completion criterion:** All 4 choices are confirmed or accepted at their scan-derived defaults.

---

## Step 2 — Environment Context (`docs/qa/context.md`)

Offer the user two paths for `docs/qa/context.md`:

- **Option A — Quick skeleton:** Populate [templates/context.md](templates/context.md) using scan-discovered `Artifact language` and system/domain pointers (`GLOSSARY.md`, `docs/adr/`, API/DB paths, or `undocumented — infer from code`), leaving commented placeholders for environments, auth pointers, and seed rules.
- **Option B — Guided fill (3 concise questions):**
  1. **Environments & `Environment Safety Tier`:** List each environment URL or entry point and assign its mandatory tier (`safe-to-mutate`, `shared-caution`, or `read-only`).
  2. **Auth roles & credential pointers:** List role names and pointer locations (`ENV_VAR` names, `.env.test` key names, or vault paths). Enforce the **No Raw Secrets Rule**: if the user pastes a literal token, password, or secret key, reject it from file output and store only a named pointer placeholder.
  3. **Test data, seed & non-idempotent side-effect constraints:** Record seed/reset commands, fixture constraints, and external side effects (payments, email/SMS, webhooks) that must be mocked or blocked.

Load [templates/context.md](templates/context.md) before preparing the `docs/qa/context.md` draft.

**Completion criterion:** All 4 sections of `docs/qa/context.md` (Environments, Auth Roles, Seed/Side-Effect Constraints, System & Domain Pointers including `Artifact language`) are drafted cleanly with zero raw secrets.

---

## Step 3 — Preview-Before-Write Gate & Non-Destructive Merge

Before creating or modifying any file, load the needed templates and display the exact file-by-file change plan:

- [templates/qa-skills-pointer.md](templates/qa-skills-pointer.md) — read when adding or diff-merging `## QA skills` in the chosen root agent file.
- [templates/bug-tracker.md](templates/bug-tracker.md) — read when creating or additively merging `docs/qa/bug-tracker.md`.
- [templates/test-export.md](templates/test-export.md) — read when creating or additively merging `docs/qa/test-export.md`.
- [templates/context.md](templates/context.md) — read when creating or additively merging `docs/qa/context.md`.

### Idempotent Re-Run Merge Rules

| Target | When Absent | When Already Present (Default Safe Behavior) |
|---|---|---|
| Root agent file (`CLAUDE.md` / `AGENTS.md` / `GEMINI.md`) | Create (only if no root agent file exists) or append `## QA skills` | Diff existing `## QA skills` bullets against [templates/qa-skills-pointer.md](templates/qa-skills-pointer.md); offer to add only missing pointer bullets without altering user sections |
| `docs/qa/*.md` | Create from selected template + Step 1/2 answers | Default to **Keep existing**; offer per-file **Add missing sections only** (preserving custom tables/mappings/notes) or explicit **Overwrite from template** |
| `.gitignore` | Create only if `.qa/` ignore chosen | Append `.qa/` only if `.qa/` ignore chosen and no matching rule already exists |

Show a preview table (`Target Path` | `Planned Action` | `Summary of Changes`) plus the exact diff/content summary, and **wait for explicit user confirmation** before writing.

**Completion criterion:** Full change preview shown and explicit user confirmation received (or adjusted per user feedback).

---

## Step 4 — Apply & Verify

1. Apply only the confirmed file creates, section appends, or additive merges.
2. Verify after writing:
   - Exactly one root agent instruction file contains `## QA skills` (no duplicate sections or unintended root files).
   - Every confirmed `docs/qa/*.md` file exists and contains valid structure, English schema keys/enums, and zero raw secrets.
   - If `.qa/` ignore was chosen, `.gitignore` contains `.qa/` without duplicates.
3. Summarize the created, updated, and preserved files in the user's language, and remind the user that downstream `qa-*` skills also work standalone with zero-config `.qa/` defaults if any optional section is left as a skeleton.
