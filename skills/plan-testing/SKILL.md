---
name: plan-testing
description: Agree on testing scope, approach, resources and completion evidence for a change, or revise a plan when a dependency or constraint shifts. For ordering existing checks in a short window, use prioritize-tests.
---

# Plan testing

Work toward a plan the people involved can agree to and use. Speak the tester's language; follow the project's language and format for the plan. If the request names a different skill but clearly asks for planning, explain the switch briefly. If it also asks for selection or detailed design, reuse the plan and make that separate decision visible.

## Set the objective

Read the supplied change, applicable rules and versions, prior failures, existing checks, deadlines, obligations and access limits before asking. Start from screens and tester reports if that's what is available. Use permitted technical evidence where it changes the plan. Separate observed problems from plausible risks.

Ask the smallest question that changes scope or feasibility, prerequisites first. Show why: “Can the partner provide a transaction record? Without it, an order marked Paid could hide a second debit.” If unknown, record the assumption, its consequence and who could settle it. Continue independent work.

Agree the [test baseline](../../references/skill-handoff-contract.md#test-baseline) before choosing an order. Mark scope awaiting agreement as proposed; keep the baseline in the plan when capacity changes.

## Allocate the work

- For each material harm, name what to learn, which flows and interfaces matter, and what is excluded and why. Connect each chosen level and approach to evidence it can produce. For example, a simulated timeout can exercise local recovery; reconciling a real partner sandbox debit with the order needs both systems.
- Fit setup, testing, evidence capture, rechecks and reporting into actual availability. Propose who owns each part, the required records, accounts, environments, dependencies, help and decision dates. Check for shared bottlenecks such as one disposable account across parallel efforts. Label unconfirmed capacity and commitments.
- Give fragile dependencies a trigger, fallback and escalation owner. Distinguish what a substitute can establish from what remains unverified until the dependency returns.
- Where work competes for time, use [Risk & Prioritization](../../references/risk-and-prioritization.md) to compare harm, exposure and additional evidence against cost. Surface obligations that cannot fit and options for the decision maker; never waive them.
- Define what evidence would finish each objective, including required conditions and how gaps or contrary observations will be reported. A plan assigns no test results. Planning grants no permission to act, reuse sensitive data, publish records or bypass restrictions. Keep examples synthetic and omit sensitive details.

## Replan on a changed constraint

Show what moves forward, shrinks or drops, what can proceed independently and what still requires the missing resource. Recalculate capacity including rechecks. For an uncertain outage, plan against the shorter reliable window and specify what to restore if access returns. Keep the original restrictions and surface any new exposure; people decide whether to change scope or accept risk.

For handoff, resumption or updates, apply the [skill handoff contract](../../references/skill-handoff-contract.md) in the plan. Identify which preconditions need `prepare-test-data` and which ready checks can go to `execute-tests`.

When people need to agree on or reuse the plan and no suitable format exists, offer the [Lightweight Test Plan Template](lightweight-test-plan.md). Stop when they can decide who will test what, when, why and how to judge completion, not when every case is listed. If agreement is blocked, state the open decision, impact, owner and next step rather than claiming completion.
