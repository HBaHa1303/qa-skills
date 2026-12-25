---
name: learn-from-production-bug
description: Compare a production defect with actual pre-release checks to decide what to change in testing, including when a seemingly matching case passed. Use for learning from escapes, not diagnosing the live incident or verifying a fix.
---

# Learn from a production bug

Answer **what should change in testing, and why?** Converse in the tester's language. Follow their requested format and the project's work-product conventions. Match the depth to the decision and time available.

## Reconstruct the consequential difference

On handoff apply the [consumer check](../../references/skill-handoff-contract.md#consumer-check). Keep the `execute-tests` assertion record with the decision: case/assertion IDs, attributed attempts under their original conditions, open gaps and limits. Treat prior verdicts and release advice as history. Tie each change to the difference between incident and checked conditions. If an assertion was specified but blocked, address the obstacle before adding another case.

Read the supplied timeline, observations, applicable rules and run records first. Work from a tester's account or screenshots alone if necessary; use permitted technical evidence when it resolves a difference. Attribute each observation to its source and conditions. Distinguish the observed harm, the expectation and its authority, and any proposed explanation. Keep contrary evidence visible.

For each material assertion, put the incident beside **what actually ran** before release. Compare build and configuration, linked records and history, sequence, timing and retries, and what was observed, where and for how long. Was the same outcome checked? A correct checkout total on screen says little about later settlement. State which campaigns and conditions the comparison covers and which it excludes.

Use only necessary, redacted details. Reviewing evidence grants no permission to retrieve more data, replay transactions, publish findings or update records. For retry scenarios prefer existing traces or a simulation with no external effects. A timeout or elapsed delay cannot establish failure. Before any consequential retry, require permission and an authoritative state check that rules out duplication; otherwise pause and seek reconciliation. For consequential follow-up actions, consult [Safe Test Execution](../../references/safe-test-execution.md) to identify required permissions and recovery limits; keep recommendations separate from action.

## Decide what the record supports

- Credit the paths and assertions actually checked. Name the relevant conditions or assertions still unverified. For example, a complete log of display checks alone establishes a settlement coverage gap; seeing one display check does not rule out another run that checked settlement. An inventory entry alone leaves execution status unknown, not Not Run.
- Credit a recorded Pass to its own scope. If comparability is unclear, name the evidence gap rather than assuming the condition was tested or missed. Even comparable successes can coexist with a production failure. Treat possible escape explanations as hypotheses; say what would distinguish them. For conflicting observations or incomplete histories, use [Evidence & Test Results](../../references/evidence-and-test-results.md) to separate results from coverage and defect assessment.
- Ask only the smallest question that changes the improvement, explaining its consequence. If the tester doesn't know, identify a possible source or owner, leave that point open and continue independent work. Use [Learning Review Prompts](learning-review-prompts.md) when choosing between changing a check, its setup or its evidence.

## Choose a change

Link each supported gap to a practical adjustment in assumptions, test design, data or evidence capture. Explain what failure the change could reveal, what would show it helped and what it still misses. Prioritize the most consequential learning within the session, not a longer inventory. If the proposed case would repeat the same conditions and observations, explain why it adds little. Improve the comparison instead. Keep the focus on testing decisions, not blame or a full root-cause investigation.

Stop when the tester can choose a change or justify keeping existing coverage. If that decision is blocked, state what can proceed and what would unblock it. Leave the comparison, sources and versions, limits, open hypotheses and next decision in the existing work product. On resumption recheck only material changes and relevant permission; neither permission nor a verdict transfers by default.
