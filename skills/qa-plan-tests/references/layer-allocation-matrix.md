# Risk-Based Layer Allocation & Safety Matrix

## Table of Contents

- [1. Dual-Mode Layer Partition (Grey/White-Box vs Black-Box)](#1-dual-mode-layer-partition-greywhite-box-vs-black-box)
- [2. Risk x Failure-Mode Allocation Matrix (10 Failure Modes)](#2-risk-x-failure-mode-allocation-matrix-10-failure-modes)
- [3. Anti-E2E-Bloat & Defense-in-Depth Rules](#3-anti-e2e-bloat--defense-in-depth-rules)
- [4. Environment Safety Tiers & Mocking Boundary Rules](#4-environment-safety-tiers--mocking-boundary-rules)
- [5. Design Action Routing & Spec Ambiguity Rules](#5-design-action-routing--spec-ambiguity-rules)

---

## 1. Dual-Mode Layer Partition (Grey/White-Box vs Black-Box)

Allocate every risk entry across the 5 canonical layers: `Unit`, `Integration`, `API/Contract`, `E2E/UI`, and `Manual Exploratory`.

| Execution Mode | Available Inputs | QA-Executable Layers | Dev-Handoff Recommendations |
|---|---|---|---|
| **Grey/White-box** | Repo, source code, diffs, DB schema, or `qa-audit-diff` / `qa-audit-codebase` dossiers | All applicable layers (`API/Contract`, `E2E/UI`, `Manual Exploratory`, plus `Integration` / `Unit` if QA writes automation) | `Unit` and internal `Integration` checks marked `Automated-Only (Dev)` when owned by engineering |
| **Black-box** | Specs, tickets, OpenAPI/endpoint contracts, or live UI only (no codebase) | **QA-Executable**: `API/Contract` (when endpoint/contract exists), `E2E/UI`, `Manual Exploratory` | **Dev-Handoff**: `Unit` and `Integration` recommendations handed to engineering as `Automated-Only (Dev)`, never assigned to QA execution |

In **Black-box mode**, keep QA-Executable allocations and Dev-Handoff Recommendations in clearly separated groups so `qa-design-tests` never receives `Unit` or internal `Integration` items for manual `TC-*` authoring.

---

## 2. Risk x Failure-Mode Allocation Matrix (10 Failure Modes)

Assign **1 Primary Layer + optional Secondary Layer(s)** per `Requirement Ref` and active `Failure Mode` from `GLOSSARY.md`. In Black-box mode, shift internal `Unit`/`Integration` primary assignments into Dev-Handoff (`Automated-Only (Dev)`) and select the appropriate QA-Executable primary layer (`API/Contract`, `E2E/UI`, or `Manual Exploratory`).

| Failure Mode | High Risk (`P0`) | Medium Risk (`P1`) | Low Risk (`P2–P3`) | Notes & Black-Box Shift |
|---|---|---|---|---|
| **Spec Ambiguity** | Primary: `Manual Exploratory` (or `Out of Scope / Blocked` until resolved) / Secondary: `API/Contract` or `E2E/UI` after `Test Oracle` confirmed | Primary: `Manual Exploratory` (or clarification hold) | Primary: `Manual Exploratory` (short probe) | Flag oracle-less items as `Needs Clarification (Spec Ambiguity)` before scripting `TC-*` |
| **Implicit Business Rule** | Primary: `Integration` / Secondary: `Unit`, `Manual Exploratory` | Primary: `Unit` or `Integration` / Secondary: `Manual Exploratory` | Primary: `Unit` | Black-box QA primary: `API/Contract` or `Manual Exploratory` against live behavior |
| **Boundary & Input Validation Defect** | Primary: `Unit` / Secondary: `API/Contract`, 1 `E2E/UI` wiring check | Primary: `Unit` / Secondary: `API/Contract` | Primary: `Unit` | Push permutations down to `Unit`/`API/Contract`; Black-box QA primary: `API/Contract` |
| **Broken State Transition** | Primary: `Integration` / Secondary: `Unit` (guards), `E2E/UI` (critical lifecycle) | Primary: `Integration` / Secondary: `Unit` or `Manual Exploratory` | Primary: `Unit` | Verify illegal/skipped guards & partial-failure recovery; Black-box QA primary: `API/Contract` + `E2E/UI` |
| **Cross-Module Side Effect** | Primary: `Integration` / Secondary: `E2E/UI` or `Manual Exploratory` | Primary: `Integration` / Secondary: `Manual Exploratory` | Primary: `Integration` | Check downstream tables, events, and caches; Black-box QA primary: `API/Contract` + `E2E/UI` |
| **Contract / Integration Drift** | Primary: `API/Contract` / Secondary: `Integration`, `E2E/UI` (payload wiring) | Primary: `API/Contract` / Secondary: `Integration` | Primary: `API/Contract` | Verify request/response schemas, status codes, and rejection shapes |
| **Concurrency Defect** | Primary: `Integration` / Secondary: `API/Contract`, `Manual Exploratory` | Primary: `Integration` / Secondary: `Manual Exploratory` | Primary: `Integration` | Test parallel requests, locking, and idempotency keys; Black-box QA primary: `API/Contract` + `Manual Exploratory` |
| **Auth & Permission Leak** | Primary: `API/Contract` / Secondary: `Integration`, `E2E/UI` (role-gated UI & direct URL) | Primary: `API/Contract` / Secondary: `Integration` | Primary: `API/Contract` | Always test `unauthenticated`, cross-tenant, and lower-privilege roles directly at `API/Contract` |
| **Migration & Compatibility Defect** | Primary: `Integration` / Secondary: `API/Contract`, `Manual Exploratory` (legacy UI data) | Primary: `Integration` / Secondary: `Unit` | Primary: `Integration` | Replay legacy-row fixtures alongside schema changes; Black-box QA primary: `API/Contract` |
| **Silent Failure** | Primary: `Integration` / Secondary: `E2E/UI`, `Manual Exploratory` | Primary: `Integration` / Secondary: `Manual Exploratory` | Primary: `Unit` or `Integration` | Assert non-200 failure propagation, rollback, and multi-layer `Test Oracle`s; Black-box QA primary: `API/Contract` + `E2E/UI` |

---

## 3. Anti-E2E-Bloat & Defense-in-Depth Rules

1. **One Primary Layer per risk item:** Choose the lowest layer that directly exercises the `Failure Mode` with high signal and low setup cost.
2. **Targeted Secondary Layers only:** Add Secondary Layer(s) only when `Defense-in-Depth` requires proving a separate boundary (for example, `Unit` covers 12 boundary permutations while `E2E/UI` runs 1 wiring check for acceptance/rejection rendering).
3. **No exhaustive `E2E/UI` permutations:** Keep `E2E/UI` focused on critical P0 user journeys, cross-layer wiring, browser-specific state, and role-gated navigation.
4. **Selective Exploratory Charters:** Author `EXP-<AREA>-NNN` charters only for `Spec Ambiguity`, legacy or undocumented UI, or complex concurrency/multi-step UX risks; omit charters for straightforward, well-specified CRUD.

---

## 4. Environment Safety Tiers & Mocking Boundary Rules

Read `docs/qa/context.md` if present. Whenever `docs/qa/context.md` is absent or omits an `Environment Safety Tier`, default to **`shared-caution`**.

| Environment Safety Tier | Allowed Operations | Data & Seed Strategy | Destructive / Concurrency Gating |
|---|---|---|---|
| `safe-to-mutate` | Full read/write, negative tests, fault injection, concurrency probes | Full seed/reset scripts allowed | Permitted inside isolated/ephemeral target |
| `shared-caution` *(default)* | Read checks and isolated non-destructive writes | Isolated test accounts/prefixes + explicit cleanup steps required; disallow bulk/destructive seeds or cross-tenant interference | Sandbox or mock non-idempotent external side effects; ask human confirmation before shared state mutation |
| `read-only` | Passive read/smoke observation and log/UI inspection only | Read-only queries using existing safe fixtures; zero state writes | Gate all mutating, destructive, or concurrency scenarios as `Blocked — requires safe-to-mutate/sandbox env` (`Out of Scope / Blocked`) |

### Mocking Boundary Rule (`False-Confidence Test` Guard)

- **Mock ONLY external third-party non-idempotent side effects:** payment gateways/billing charges, outbound email/SMS/push notifications, and outbound webhooks or partner APIs.
- **Preserve real internal boundaries:** keep real persistence (database, transactions, unique/foreign-key constraints), real schema validation, and real authn/authz enforcement intact across `Integration`, `API/Contract`, and `E2E/UI` layers.

### No Raw Secrets Rule

- Reference auth roles and credential pointers only (`ENV_VAR` names, `.env.test` keys, secret-manager/vault paths). Never paste or store raw passwords, API keys, bearer tokens, cookies, or private keys.

---

## 5. Design Action Routing & Spec Ambiguity Rules

Label every row in Section 6 with exactly one `Design Action`:

| Design Action | Meaning | Handed off to `qa-design-tests`? |
|---|---|---|
| `Scripted TC` | QA-executable scripted verification (`API/Contract`, `E2E/UI`, or QA-owned `Integration`) | **Yes** — include in Section 6 handoff block |
| `Automated-Only (Dev)` | Developer-owned `Unit` or internal `Integration` checks (including Black-box Dev-Handoff items) | **No** (unless user explicitly requests scripted cases for them) |
| `Exploratory Charter` | Covered by a 7-field `EXP-<AREA>-NNN` charter in Section 4 | **No** |
| `Out of Scope / Blocked` | Excluded by boundary, or blocked by `read-only` tier / unresolved `Spec Ambiguity` | **No** |

### Oracle-Less Requirement Handling

When a requirement lacks an observable multi-layer `Test Oracle` (`[UI/API]`, `[DB/State]`, or `[Side-Effects]`):
1. Flag the item as **`Needs Clarification (Spec Ambiguity)`** in Section 3 and Section 5.
2. Recommend `qa-interrogate-spec` (if installed) or direct user clarification, listing the exact question needed to establish a `Test Oracle`.
3. Continue planning all unambiguous requirements without stalling.
