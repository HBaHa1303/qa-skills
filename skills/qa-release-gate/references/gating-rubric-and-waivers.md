# Release Gate Rubric, Missing-Evidence Fail-Safe & 7-Field Waiver Governance

## Table of Contents

- [1. Go / Conditional-Go / No-Go Decision Matrix](#1-go--conditional-go--no-go-decision-matrix)
- [2. S1-Blocker / P0-Immediate Hard No-Go & Severity Downgrade Rule](#2-s1-blocker--p0-immediate-hard-no-go--severity-downgrade-rule)
- [3. Missing-Evidence Fail-Safe & Lightweight Inline Check](#3-missing-evidence-fail-safe--lightweight-inline-check)
- [4. 7-Field Waiver Schema & Confirmation Rules](#4-7-field-waiver-schema--confirmation-rules)

---

## 1. Go / Conditional-Go / No-Go Decision Matrix

Evaluate the 3 verdicts strictly in priority order (**`No-Go` first, then `Conditional-Go`, then `Go`**). Any single `No-Go` condition overrides all passing criteria.

| Dimension | `Go` (All Required) | `Conditional-Go` (All Required) | `No-Go` (Any Trigger Mandates `No-Go`) |
|---|---|---|---|
| **Open `S1-Blocker` / `P0-Immediate` `Defect`s** | `0` open `S1-Blocker`, `0` open `P0-Immediate` | `0` open `S1-Blocker`, `0` open `P0-Immediate` | `>= 1` open `S1-Blocker` OR `>= 1` open `P0-Immediate` `Defect` |
| **Open `S2-Critical` / `S3-Major` / `P1-High` `Defect`s & `wontfix` Risks** | `0` open `S2-Critical` or `P1-High`; any `S3-Major` (`P2-Normal`) or `S4-Minor` (`P3-Low`) has documented low residual risk | Open `S2-Critical` / `S3-Major` (`P1-High` / `P2-Normal`) `Defect`s allowed **only** if **100%** carry a confirmed 7-field `Waiver` (`S4-Minor` / `P3-Low` noted as residual risk) | Any open `S2-Critical`, `S3-Major`, or `P1-High` accepted for release without a confirmed 7-field `Waiver` |
| **Coverage Adequacy (`qa-audit-coverage`)** | `Adequate` on all `P0`, `P1`, and applicable high-risk `Failure Mode`s | `P0` / `Auth & Permission Leak` / Data Integrity flows verified; `Needs Hardening` items **100%** covered by confirmed 7-field `Waiver`s | `Inadequate` coverage on `P0`, `Auth & Permission Leak`, or Data Integrity flows (or unverified critical `P0` paths) |
| **Diff Forensics & `Blast Radius` (`qa-audit-diff`)** | `Pass` — `Blast Radius` verified; no unresolved high-risk `Opaque` `Blind Spots` | Non-critical `Opaque` `Blind Spots` or moderate `Needs Hardening` diff gaps **100%** covered by confirmed 7-field `Waiver`s | Unmitigated `S1`/`P0` `RISK-*` finding, severe unverified `Blast Radius`, or `Opaque` blind spot on `P0`/Auth/Data Integrity code |
| **Migration & Rollback Readiness** | `Pass` — migration tested/reversible, rollback runbook or feature-flag kill switch verified | `Pass` — migration & rollback readiness verified (rollback gaps on critical schema changes cannot be waived as `Conditional-Go`) | Missing, untested, or unsafe migration rollback plan, or unmitigated `Migration & Compatibility Defect` |
| **Test Execution Status** | `100%` critical (`P0`/`P1`) tests passing; zero unexplained failures or blocks | All `P0` tests passing; non-critical (`P2`/`P3`) failures or environmental blocks **100%** covered by confirmed 7-field `Waiver`s | Any unexplained failing or blocked critical (`P0`/`P1`) test |
| **Upstream Evidence Completeness** | `0` required evidence areas marked `Unverified` | Non-critical `Unverified` areas only, **100%** covered by confirmed 7-field `Waiver`s and explicitly flagged for follow-up | Critical evidence (`P0`, Auth, Data Integrity, Migration/Rollback) is `Unverified` or absent |

---

## 2. `S1-Blocker` / `P0-Immediate` Hard `No-Go` & `Severity` Downgrade Rule

- **Cannot be directly waived:** Never place an open `S1-Blocker` or `P0-Immediate` `Defect` into the `Waiver` table to force `Conditional-Go`.
- **Two valid resolution paths before re-evaluating the gate:**
  1. **Fix & Verify:** Fix the `Defect` and verify via (user-only: /qa-triage-defect) Mode 3 (`Verified-Fixed` with deterministic `Repro` and multi-layer `Test Oracle`).
  2. **Justified `Severity` / `Priority` Downgrade:** Only when objective technical evidence proves the defect is non-blocking for this release (for example: gated behind a disabled feature flag verified off in release config, or isolated to an unreachable/deprecated code path with zero data-loss or `Auth & Permission Leak` exposure). Record the technical justification and route the metadata update through (user-only: /qa-triage-defect) with human confirmation before re-running the gate.

---

## 3. Missing-Evidence Fail-Safe & Lightweight Inline Check

When upstream `.qa/reports/<slug>-diff-audit.md`, `.qa/reports/<slug>-coverage-audit.md`, or `.qa/reports/<slug>-defect-scan.md` are absent:

1. **Run a lightweight inline gap check (if repo/tracker is accessible):**
   - **Diff check:** Inspect `git diff --stat` / changed critical files (`auth`, `permissions`, `migrations`, `payments`, `state`, `api/contracts`).
   - **Coverage & execution check:** Inspect recent test run output and check whether `P0`/changed critical modules have non-trivial assertions and multi-layer `Test Oracle`s.
   - **Tracker check:** Scan `docs/qa/bug-tracker.md` (or `docs/agents/issue-tracker.md` read-only, or `.qa/bugs/*.md`) using metadata-only queries (`ID`, `title`, labels/`Severity`/`Priority`, state, touched module) for open `S1`/`S2`/`P0`/`P1` `Defect`s.
2. **Mark unchecked areas `Unverified`:** Any pillar or changed area that could not be verified inline (e.g., no repo access, no test execution evidence, no tracker access) MUST be labeled **`Unverified`** in the criteria matrix.
3. **Prevent a clean `Go`:** Missing upstream diff or coverage reports block a clean `Go` verdict even if no defects were observed in the inline check.
4. **Recommend full audits:** Explicitly recommend running `qa-audit-diff` and `qa-audit-coverage` in separate fresh sessions to resolve `Unverified` areas before release.

---

## 4. 7-Field `Waiver` Schema & Confirmation Rules

Every accepted `S2-Critical` / `S3-Major` `Defect`, `Needs Hardening` coverage exception, or non-critical `Unverified` area in a `Conditional-Go` decision MUST occupy its own row with **all 7 fields populated**:

| Field | Requirement | Validation Rule (Reject / Keep `No-Go` If Violated) |
|---|---|---|
| **1. `Waiver ID`** | Sequential ID (`WVR-01`, `WVR-02`, ...) | Must be unique within the `Release Gate` report. |
| **2. `Item / Defect Ref`** | Exact `Defect` ID (`#123`, `BUG-004`), `GAP-*`, `RISK-*`, or `Unverified` area | Must trace to a concrete finding; `S1-Blocker` / `P0-Immediate` refs are invalid here. |
| **3. `Risk Description`** | Plain technical & user/business risk + `Blast Radius` | Cannot be generic (`"minor bug"`); must state concrete failure consequence. |
| **4. `Mitigation / Workaround`** | Active runtime guard, feature flag, monitoring alert, or documented workaround | Must specify how exposure is bounded until the fix lands. |
| **5. `Follow-up Ticket & Target Deadline`** | Existing or newly created ticket ID + concrete target date/release (`YYYY-MM-DD` or `vX.Y.Z`) | Reject `"soon"`, `"next sprint"`, or missing ticket reference. |
| **6. `Approver (Human Owner)`** | Specific named human owner / role accountable for accepting the risk | Reject `"TBD"`, `"QA"`, `"team"`, or AI/agent attribution. |
| **7. `Confirmed (Yes/No)`** | `No (Pending)` in Draft Gate Summary; **`Yes`** in Final `Release Gate` Report | `Conditional-Go` requires **`Confirmed: Yes`** on **100%** of waiver rows after Step 3 human confirmation. |
