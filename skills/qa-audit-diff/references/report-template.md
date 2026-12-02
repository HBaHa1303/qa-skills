# Diff Audit Report & Checkpoint Template

## Table of Contents

- [1. Checkpoint YAML Frontmatter & Handoff Summary](#1-checkpoint-yaml-frontmatter--handoff-summary)
- [2. Canonical Report Body (5 Sections)](#2-canonical-report-body-5-sections)
- [3. Bilingual & Redaction Rules](#3-bilingual--redaction-rules)

---

## 1. Checkpoint YAML Frontmatter & Handoff Summary

Use this exact header when persisting `.qa/reports/<slug>-diff-audit.md` (when chaining `.qa/reports/<slug>-*` checkpoints or explicitly requested). Keep `## Handoff Summary` strictly `<= 25` lines so downstream sessions can resume context-light.

```markdown
---
skill: qa-audit-diff
stage: diff-audit
status: <complete | partial | blocked>
target: <PR/branch/commit-range/patch ref>
slug: <kebab-case-slug>
date: <YYYY-MM-DD>
artifact_language: <en | vi>
confidence: <high | medium | low>
upstream_refs: [<optional .qa/reports/... paths>]
skipped_stages: [<optional stage: reason>]
---

## Handoff Summary

- **Diff Risk Posture:** <High-Risk | Medium-Risk | Low-Risk>
- **Key Counts / Verdict:** <N> Tier 1 files, <M> Tier 2 surface-scanned; Findings: <S1: x, S2: y, S3: z, S4: w>; Test gaps: <count>
- **Confirmed IDs:** <RISK-01, RISK-02, ... or None>
- **Open Assumptions / Blockers:** <Opaque edges, Diff-Only Mode limits, or None>
- **Next Recommended Stage:** <(user-only: /qa-plan-tests) | (user-only: /qa-design-tests) | qa-audit-codebase (for Opaque module) | fix before merge>
```

---

## 2. Canonical Report Body (5 Sections)

Present these 5 sections in chat (and after `## Handoff Summary` when writing `.qa/reports/<slug>-diff-audit.md`):

```markdown
## 1. Diff Scope & Risk Summary

- **Resolved Target:** `<exact PR / commit range / branch vs. base / working tree / pasted patch>`
- **Mode & Triage:** `<diff-repo | diff-only>` — `<N>` files, `<L>` changed lines (`<Standard | Large-Diff Risk Triage active>`)
- **Tier 1 (Deep Audit):** `<file list or "All changed files">`
- **Tier 2 (Surface Scan):** `<file list logged in Blind Spots or "None">`
- **Diff Risk Posture:** **`<High-Risk | Medium-Risk | Low-Risk>`** — <1–2 sentence rationale tied to highest-severity findings and Blast Radius>

## 2. Outward Blast Radius

- **1-Hop Callers & Consumers:**
  - `<caller/consumer symbol or route>` (`<file:line>`) — `<how the diff affects it>` [`<Confirmed-in-Code | Inferred-from-Pattern | Opaque>`]
- **Shared State, Tables, Caches & Events:**
  - `<table / cache / queue / event>` (`<file:line>`) — `<downstream consumer impact>` [`<Confirmed-in-Code | Inferred-from-Pattern | Opaque>`]
- **Sibling-Pattern Sweep:**
  - `<sibling endpoint/handler>` (`<file:line>`) — `<consistent | missing newly added guard / diverges from fix>` [`<Confirmed-in-Code | Inferred-from-Pattern | Opaque>`]

## 3. 10-Class Failure Mode Findings

| ID | Failure Mode | Location | Evidence Tag | Severity | Failure Scenario & Blast Radius |
|---|---|---|---|---|---|
| `RISK-01` | `<Canonical 10-class name>` | `<file:line>` | `<Confirmed-in-Code \| Inferred-from-Pattern \| Opaque>` | `<S1-Blocker \| S2-Critical \| S3-Major \| S4-Minor>` | `<Concrete failure scenario and affected callers/data>` |

*(If no findings exist for a class, note checked classes concisely below the table so coverage of all 10 classes is explicit.)*

## 4. Diff Test-Gap & Must-Verify Before Merge

### Test-Gap Signals
- `<Missing unit/integration/contract test for Tier 1 change, untouched 1-hop consumer, or False-Confidence Test cue>` (`<file:line>`)

### Must-Verify Before Merge
1. **`[S1/S2 — P0]`** `<Actionable verification or fix before merge>` (`<file:line>` / `<RISK-*>`)
2. **`[S3 — P1]`** `<Sibling check, test addition, or Opaque runtime/DB verification>`

## 5. Blind Spots

- **Tier 2 Surface-Scanned Files:** `<explicit list or count by category>`
- **Opaque Dynamic Edges / External Systems:** `<dynamic dispatch, DB triggers, third-party webhooks, env flags>`
- **Repo / Runtime Visibility Limits:** `<e.g., "Diff-Only Mode: no repo access for 1-hop caller or sibling-pattern sweep", or "DB schema / live runtime state not executed">`
```

---

## 3. Bilingual & Redaction Rules

- **Canonical English invariants:** Keep YAML frontmatter keys/enums, the 5 numbered section headings, `RISK-*` IDs, `Failure Mode` class names, evidence tags (`Confirmed-in-Code`, `Inferred-from-Pattern`, `Opaque`), `Severity` values (`S1-Blocker`–`S4-Minor`), and `Diff Risk Posture` (`High-Risk` | `Medium-Risk` | `Low-Risk`) in **English**.
- **Localized narrative:** Write failure scenarios, verification steps, and `Blind Spots` explanations in the user's prompt language (English or Vietnamese), or in `Artifact language` from `docs/qa/context.md` when persisting `.qa/reports/<slug>-diff-audit.md`.
- **No Raw Secrets Rule:** Never print secret literals discovered in a diff or config; replace values with `<REDACTED>` and cite only `file:line` and variable/key name.
