# Codebase Dossier Report & Checkpoint Template

## Table of Contents

- [1. Checkpoint YAML Frontmatter & Handoff Summary](#1-checkpoint-yaml-frontmatter--handoff-summary)
- [2. Full 6-Section Codebase Dossier Skeleton](#2-full-6-section-codebase-dossier-skeleton)
- [3. Reconnaissance-First Scoping Gate Pause Template](#3-reconnaissance-first-scoping-gate-pause-template)

---

## 1. Checkpoint YAML Frontmatter & Handoff Summary

When persisting to `.qa/reports/<slug>-codebase-dossier.md` (when chaining `.qa/reports/<slug>-*` checkpoints or on explicit user request), open the file with this standardized YAML frontmatter and a `## Handoff Summary` strictly `<= 25` lines so downstream sessions can resume cleanly without loading the full dossier:

```markdown
---
skill: qa-audit-codebase
stage: codebase-dossier
status: <complete | partial | blocked>
target: <module/folder/system ref>
slug: <kebab-case-slug>
date: <YYYY-MM-DD>
artifact_language: <en | vi>
confidence: <high | medium | low>
upstream_refs: [<optional prior report paths>]
skipped_stages: [<optional "stage: reason" entries>]
---

## Handoff Summary

- **Key Counts / Verdict:** `<N> source files, <M> entry points | RULE: <n>, STATE: <n>, SIDE: <n>, RISK: <n>, BLIND: <n> | Overall confidence: <high|medium|low>`
- **Confirmed IDs:** `<RULE-01..N, STATE-01..N, RISK-01..N>`
- **Open Assumptions / Blockers:** `<Scoping gate pause, critical Opaque surfaces, or Deferred Modules; "none" if clear>`
- **Next Recommended Stage:** `<qa-interrogate-spec | (user-only: /qa-plan-tests) | Human verification of BLIND-* before test planning>`
```

Keep `## Handoff Summary` at or below 25 lines total (including heading and blank lines).

---

## 2. Full 6-Section Codebase Dossier Skeleton

Present this structure in chat-first responses (omitting checkpoint frontmatter if not saving to disk) and inside `.qa/reports/<slug>-codebase-dossier.md` right below `## Handoff Summary`:

```markdown
## 1. Module Scope & Confidence

- **Mode:** `codebase-forensics`
- **Audited Paths:** `<path/to/module-a, path/to/module-b>` (`<N>` source files inspected)
- **Entry-Point Count:** `<M>` reachable entry points across HTTP/UI/CLI/Webhook/Cron/Queue
- **Overall Confidence:** `<high | medium | low>` — `<1-sentence justification based on Opaque surfaces or dynamic dispatch>`
- **Deferred Modules:** `<modules skipped by Reconnaissance-First Scoping Gate or "none">`
- **Context Sources Consulted:** `<GLOSSARY.md, docs/adr/*, docs/qa/context.md, schema paths — or "none (inferred from code)">`

## 2. Entry Points & Data/State Flows

| Entry Point (`file:line`) | Surface Type | Auth, Tenant & Input Guards (`file:line`) | Handler / Flow | Data/State Mutations & External Calls (`file:line`) | Error-Handling & Catch Surface (`file:line`) |
|---|---|---|---|---|---|
| `<POST /v1/orders (routes.ts:42)>` | `<HTTP>` | `<requireAuth + orgScope (auth.ts:18); missing body schema>` | `<createOrder>` | `<INSERT orders (orderRepo.ts:77); emit order.created>` | `<try/catch returns 500 (routes.ts:55)>` |

## 3. Implicit Business Rules & State Transitions

### Implicit Business Rules

| ID | Rule / Domain Invariant | Evidence (`file:line`) | Confidence Tag | Notes / Doc Drift |
|---|---|---|---|---|
| `RULE-01` | `<Orders above $500 require manual review flag>` | `<pricing.ts:114-121>` | `Confirmed-in-Code` | `<Undocumented in GLOSSARY.md>` |

### Reconstructed Entity Lifecycles

| ID | Entity | Observed Transition (`From -> To`) | Trigger & Guard (`file:line`) | Missing Guard / Transition Risk | Confidence Tag |
|---|---|---|---|---|---|
| `STATE-01` | `<Order>` | `<pending -> paid>` | `<webhook.ts:88 (no check for cancelled state)>` | `<Allows cancelled -> paid overwrite>` | `Confirmed-in-Code` |

## 4. Cross-Module Side Effects & Silent Failure Surfaces

### Cross-Module Side Effects

| ID | Source (`file:line`) | Target Module / Table / Queue / External | Side-Effect Behavior | Confidence Tag |
|---|---|---|---|---|
| `SIDE-01` | `<orderRepo.ts:92>` | `<inventory_reservations table>` | `<Decrements stock outside order transaction>` | `Confirmed-in-Code` |

### Error-Handling & Silent Failure Surfaces

| Location (`file:line`) | Catch / Fallback Behavior | Silent-Failure Risk | Confidence Tag |
|---|---|---|---|
| `<notifyWorker.ts:47>` | `<catch logs warning and returns resolved void>` | `<Drops failed notification with no retry or alert>` | `Confirmed-in-Code` |

## 5. 10-Class Failure Mode Risk Map

| ID | Failure Mode | Severity Cue | Evidence (`file:line`) | Confidence Tag | Concrete Failure Scenario | Suggested QA Focus |
|---|---|---|---|---|---|---|
| `RISK-01` | `Broken State Transition` | `S2-Critical` | `<webhook.ts:88>` | `Confirmed-in-Code` | `<Late payment webhook revives a cancelled order>` | `<Test cancelled -> paid transition guard>` |
| `RISK-02` | `Concurrency Defect` | `S2-Critical` | `<checkout.ts:61-74>` | `Confirmed-in-Code` | `<Parallel checkouts pass stock check before decrement>` | `<Concurrent duplicate checkout test>` |

## 6. Blind Spots & Verification Needs

Never present unverified or dynamic behavior as confirmed fact. Document every uninspected boundary below:

| ID | Surface / Location | Blind Spot Category | Why Unverified / Opaque | Concrete Verification Action |
|---|---|---|---|---|
| `BLIND-01` | `<DB trigger trg_order_audit>` | `External DB Trigger` | `<Migration references trigger DDL managed outside repo>` | `<Inspect production/staging schema DDL before test design>` |
| `BLIND-02` | `<Billing module (48 files)>` | `Deferred Module` | `<Deferred at Reconnaissance-First Scoping Gate>` | `<Run separate qa-audit-codebase pass on billing/>` |

### Handoff Cues

- **For `qa-interrogate-spec`:** `<RULE-* or Spec Ambiguity contradictions needing product decision>`
- **For `(user-only: /qa-plan-tests)`:** `<Top S1/S2 RISK-* targets and required [DB/State] / [Side-Effects] Test Oracles>`
```

---

## 3. Reconnaissance-First Scoping Gate Pause Template

Use this compact output when stopping after Step 1 (`> 20` source files or multiple domains in interactive mode):

```markdown
## Reconnaissance Summary & Scoping Gate

Target `<path>` contains `<N>` source files across `<K>` domains (exceeds the 20-file / single-domain gate). Lock **1–2 target modules** before deep forensics:

| Candidate Module / Flow | Primary Directory | Entry Points (Est.) | Source Files (Est.) | Initial Risk Cue |
|---|---|---|---|---|
| `1. <Orders & Checkout>` | `<src/orders/>` | `<8 routes, 2 workers>` | `<19>` | `<State transitions, payment webhooks>` |
| `2. <Auth & Tenant Admin>` | `<src/auth/>` | `<6 routes>` | `<14>` | `<Middleware bypasses, tenant isolation>` |
| `3. <Billing & Invoices>` | `<src/billing/>` | `<5 routes, 1 cron>` | `<24>` | `<External Stripe hooks, ledger writes>` |

➡️ **Recommended 1–2 modules:** `<e.g., 1. Orders & Checkout + 3. Billing & Invoices — backed by recent git churn, auth/mutation density, and upstream checkpoint priority>`

Reply to confirm the recommendation or name 1–2 modules to audit first (remaining modules will be logged under `Deferred Modules` and `Blind Spots & Verification Needs`).
```
