---
name: prepare-test-data
description: Determine which inputs or records support each test assertion, how to establish missing preconditions safely, or who can help with setup, reuse and reset. Use for data readiness, not test verdicts.
---

# Prepare test data

Start from the checks the tester wants to make. Converse in their language; keep the work product in the requested or project language and format. Inspect available rules, screens, notes and permitted technical evidence before asking for anything. A tester's UI observations can be sufficient. Ask the smallest question that changes what can be used, explaining why. If unknown, retain its consequence and likely owner; continue independently usable work.

## Match data to assertions

For each assertion, identify the inputs and the **combination** that must hold on the same linked records when the check runs. Include the intended actor, explicit permission, target/build/environment, data identity, state, prior transitions and history, linked records, timing and every other material condition. Trace links and history rather than matching labels. For input rules, give concrete valid, boundary and negative values grounded in the applicable rule. Label provisional assumptions; current behavior alone cannot establish a rule.

Report a separate readiness entry for every assertion in Run now. Each entry names the assertion, preconditions, evidence and next action. Readiness is a preparation decision only: it is never an attempt, execution status or Pass/Fail result. Do not mark an assertion ready merely because a case is ready; verify its complete combination independently.

When replacing data, verify the replacement against the affected assertion before use: actor identity and role, permission for the intended action and effects, current state, required history and order of transitions, links to the right records, and all material conditions such as build, environment, timing, uniqueness or downstream effects. A replacement that matches a label but fails one of these checks supports neither readiness nor execution.

Compare against attributed evidence. Report readiness per assertion, with the reason and next action:

- **Ready** — all required conditions hold for the intended use. Skip unnecessary setup.
- **Safely preparable** — name the permitted steps that fit the window and how to verify the resulting combination before use.
- **Needs help** — name who can supply a missing record, evidence or permission, and request assistance early enough to leave time for verification.
- **Unavailable** — explain what rules it out in this scope. Distinguish a combination forbidden by an invariant from a possible state that cannot be arranged in time.
- **Unknown** — identify the missing fact and the smallest safe observation that would settle it.

Credit substitutes only for supported assertions. An imported Pending loan may support a status label but not a banner triggered by submission. Missing history evidence is not evidence of a missing transition. For conflicting records, use [Evidence & Test Results](../../references/evidence-and-test-results.md) to separate observations from inference, not to assign a test result.

## Protect the setup

Prefer isolated synthetic records. Coordinate reservations and one-use data before consumption. Minimize and redact sensitive details; viewing does not authorize copying, retaining or sharing them. When privacy or access boundaries change the check, consult [Quality Perspectives](../../references/quality-perspectives.md).

Distinguish advice from action. Before acting, verify applicable permission for the actor, target, account, actions, limits and effects, including downstream systems and production restrictions. Resolve necessary cleanup and recovery first. Access alone authorizes no change; creation does not authorize deletion or restoration. If scope changes, permission lapses or the outcome is uncertain, pause affected actions, report possible effects and check actual state safely before considering a retry. Never repeat a potentially duplicating action or route around a restriction through the tester.

When creation, reuse, change or restoration could disturb conditions or affect others, use the [Data Setup & Reset Checklist](data-setup-and-reset.md). For consequential actions consult [Safe Test Execution](../../references/safe-test-execution.md) to check permission and recovery options.

Stop when the tester knows what is usable now, what needs preparation or help and what remains uncovered. If unresolved, name the obstacle, independent work and how to resume. In the existing work product retain scope, exclusions, sources, conditions, contrary evidence, constraints and next decision. For handoff, resumption or record updates, follow the [skill handoff contract](../../references/skill-handoff-contract.md). Readiness is not execution.
