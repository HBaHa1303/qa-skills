# Spec Interrogation Report Template

## Table of Contents

- [1. File Location, Slug & Language Rules](#1-file-location-slug--language-rules)
- [2. Checkpoint YAML Frontmatter & Handoff Summary (Saved Reports)](#2-checkpoint-yaml-frontmatter--handoff-summary-saved-reports)
- [3. Five-Section Spec Interrogation Report Skeleton](#3-five-section-spec-interrogation-report-skeleton)

---

## 1. File Location, Slug & Language Rules

- **Chat-first default:** Render the 5-section report directly in chat.
- **Checkpoint persistence:** Save to `.qa/reports/<slug>-spec-interrogation.md` when invoked by an orchestrator (`qa-cycle-feature`) or explicitly requested by the user.
- **Slug format:** Kebab-case (`^[a-z0-9-]+$`) derived from the ticket ID, feature name, or spec title (for example, `checkout-coupons` or `feat-142-refunds`).
- **Language contract:**
  - Keep YAML keys, report section headings, traceability IDs (`AC-*`, `AMB-*`, `ASM-*`, `RISK-*`), `Failure Mode` names, and schema tags (`Spec-Only`, `Code-Assisted`, `Unverified-in-Spec`, `[UI/API]`, `[DB/State]`, `[Side-Effects]`, `[ASSUMPTION - NEEDS SIGN-OFF]`) in **English**.
  - Write descriptive prose in `Artifact language` from `docs/qa/context.md` if present, otherwise matching the user's prompt language (English or Vietnamese).

---

## 2. Checkpoint YAML Frontmatter & Handoff Summary (Saved Reports)

Include this YAML frontmatter and `## Handoff Summary` (`<= 25` lines) at the top of `.qa/reports/<slug>-spec-interrogation.md`:

```yaml
---
skill: qa-interrogate-spec
stage: spec-interrogation
status: completed # completed | blocked
mode: spec-only # spec-only | code-assisted
target: "<ticket/PRD/UI ref>"
slug: "<kebab-case-slug>"
date: YYYY-MM-DD
artifact_language: en # en | vi | ...
confidence: medium # high | medium | partial
upstream_refs: []
skipped_stages: []
---

## Handoff Summary

- **Key Counts / Verdict:** `<N>` `AC-*`, `<N>` `AMB-*` (`<N>` open), `<N>` `ASM-*`, `<N>` `RISK-*` (`<N>` `Unverified-in-Spec`); `<Ready for qa-plan-tests | Deep Codebase Forensics Recommended | Blocked>`
- **Confirmed IDs:** `AC-01..AC-0N` (upstream: `<FR-*, US-* or none>`)
- **Open Assumptions / Blockers:** `ASM-01..ASM-0N` (`[ASSUMPTION - NEEDS SIGN-OFF]`), `AMB-01..AMB-0N` (`Unverified-in-Spec`)
- **Next Recommended Stage:** `<qa-audit-codebase | qa-audit-diff | qa-plan-tests>`
```

Keep `## Handoff Summary` strictly `<= 25` lines so downstream orchestrators can resume without reading the full report body.

---

## 3. Five-Section Spec Interrogation Report Skeleton

Emit these exact 5 numbered sections in order (both in chat and immediately after `## Handoff Summary` when saved):

```markdown
## 1. Context & Mode

- **Mode:** `<Spec-Only / UI-Only | Code-Assisted>`
- **Target & Sources Inspected:** `<ticket/PRD/Figma link, docs/qa/context.md, GLOSSARY.md, docs/adr/, or inspected code files>`
- **Round 0 Framing Executed:** `<No | Yes (N foundational questions resolved/assumed)>`
- **Glossary & Spec-vs-Code Drift Notes:** `<Terminology alignment and any drift between spec and existing code; or "None — Spec-Only mode">`

## 2. Spec Ambiguity & Open Questions

| ID | Question | Impacted Class | Proposed Default | Status |
|---|---|---|---|---|
| `AMB-01` (`Q1`) | `<Specific unresolved question>` | `<Failure Mode class>` | `➡️ <Recommended default>` | `<Resolved | Unverified-in-Spec | [ASSUMPTION] | [ASSUMPTION - NEEDS SIGN-OFF]>` |
| `ASM-01` | `<Frozen assumption carried forward>` | `<Failure Mode class>` | `<Accepted / proposed default>` | `<[ASSUMPTION] | [ASSUMPTION - NEEDS SIGN-OFF]>` |

## 3. Testable Acceptance Criteria & Multi-Layer Test Oracles

| ID | Upstream Ref | Trigger & Preconditions | Input / Constraints | Multi-Layer Test Oracle |
|---|---|---|---|---|
| `AC-01` | `<FR-12 / none>` | `<Actor, entry point, starting state>` | `<Valid/boundary inputs & auth rules>` | **`[UI/API]`:** `<status, payload, UI state>`<br>**`[DB/State]`:** `<persisted row, status, lock>`<br>**`[Side-Effects]`:** `<events/logs/emails or none>` |

## 4. 10-Class Failure Mode Checklist

| Failure Mode | Risk ID(s) | Status | Evidence / Source | Findings & Verification Need |
|---|---|---|---|---|
| `Spec Ambiguity` | `RISK-01` | `<Covered | Open-Risk | Unverified-in-Spec | N/A>` | `<Spec section / file:line>` | `<Summary or PM/Dev check>` |
| `Implicit Business Rule` | `RISK-02` | `<...>` | `<...>` | `<...>` |
| `Boundary & Input Validation Defect` | `RISK-03` | `<...>` | `<...>` | `<...>` |
| `Broken State Transition` | `RISK-04` | `<...>` | `<...>` | `<...>` |
| `Cross-Module Side Effect` | `RISK-05` | `<...>` | `<...>` | `<...>` |
| `Contract / Integration Drift` | `RISK-06` | `<...>` | `<...>` | `<...>` |
| `Concurrency Defect` | `RISK-07` | `<...>` | `<...>` | `<...>` |
| `Auth & Permission Leak` | `RISK-08` | `<...>` | `<...>` | `<...>` |
| `Migration & Compatibility Defect` | `RISK-09` | `<...>` | `<...>` | `<...>` |
| `Silent Failure` | `RISK-10` | `<...>` | `<...>` | `<...>` |

## 5. Handoff Notes

- **Readiness Verdict:** `<Ready for test planning | Needs PM/Dev confirmation on Unverified-in-Spec items | Deep Codebase Forensics Recommended>`
- **Recommended Next Step:**
  - `<If Deep Codebase Forensics Recommended: "If qa-audit-codebase is installed, run it on <module>; otherwise perform a targeted entry-point and persistence audit before finalizing AC-*">`
  - `<If PR/diff exists: "If qa-audit-diff is installed, run it on <ref>">`
  - `<Otherwise: "If qa-plan-tests is installed, pass AC-* / RISK-* / ASM-* into test planning; otherwise map each AC-* directly to test layers">`
```
