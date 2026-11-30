# Bug Tracker Presets & Adapter Reference

## Table of Contents

- [1. Canonical QA Triage Scales & Quote-Header Fallback](#1-canonical-qa-triage-scales--quote-header-fallback)
- [2. Reference-First Inheritance (`docs/agents/issue-tracker.md`)](#2-reference-first-inheritance-docsagentsissue-trackermd)
- [3. GitHub Issues (`gh` CLI)](#3-github-issues-gh-cli)
- [4. GitLab Issues (`glab` CLI)](#4-gitlab-issues-glab-cli)
- [5. Jira (`MCP` / `acli` / `jira` CLI)](#5-jira-mcp--acli--jira-cli)
- [6. Linear (`MCP` / `linear` CLI)](#6-linear-mcp--linear-cli)
- [7. Local Markdown (`.qa/bugs/BUG-NNN-<slug>.md`)](#7-local-markdown-qabugsbug-nnn-slugmd)

---

## 1. Canonical QA Triage Scales & Quote-Header Fallback

All `qa-skills` classify findings internally using the canonical vocabulary from `GLOSSARY.md` and `ADR-0001`:

- **Severity:** `S1-Blocker`, `S2-Critical`, `S3-Major`, `S4-Minor`
- **Priority:** `P0-Immediate`, `P1-High`, `P2-Normal`, `P3-Low`
- **QA Triage States:** `needs-repro`, `confirmed`, `ready-for-dev`, `duplicate`, `wontfix`

### Label Mapping & Unmapped Fallback Rule

1. Map canonical values to existing native tracker labels or custom fields in `docs/qa/bug-tracker.md`.
2. **Never auto-create missing labels** in an external tracker.
3. Whenever any `Severity`, `Priority`, `QA Triage State`, or `Failure Mode` has no mapped native label/field, emit this structured quote-header block at the very top of the tracker body:

```markdown
> **QA Triage Metadata**
> - **Severity:** S2-Critical
> - **Priority:** P1-High
> - **QA State:** confirmed
> - **Failure Mode:** Broken State Transition
```

---

## 2. Reference-First Inheritance (`docs/agents/issue-tracker.md`)

Use this pattern in `docs/qa/bug-tracker.md` when `docs/agents/issue-tracker.md` (and optionally `docs/agents/triage-labels.md`) already exists in the repository. Inherit base CLI commands and repository resolution from `docs/agents/issue-tracker.md` instead of duplicating them:

```markdown
## Inheritance

- **Mode:** Reference-first (inherits base tracker CLI, repo slug, and general issue conventions from `docs/agents/issue-tracker.md`)
- **Base Triage Labels:** Inherits general workflow labels from `docs/agents/triage-labels.md` (if present); QA-specific severity/priority/state mappings live below.
- **Fallback Store:** `.qa/bugs/BUG-NNN-<slug>.md` (used when offline, unauthenticated, or when user chooses local-only filing)

## QA-Specific Operations & Deltas

- **Search / Dedup:** Reuse the list/search command from `docs/agents/issue-tracker.md` filtered by module keywords and open state (plus recent closed duplicates) before creating a new record.
- **Read:** Reuse the read command from `docs/agents/issue-tracker.md` (including comments/evidence).
- **Create:** Reuse the create command from `docs/agents/issue-tracker.md`, prepending the `QA Triage Metadata` quote-header for any unmapped QA fields.
- **Comment / Evidence:** Reuse the comment command from `docs/agents/issue-tracker.md` to attach minimal deterministic `Repro` evidence or verification results.
- **Triage / Label:** Apply mapped labels from the table below; never auto-create missing repository labels.
```

---

## 3. GitHub Issues (`gh` CLI)

- **Tooling:** `gh` CLI (`gh auth status` to verify auth; `git remote -v` resolves `<owner>/<repo>` automatically).
- **Search / Dedup:**
  ```bash
  gh issue list --state all --search "<keywords>" --limit 20 --json number,title,state,labels,url
  ```
- **Read:**
  ```bash
  gh issue view <number> --comments
  ```
- **Create:**
  ```bash
  gh issue create --title "<title>" --body-file <path-to-body.md> --label "<mapped-labels>"
  ```
- **Comment / Evidence:**
  ```bash
  gh issue comment <number> --body-file <path-to-comment.md>
  ```
- **Triage / Label:**
  ```bash
  gh issue edit <number> --add-label "<label>" --remove-label "<old-label>"
  ```
- **Default Label Mapping Template:**
  - `S1-Blocker` -> *(unmapped -> quote-header)* or repo label e.g. `severity:blocker`
  - `S2-Critical` -> *(unmapped -> quote-header)* or `severity:critical`
  - `S3-Major` -> *(unmapped -> quote-header)* or `severity:major`
  - `S4-Minor` -> *(unmapped -> quote-header)* or `severity:minor`
  - `P0-Immediate`..`P3-Low` -> mapped priority labels or quote-header
  - `needs-repro`, `confirmed`, `ready-for-dev`, `duplicate`, `wontfix` -> mapped labels or quote-header

---

## 4. GitLab Issues (`glab` CLI)

- **Tooling:** `glab` CLI (`glab auth status` to verify auth; `git remote -v` resolves project).
- **Search / Dedup:**
  ```bash
  glab issue list --all --search "<keywords>" --per-page 20
  ```
- **Read:**
  ```bash
  glab issue view <number> --comments
  ```
- **Create:**
  ```bash
  glab issue create --title "<title>" --description "$(cat <path-to-body.md>)" --label "<mapped-labels>"
  ```
- **Comment / Evidence:**
  ```bash
  glab issue note <number> --message "$(cat <path-to-comment.md>)"
  ```
- **Triage / Label:**
  ```bash
  glab issue update <number> --label "<label>" --unlabel "<old-label>"
  ```
- **Default Label Mapping Template:** Map `S1`–`S4`, `P0`–`P3`, and QA triage states to existing GitLab scoped/unscoped labels (e.g., `severity::blocker`), or leave unmapped to trigger the `QA Triage Metadata` quote-header.

---

## 5. Jira (`MCP` / `acli` / `jira` CLI)

- **Tooling Detection Order:**
  1. Jira MCP server tools (if available in the active session)
  2. Atlassian CLI (`acli jira ...`) or `jira` CLI (`jira issue ...`)
  3. **Fallback:** If neither MCP nor CLI is authenticated/available, write to **Local Markdown** (`.qa/bugs/BUG-NNN-<slug>.md`) and note `pending-jira-sync` in frontmatter.
- **Required Adapter Fields:** `project_key` (e.g., `PROJ`), `issue_type` (default `Bug`).
- **Search / Dedup (CLI examples / JQL):**
  ```bash
  # JQL query (via MCP or CLI)
  project = <PROJECT_KEY> AND text ~ "<keywords>" ORDER BY updated DESC
  ```
- **Read:**
  ```bash
  jira issue view <ISSUE-KEY>
  # or via acli / Jira MCP get-issue
  ```
- **Create:**
  ```bash
  jira issue create -p <PROJECT_KEY> -t Bug -s "<title>" -b "<body-markdown>" --priority "<mapped-priority>" --label "<mapped-labels>"
  ```
- **Comment / Evidence:**
  ```bash
  jira issue comment add <ISSUE-KEY> "<comment-body>"
  ```
- **Triage / Label:**
  - Map `P0-Immediate` -> `Highest`, `P1-High` -> `High`, `P2-Normal` -> `Medium`, `P3-Low` -> `Low` (adjust to project's Jira priority scheme).
  - Map `S1-Blocker`..`S4-Minor` to Jira custom `Severity` field or labels; place any unmapped fields in the `QA Triage Metadata` quote-header.

---

## 6. Linear (`MCP` / `linear` CLI)

- **Tooling Detection Order:**
  1. Linear MCP server tools (if available in the active session)
  2. `linear` CLI (if installed and authenticated)
  3. **Fallback:** If neither MCP nor CLI is available, write to **Local Markdown** (`.qa/bugs/BUG-NNN-<slug>.md`) and note `pending-linear-sync` in frontmatter.
- **Required Adapter Fields:** `team_key` (e.g., `ENG`).
- **Canonical Operations (MCP / CLI):**
  - **Search / Dedup:** Search team issues by `<keywords>` across open and recently closed states.
  - **Read:** Fetch issue `<TEAM-123>` with comments and labels.
  - **Create:** Create issue in `team_key` with mapped `priority` integer (`1` Urgent -> `P0-Immediate`, `2` High -> `P1-High`, `3` Medium -> `P2-Normal`, `4` Low -> `P3-Low`), mapped labels, and `QA Triage Metadata` quote-header for unmapped QA fields.
  - **Comment / Evidence:** Append comment to `<TEAM-123>`.
  - **Triage / Label:** Update `priority`, `state`, or existing `labels` via MCP/CLI without creating unapproved labels.

---

## 7. Local Markdown (`.qa/bugs/BUG-NNN-<slug>.md`)

Zero-dependency standalone store under `.qa/bugs/`.

- **ID & Filename Convention:** Next zero-padded sequence `BUG-001-<kebab-slug>.md`, `BUG-002-<kebab-slug>.md`, etc.
- **Search / Dedup:** Scan `.qa/bugs/*.md` titles, `module`, and `status` frontmatter before creating a new file.
- **Read / Comment / Triage:** Read and edit the Markdown file directly; append dated evidence updates under `## Evidence & Triage Log` and update YAML frontmatter fields.
- **Canonical Frontmatter Schema:**
  ```yaml
  ---
  id: BUG-001
  title: "<concise defect title>"
  severity: S2-Critical
  priority: P1-High
  qa_state: confirmed
  failure_mode: Broken State Transition
  module: "<affected module or area>"
  status: open
  created_at: YYYY-MM-DD
  ---
  ```
