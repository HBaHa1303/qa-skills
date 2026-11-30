# Bug Tracker Adapter

> Configure **either** Reference-First Inheritance (when `docs/agents/issue-tracker.md` exists) **or** Standalone Adapter mode (when `docs/agents/issue-tracker.md` is absent). Remove unused placeholder notes after customizing.

## Mode & Target

- **Adapter Mode:** `<reference-first | standalone>`
- **Tracker:** `<GitHub | GitLab | Jira | Linear | Local Markdown>`
- **Project / Repo / Team:** `<owner/repo | PROJECT_KEY | TEAM_KEY | .qa/bugs/>`
- **Tooling:** `<gh | glab | Jira MCP / acli / jira | Linear MCP / linear | Local Markdown>`
- **Base Reference (Reference-first only):** `docs/agents/issue-tracker.md` (and `docs/agents/triage-labels.md` if present)
- **Offline / Unavailable Fallback:** `.qa/bugs/BUG-NNN-<slug>.md`

## Canonical Operations

<!-- If Adapter Mode is reference-first, inherit base CLI commands from docs/agents/issue-tracker.md and record only QA-specific deltas below. If standalone, fill the exact commands or MCP actions for the selected tracker. -->

- **Search / Dedup:** `<command or MCP action to search open and recent closed records by module/keywords before filing>`
- **Read:** `<command or MCP action to inspect record details and comments>`
- **Create:** `<command or MCP action to create a Defect record; prepend QA Triage Metadata quote-header for unmapped fields>`
- **Comment / Evidence:** `<command or MCP action to attach deterministic Repro evidence or verification updates>`
- **Triage / Label:** `<command or MCP action to update Severity/Priority/QA State labels without creating new repo labels>`

## QA Severity, Priority & State Mapping

Never auto-create labels that do not already exist in the tracker. Leave unmapped cells as `unmapped (quote-header)` to emit the `QA Triage Metadata` fallback block in the report body.

### Severity (`GLOSSARY.md` / `ADR-0001`)

| Canonical Value | Native Tracker Label / Field | Notes |
|---|---|---|
| `S1-Blocker` | `unmapped (quote-header)` | Production outage, data loss, or release blocker |
| `S2-Critical` | `unmapped (quote-header)` | Major workflow broken without viable workaround |
| `S3-Major` | `unmapped (quote-header)` | Significant defect with workaround available |
| `S4-Minor` | `unmapped (quote-header)` | Low-impact or cosmetic deviation |

### Priority (`GLOSSARY.md` / `ADR-0001`)

| Canonical Value | Native Tracker Label / Field | Notes |
|---|---|---|
| `P0-Immediate` | `unmapped (quote-header)` | Fix immediately / hotfix |
| `P1-High` | `unmapped (quote-header)` | Fix before current release |
| `P2-Normal` | `unmapped (quote-header)` | Schedule in normal sprint backlog |
| `P3-Low` | `unmapped (quote-header)` | Defer / nice-to-have |

### QA Triage States

| Canonical State | Native Tracker Label / Field | Meaning |
|---|---|---|
| `needs-repro` | `unmapped (quote-header)` | Needs deterministic `Repro` or environment evidence |
| `confirmed` | `unmapped (quote-header)` | `Repro` verified against a `Test Oracle` |
| `ready-for-dev` | `unmapped (quote-header)` | Root cause/evidence sufficient for fix |
| `duplicate` | `unmapped (quote-header)` | Duplicates an existing tracker record |
| `wontfix` | `unmapped (quote-header)` | Accepted risk or out-of-scope behavior |

## Unmapped Metadata Quote-Header Fallback

Whenever one or more canonical QA attributes are `unmapped (quote-header)`, prepend this block at the top of the tracker body:

```markdown
> **QA Triage Metadata**
> - **Severity:** <S1-Blocker | S2-Critical | S3-Major | S4-Minor>
> - **Priority:** <P0-Immediate | P1-High | P2-Normal | P3-Low>
> - **QA State:** <needs-repro | confirmed | ready-for-dev | duplicate | wontfix>
> - **Failure Mode:** <10-class Failure Mode from GLOSSARY.md>
```
