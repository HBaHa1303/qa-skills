# Tracker Adapters, Payload Templates, and Retest Checklist

## Table of Contents

- [1. Tracker Adapter Resolution Order](#1-tracker-adapter-resolution-order)
- [2. Cross-Tracker Command & Operation Matrix](#2-cross-tracker-command--operation-matrix)
- [3. Canonical `QA Triage Metadata` Quote-Header & Label Rule](#3-canonical-qa-triage-metadata-quote-header--label-rule)
- [4. Defect Payload & Local Markdown Schema (`.qa/bugs/BUG-NNN-<slug>.md`)](#4-defect-payload--local-markdown-schema-qabugsbug-nnn-slugmd)
- [5. 4-Block Fix-Verification & Regression Retest Checklist](#5-4-block-fix-verification--regression-retest-checklist)
- [6. No Raw Secrets Redaction Checklist](#6-no-raw-secrets-redaction-checklist)

---

## 1. Tracker Adapter Resolution Order

Resolve the target tracker in strict order during Step 0:

1. **`docs/qa/bug-tracker.md` present (Standalone):** Use the configured tracker, commands/MCP actions, and label mappings directly.
2. **`docs/qa/bug-tracker.md` present (Reference-first):** Inherit base CLI commands and repository resolution from `docs/agents/issue-tracker.md` (plus dev-routing context from `docs/agents/triage-labels.md`), and apply QA deltas and label mappings from `docs/qa/bug-tracker.md`.
3. **`docs/qa/bug-tracker.md` absent, `docs/agents/issue-tracker.md` present:** Use `docs/agents/issue-tracker.md` **read-only** for dedup search and reading records. Before any external write (create, comment, label, close), ask the user explicitly whether to write to that tracker or fall back to `.qa/bugs/BUG-NNN-<slug>.md`.
4. **Neither present, external CLI/MCP unavailable/unauthenticated, or user chooses local-only:** Use **Local Markdown** under `.qa/bugs/BUG-NNN-<slug>.md`. If created as an offline fallback for an unavailable configured tracker, add `pending_sync: <tracker>` in YAML frontmatter.

---

## 2. Cross-Tracker Command & Operation Matrix

Always run `Search / Dedup` across open and recently closed records before creating or confirming a record. Execute external writes **only after** displaying the full payload preview and receiving explicit human confirmation.

| Operation | GitHub (`gh`) | GitLab (`glab`) | Jira (`MCP` / `acli` / `jira`) | Linear (`MCP` / `linear`) | Local Markdown (`.qa/bugs/`) |
|---|---|---|---|---|---|
| **Search / Dedup** | `gh issue list --state all --search "<keywords>" --limit 20 --json number,title,state,labels,url` | `glab issue list --all --search "<keywords>" --per-page 20` | JQL: `project = <KEY> AND text ~ "<keywords>" ORDER BY updated DESC` | Search team `<KEY>` open + recent closed by keywords | Scan `.qa/bugs/*.md` titles, `module`, `failure_mode`, `status` |
| **Read** | `gh issue view <n> --comments` | `glab issue view <n> --comments` | `jira issue view <KEY>` or Jira MCP get | Fetch `<TEAM-123>` + comments + labels | Read `.qa/bugs/BUG-NNN-<slug>.md` |
| **Create** | `gh issue create --title "..." --body-file <file> [--label "..."]` | `glab issue create --title "..." --description "$(cat <file>)" [--label "..."]` | Jira MCP create or `jira issue create -p <KEY> -t Bug -s "..." -b "..."` | Linear MCP create in `<team_key>` with mapped priority integer (`1`–`4`) | Write next zero-padded `.qa/bugs/BUG-NNN-<slug>.md` |
| **Comment** | `gh issue comment <n> --body-file <file>` | `glab issue note <n> --message "$(cat <file>)"` | Jira MCP comment or `jira issue comment add <KEY> "..."` | Linear MCP comment on `<TEAM-123>` | Append dated entry under `## Evidence & Triage Log` |
| **Triage / Label** | `gh issue edit <n> --add-label "..." --remove-label "..."` | `glab issue update <n> --label "..." --unlabel "..."` | Update existing mapped labels / priority / status | Update existing mapped labels / priority / state | Update YAML frontmatter fields |
| **Close / Reopen** | `gh issue close <n> --comment "..."` / `gh issue reopen <n>` | `glab issue close <n>` / `glab issue reopen <n>` | Transition status via Jira MCP / CLI | Transition state via Linear MCP / CLI | Update `status: closed` (or `open`) + log entry |

---

## 3. Canonical `QA Triage Metadata` Quote-Header & Label Rule

- **Never auto-create repository/tracker labels.** Apply native labels only when explicitly mapped in `docs/qa/bug-tracker.md` (or verified to already exist in the tracker).
- Whenever one or more of `Severity`, `Priority`, `QA State`, or `Failure Mode` is `unmapped (quote-header)` (or no mapping table exists), prepend this exact quote-header block at line 1 of the issue body (and at the top of the Markdown body below YAML frontmatter in `.qa/bugs/BUG-NNN-<slug>.md`):

```markdown
> **QA Triage Metadata**
> - **Severity:** <S1-Blocker | S2-Critical | S3-Major | S4-Minor>
> - **Priority:** <P0-Immediate | P1-High | P2-Normal | P3-Low>
> - **QA State:** <needs-repro | confirmed | ready-for-dev | duplicate | wontfix>
> - **Failure Mode:** <10-class Failure Mode from GLOSSARY.md>
```

If marking `duplicate` or `wontfix`, add one concise metadata bullet inside the quote-header when unmapped:
- `> - **Duplicate Of:** #<id> | BUG-NNN` (for `duplicate`)
- `> - **Residual Risk:** <concise accepted risk summary>` (for `wontfix`)

---

## 4. Defect Payload & Local Markdown Schema (`.qa/bugs/BUG-NNN-<slug>.md`)

### Local Markdown Frontmatter

Determine `<NNN>` by scanning existing `.qa/bugs/BUG-*.md` files and incrementing the highest integer (`BUG-001`, `BUG-002`, ...). Use kebab-case for `<slug>`.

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
duplicate_of: null
pending_sync: null
---
```

### Canonical Defect Body Template

Use `Artifact language` from `docs/qa/context.md` (or user prompt language if unset) for descriptive prose while keeping section headers, schema keys, and enum codes in English:

```markdown
> **QA Triage Metadata**
> - **Severity:** <S1-Blocker | S2-Critical | S3-Major | S4-Minor>
> - **Priority:** <P0-Immediate | P1-High | P2-Normal | P3-Low>
> - **QA State:** <needs-repro | confirmed | ready-for-dev | duplicate | wontfix>
> - **Failure Mode:** <10-class Failure Mode>

## Summary
<1-3 sentences stating the observed deviation and user/system consequence.>

## Deterministic Repro
- **Environment & Safety Tier:** <env name / URL / build or commit> (`<safe-to-mutate | shared-caution | read-only>`)
- **Preconditions:** <role, seed data, feature flags, initial entity state>
- **Steps / Command:**
  1. <exact minimal step or executable command>
  2. <step 2>
- **Reproducibility:** <Always (Deterministic) | Intermittent (Flaky — X/N runs) | Needs Repro>

## Multi-Layer Test Oracle
- **Actual:** <UI/API response, persisted DB/queue/event state, logs>
- **Expected:** <expected UI/API output, persisted state, side-effect invariant>

## Blast Radius & Root-Cause Pointers
- **Affected Files / Endpoints:** <paths or "Black-box / unknown">
- **Suspect Siblings:** <related callers/endpoints sharing the pattern, or "None checked">

## Redacted Evidence
<Sanitized HTTP snippets, log lines, DB state, or screenshot/HAR references with zero raw secrets.>

## Evidence & Triage Log
- YYYY-MM-DD: Initial filing / triage (`<qa_state>`).
```

---

## 5. 4-Block Fix-Verification & Regression Retest Checklist

Use this structure in Mode 3 (Verify Fix & Retest), adapting prose to `Artifact language` / prompt language while keeping block headings and final verdict tokens in English:

```markdown
## Fix-Verification & Regression Retest Checklist
- **Record:** <tracker ID / BUG-NNN>
- **Target Build / Commit:** <SHA, tag, or deploy version>
- **Environment & Safety Tier:** <env> (`<safe-to-mutate | shared-caution | read-only>`)

### 1. Original Repro & Multi-Layer Test Oracle
- [ ] Re-executed exact original `Repro` on target build
- [ ] Verified UI/API response matches expected `Test Oracle`
- [ ] Verified persisted DB/queue/event state matches expected `Test Oracle`
- **Observation:** <concise pass/fail evidence>

### 2. Boundary & Negative Variants
- [ ] Tested boundary thresholds (min/max/zero/empty/null/unicode) around the fix
- [ ] Tested negative/unauthorized/malformed inputs and idempotency/retry paths
- **Observation:** <variants tested and outcomes>

### 3. Blast Radius & Sibling-Defect Checks
- [ ] Checked callers, sibling endpoints, and `Suspect Siblings` for the same `Failure Mode`
- [ ] Verified no unintended `Cross-Module Side Effect` on adjacent workflows
- **Observation:** <siblings checked and outcomes>

### 4. Post-Fix State, Log & Rollback Cleanliness
- [ ] Confirmed zero new server/console errors, warnings, or stuck background jobs
- [ ] Verified migration/compatibility/rollback safety (if schema or config changed) and cleaned test fixtures
- **Observation:** <logs/state/cleanup summary>

### Verification Verdict
- **Result:** `Verified-Fixed` | `Reopen` | `Blocked`
- **Next Action:** <Close record | Reopen with failure evidence | Wait on missing prerequisite>
```

---

## 6. No Raw Secrets Redaction Checklist

Before displaying any preview or writing to any tracker/file, scrub all payloads against this checklist:

- Replace bearer tokens, JWTs, API keys, OAuth secrets, and session cookies (`Cookie`, `Set-Cookie`, `Authorization`) with `[REDACTED]`.
- Replace database connection string credentials (`postgres://user:pass@...`), webhook signing secrets, and private keys (`-----BEGIN ... PRIVATE KEY-----`) with `[REDACTED]`.
- Replace personal emails, phone numbers, national IDs, or payment tokens from production-like logs with synthetic placeholders (`user-a@example.test`, `[REDACTED_PII]`).
- Reference credentials only by pointer names from `docs/qa/context.md` (e.g., `ENV: TEST_ADMIN_TOKEN` or `.env.test` key name); never read `.env` files.
