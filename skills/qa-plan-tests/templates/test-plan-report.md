---
skill: qa-plan-tests
stage: plan
status: <complete | partial | blocked>
target: <ticket/PR/branch/spec ref>
slug: <kebab-case-slug>
date: <YYYY-MM-DD>
artifact_language: <en|vi>
confidence: <high | medium | low>
upstream_refs: []
skipped_stages: [<stage: reason or empty>]
---

## Handoff Summary

- **Key Counts / Verdict:** <X> requirements planned (<Y> `Scripted TC`, <Z> `Automated-Only (Dev)`, <W> `Exploratory Charter`, <B> `Out of Scope / Blocked`); Mode: `<Grey/White-box | Black-box>`; Environment Safety Tier: `<safe-to-mutate | shared-caution | read-only>`
- **Recommended Execution Focus:** `<auto-safest target> | <P0-first focus>`
- **Tracer-Bullet Slice:** `<REQ-ID> — <[UI/API] -> [DB/State] -> [Side-Effects] path>`
- **Confirmed IDs:** `<Requirement Refs / EXP-<AREA>-NNN IDs>`
- **Open Assumptions / Blockers:** `<Needs Clarification (Spec Ambiguity) items, read-only blocks, or "none">`
- **Next Recommended Stage:** `<(user-only: /qa-design-tests) for Scripted TC items | qa-interrogate-spec for blocked items>`

## 1. Scope & Inputs Summary

- **Target & Refs:** `<ticket / PR / spec / dossier paths>`
- **Execution Mode:** `<Grey/White-box | Black-box>` *(Black-box mode splits QA-Executable Layers from Dev-Handoff Recommendations)*
- **Artifact Language:** `<en | vi>`
- **In-Boundary Items:** `<requirements / modules covered>`
- **Out-of-Boundary Items:** `<explicit exclusions>`

## 2. Environment Safety & Data/Mocking Plan

- **Environment Safety Tier:** `<safe-to-mutate | shared-caution | read-only>` *(Source: `docs/qa/context.md` or default `shared-caution`)*
- **Auth Roles & Credential Pointers (No Raw Secrets Rule):**

| Role | Target Permissions | Credential Pointer (`ENV_VAR` / `.env.test` / Vault) |
|---|---|---|
| `<role>` | `<permissions>` | `<pointer only — never raw secrets>` |

- **Seed / Fixture & Cleanup Plan:** `<isolated accounts/prefixes, cleanup steps, or read-only restriction>`
- **Mocking Boundary Plan (`False-Confidence Test` guard):**
  - **Mock / Sandbox (Non-Idempotent 3rd-Party Side Effects):** `<payments, email/SMS, outbound webhooks>`
  - **Keep Real (Persistence & Authz):** `<real DB/constraints, real session/RBAC/tenant checks>`

## 3. Risk-Based Test Strategy & Layer Matrix

### 3A. QA-Executable Allocations *(or Unified Matrix in Grey/White-box Mode)*

| Requirement Ref | Failure Mode (GLOSSARY) | Risk / Priority | Primary Layer | Secondary Layer(s) | Test Oracle & Notes | Design Action |
|---|---|---|---|---|---|---|
| `<REQ-1>` | `<Failure Mode>` | `<P0|P1|P2|P3>` | `<Unit|Integration|API/Contract|E2E/UI|Manual Exploratory>` | `<optional or none>` | `<multi-layer oracle or Needs Clarification (Spec Ambiguity)>` | `<Scripted TC|Automated-Only (Dev)|Exploratory Charter|Out of Scope / Blocked>` |

### 3B. Dev-Handoff Recommendations *(Required in Black-Box Mode; omit if Grey/White-box unified above)*

| Requirement Ref | Failure Mode (GLOSSARY) | Risk / Priority | Recommended Dev Layer | Rationale / Target Guard | Design Action |
|---|---|---|---|---|---|
| `<REQ-1>` | `<Failure Mode>` | `<P0|P1|P2|P3>` | `<Unit|Integration>` | `<boundary/state/rollback check for engineering>` | `Automated-Only (Dev)` |

## 4. Exploratory Testing Charters

*(Generate 7-field charters selectively for `Spec Ambiguity`, legacy/undocumented UI, or complex concurrency/UX zones. Omit for straightforward, well-specified CRUD and state why omitted.)*

### Charter `EXP-<AREA>-001`
- **Charter ID:** `EXP-<AREA>-001`
- **Target & Failure Modes:** `<feature/screen/endpoint> — <GLOSSARY Failure Mode(s)>`
- **Environment & Role:** `<Environment Safety Tier> (<env>) | <role> (<credential pointer>)`
- **Timebox:** `<30m | 45m>`
- **Mission:** Explore `<target>` with `<resources/constraints>` to discover `<risks>`
- **Heuristics / Probes:**
  1. `<probe 1>`
  2. `<probe 2>`
  3. `<probe 3>`
- **Oracle Signals & Debrief Prompt:** Inspect `<UI/Network/DB/Log signals>`; if deviation found, capture deterministic `Repro` and hand off to `qa-investigate-defect`.

## 5. Exit / Readiness Notes & Open Risks

- **`Needs Clarification (Spec Ambiguity)` Items:** `<list oracle-less items + exact questions for qa-interrogate-spec / user, or "none">`
- **`Blocked` Items (Environment / Prerequisites):** `<items gated by read-only tier or missing fixtures, or "none">`
- **Residual Risks & Exit Criteria:** `<coverage assumptions and readiness notes>`

## 6. Handoff Block for qa-design-tests

### 6A. Complete Disposition Summary

| Requirement Ref | Failure Mode | Primary Layer | Design Action | Target Destination |
|---|---|---|---|---|
| `<REQ-1>` | `<Failure Mode>` | `<layer>` | `<Scripted TC|Automated-Only (Dev)|Exploratory Charter|Out of Scope / Blocked>` | `<qa-design-tests|Engineering|Section 4 Charter|Blocked/Excluded>` |

### 6B. `Scripted TC` Handoff Payload (Passed to `qa-design-tests`)

*(Contains ONLY rows with `Design Action = Scripted TC`. Items marked `Automated-Only (Dev)`, `Exploratory Charter`, or `Out of Scope / Blocked` stay out of scripted `TC-*` suites unless explicitly requested.)*

| Requirement Ref | Prioritized Failure Modes | Target Layer | Priority Target | Recommended Design Techniques | Environment / Role Preconditions | Artifact Language |
|---|---|---|---|---|---|---|
| `[Tracer-Bullet] <REQ-1>` | `<Failure Mode(s)>` | `<API/Contract|E2E/UI|Integration>` | `P0` | `<EP/BVA | Decision Table | State Transition | Pairwise | Negative/Authz>` | `<tier + role pointer>` | `<en|vi>` |
