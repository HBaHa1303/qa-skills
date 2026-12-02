# Release Gate Report & Checkpoint Templates

## Table of Contents

- [1. Checkpoint YAML Frontmatter & Handoff Summary](#1-checkpoint-yaml-frontmatter--handoff-summary)
- [2. Step A — Draft Gate Summary Template (Pause for Human Confirmation)](#2-step-a--draft-gate-summary-template-pause-for-human-confirmation)
- [3. Step B — Final Release Gate Report Template](#3-step-b--final-release-gate-report-template)
- [4. Bilingual & Redaction Rules](#4-bilingual--redaction-rules)

---

## 1. Checkpoint YAML Frontmatter & `## Handoff Summary`

Use this exact header when persisting `.qa/reports/<slug>-release-gate.md` (when chaining `.qa/reports/<slug>-*` checkpoints or explicitly requested by the user). Keep `## Handoff Summary` strictly **`<= 25` lines**.

```markdown
---
skill: qa-release-gate
stage: release-gate
status: <complete | partial | blocked>
target: <release tag / branch / PR / slug ref>
slug: <kebab-case-slug>
date: <YYYY-MM-DD>
artifact_language: <en | vi>
confidence: <high | medium | low>
upstream_refs:
  - <.qa/reports/...>
skipped_stages:
  - <stage-name>
---

## Handoff Summary

- **Release Gate Verdict:** <Go | Conditional-Go | No-Go>
- **Key Counts / Verdict:** Open S1/P0: <n>, Open S2: <n>, Open S3/S4: <n>, Confirmed Waivers: <n>, Unverified Areas: <n>
- **Confirmed IDs:** <WVR-01, ... or None>
- **Open Assumptions / Blockers:** <Hard blockers, unverified pillars, or None>
- **Next Recommended Stage:** <Ship release | Fix S1/P0 & re-run (user-only: /qa-release-gate) | Track WVR-* follow-ups | Run qa-audit-diff / qa-audit-coverage>
```

---

## 2. Step A — Draft Gate Summary Template (Pause for Human Confirmation)

Present this **Draft Gate Summary** first and **wait for explicit human confirmation** before emitting the Final `Release Gate` Report:

```markdown
# Draft Gate Summary — `<target>` (`<slug>`)

- **Proposed Verdict:** **`<Go | Conditional-Go | No-Go>`** *(Draft — awaiting human confirmation)*
- **Evidence Sources:** `<.qa/reports/<slug>-diff-audit.md | inline diff check | Absent (Unverified)>`, `<.qa/reports/<slug>-coverage-audit.md | inline coverage check | Absent (Unverified)>`, `<.qa/reports/<slug>-defect-scan.md | tracker scan | Absent (Unverified)>`

## 1. Release Criteria Matrix

| Criterion | Status (`Pass` / `Fail` / `Waived` / `Unverified`) | Evidence Summary |
|---|---|---|
| Open `S1-Blocker` / `P0-Immediate` `Defect`s | `<Pass \| Fail>` | `<count + IDs>` |
| Open `S2-Critical` / `S3-Major` `Defect`s | `<Pass \| Waived \| Fail>` | `<count + IDs>` |
| `P0` / `Auth & Permission Leak` / Data Integrity Coverage | `<Pass \| Fail \| Unverified>` | `<coverage verdict & critical gaps>` |
| Diff `Blast Radius` & `Opaque` `Blind Spots` | `<Pass \| Waived \| Fail \| Unverified>` | `<Diff Risk Posture & key risks>` |
| Migration & Rollback Readiness | `<Pass \| Fail \| Unverified>` | `<rollback script / feature flag status>` |
| Critical Test Execution (`P0`/`P1`) | `<Pass \| Fail \| Unverified>` | `<suite run summary>` |

## 2. Hard Blockers (`No-Go` Drivers) & Open `Defect`s

| Ref | `Severity` | `Priority` | Summary & `Blast Radius` | Required Action |
|---|---|---|---|---|
| `<#ID / BUG-NNN>` | `<S1-Blocker \| S2-Critical \| ...>` | `<P0-Immediate \| ...>` | `<1-line consequence>` | `<Fix before release / Justified downgrade / 7-field Waiver>` |

## 3. Pending 7-Field `Waiver`s (Complete & Confirm Before `Conditional-Go`)

| Waiver ID | Item / Defect Ref | Risk Description | Mitigation / Workaround | Follow-up Ticket & Target Deadline | Approver (Human Owner) | Confirmed (Yes/No) |
|---|---|---|---|---|---|---|
| `WVR-01` | `<#ID / GAP-01 / Unverified area>` | `<concrete risk>` | `<mitigation/flag/workaround>` | `<TICKET-123 — YYYY-MM-DD>` | `<Needs named human owner>` | `No (Pending)` |

## 4. Missing Context & Confirmation Questions

1. `<Confirm or complete missing Approver (Human Owner), Follow-up Ticket & Target Deadline, and Confirmed: Yes/No for WVR-01...>`
2. `<Confirm operational context for any Unverified or migration/rollback item (or confirm running qa-audit-diff / qa-audit-coverage in fresh sessions)>`
3. `<If any S1-Blocker / P0-Immediate exists: confirm fixing before release (No-Go) or provide technical justification for Severity downgrade via (user-only: /qa-triage-defect)>`
```

---

## 3. Step B — Final `Release Gate` Report Template

Emit this **Final Release Gate Report** only after Step A receives explicit human confirmation (and persist below `## Handoff Summary` in `.qa/reports/<slug>-release-gate.md` when chaining checkpoints or requested):

```markdown
# Final Release Gate Report — `<target>` (`<slug>`)

## 1. Executive Verdict

- **Final `Release Gate` Verdict:** **`<Go | Conditional-Go | No-Go>`**
- **Release Target / Ref:** `<tag / branch / PR / build>`
- **Decision Date:** `<YYYY-MM-DD>`
- **Human Decision Owner:** `<named human approver(s)>`
- **Rationale:** `<2–3 sentences tying verdict strictly to verified evidence, hard-blocker status, and confirmed waivers>`

## 2. Final Criteria Matrix

| Criterion | Final Status | Evidence / Waiver Ref |
|---|---|---|
| Open `S1-Blocker` / `P0-Immediate` `Defect`s | `<Pass \| Fail>` | `<0 open or list blockers>` |
| Open `S2-Critical` / `S3-Major` `Defect`s | `<Pass \| Waived \| Fail>` | `<WVR-* or blocker ref>` |
| `P0` / `Auth & Permission Leak` / Data Integrity Coverage | `<Pass \| Fail \| Unverified>` | `<coverage audit ref>` |
| Diff `Blast Radius` & Rollback Readiness | `<Pass \| Waived \| Fail \| Unverified>` | `<diff audit / rollback ref>` |
| Critical Test Execution (`P0`/`P1`) | `<Pass \| Waived \| Fail \| Unverified>` | `<test run ref>` |

## 3. Open `Defect` & Residual Risk Register

- **Unresolved Blockers:** `<None | list S1/P0 or unwaived S2/S3>`
- **Accepted `wontfix` / `S4-Minor` Residual Risks:** `<None | concise list>`

## 4. Confirmed 7-Field `Waiver` Register

| Waiver ID | Item / Defect Ref | Risk Description | Mitigation / Workaround | Follow-up Ticket & Target Deadline | Approver (Human Owner) | Confirmed (Yes/No) |
|---|---|---|---|---|---|---|
| `WVR-01` | `<ref>` | `<risk>` | `<mitigation>` | `<TICKET-123 — YYYY-MM-DD>` | `<Named Human>` | `Yes` |

*(If no waivers apply, state `None — clean Go or No-Go without active waivers.`)*

## 5. `Unverified` Areas & Next Actions

- **`Unverified` Areas:** `<None | explicit list with recommendation to run qa-audit-diff / qa-audit-coverage in fresh sessions>`
- **Next Actions:** `<Ship / Fix blockers & re-gate / Execute follow-up tickets by deadline>`
```

---

## 4. Bilingual & Redaction Rules

- **Canonical English invariants:** Keep YAML checkpoint keys/enums, report headings, 7-field `Waiver` column names, `GLOSSARY.md` terms, `Severity`/`Priority` codes (`S1-Blocker`–`S4-Minor`, `P0-Immediate`–`P3-Low`), `Unverified`, and `Release Gate` verdicts (`Go`, `Conditional-Go`, `No-Go`) in **English**.
- **Localized narrative:** Write risk summaries, mitigation notes, confirmation questions, and rationale in the user's prompt language (**English or Vietnamese**), or honor `Artifact language` in `docs/qa/context.md` when persisting `.qa/reports/<slug>-release-gate.md`.
- **No Raw Secrets Rule:** Mask any accidental secret literal as `<REDACTED>` and cite only `file:line` and variable/pointer name.
