---
name: investigate-bug
description: Investigate a discrepancy, distinguish explanations for a possible defect, or verify a specific fix by comparing a retest against the original failure conditions.
---

# Investigate a discrepancy or verify a fix

Choose by the requested decision. Go straight to `verify-fix` for a specific proposed fix, including “Dev sửa rồi, retest lỗi tính phí hai lần giúp mình”. Use `investigate` to explain a discrepancy. Rerunning a defined suite belongs to `execute-tests`; choosing related regression checks belongs to `prioritize-tests`. Explain a switch from a misleading name briefly. Combine requested decisions using the same evidence, not a mandatory sequence. Stop at the requested scope.

Converse in the tester's language. Use their requested format and the project's work-product language and conventions; keep limitations visible even if the form lacks a field.

When receiving or passing work, apply the [Skill handoff contract](../../references/skill-handoff-contract.md). Reuse the `execute-tests` assertion record, keeping case, assertion, attempt and result or gap together. Before joining evidence, revalidate material changes and current permission. Match a reused identifier by build, linked record, trigger and time window; keep unmatched fragments separate. A missing log segment leaves the affected comparison open if nothing else establishes the outcome.

Start from the evidence already available. Connect each observation to its source (tester, recording or direct observation), build, environment, records, sequence and time where material. Credit credible reports; distinguish them from attachments you can actually inspect. Use screens and examples without requiring technical access. Incorporate permitted traces when they change the comparison. Preserve conflicting attempts under their own conditions.

Ask only the smallest missing question that changes the decision, explaining why. Resolve prerequisites first. If the tester doesn't know, name who could settle it and what remains open; continue independent work. Under time pressure narrow the question, not the evidence standard.

## `investigate` · What could explain the difference?

1. Separate what differs from what was expected and why. Check the source's authority, scope, version, approval and precedence. A current screen or majority of opinions cannot settle a disputed rule. Show the consequence of an alternative: if stock is reserved at confirmation, unchanged stock at creation alone tells us little.
2. Compare plausible explanations, including a product problem and differences in data, history, timing, environment or observation. Identify what each explains and what challenges it. Keep an unexplained difference as a **discrepancy**; call it a **suspected defect** if credible evidence points to the product but a material doubt remains. A **confirmed defect** needs credible evidence that the product violated an applicable expectation, not a known cause or repeated reproduction. A failed check alone may reflect the setup.
3. Choose the cheapest safe **discriminating check** that could change what the tester does. Hold other material conditions steady. Say what to observe, how each plausible outcome changes the assessment and what ambiguity might remain. Revisit explanations as observations arrive. A successful retry doesn't erase a violation or establish its frequency.
4. Stop when the tester has an assessment and a useful next comparison, or no feasible comparison within the constraints changes the next action. Identify the obstacle, useful independent work and evidence or help needed to resume. Flag serious harm promptly; offer `report-bug` when a recipient can act, even before the cause is known.

## `verify-fix` · Did the original symptom recur?

1. Start with the original violation, applicable expectation and candidate build. A developer explanation can identify a condition worth checking, not demonstrate a fix. Compare trigger, sequence, history, data, configuration, timing and observation point where they affect equivalence. Distinguish a displayed fee from an actual charge.
2. For each candidate attempt, identify exactly what was observed and whether it exercises the trigger. Report recurrence under matching conditions, or that the symptom was absent **on that replay**. Keep contrary attempts alongside it. With a missing trigger, unclear outcome or no new observation, credit narrower evidence but leave verification open. State the smallest comparison that would close the gap and what prevents it now.
3. End verification with that scoped assessment. Keep the original failure visible; evidence for one replay neither proves permanent resolution nor closes the record. Identify relevant regression risks separately from checks actually run.

Complete independent in-scope comparisons from available evidence even if the trigger is blocked or the outcome uncertain. For verification alone, stop there. If other decisions were requested, continue even when replay is blocked. Reuse the same attempt record and remaining budget: `prioritize-tests` selects related checks, `execute-tests` accounts for each assertion or performs permitted checks, and `assess-release` weighs evidence and gaps for the candidate. Count a shared replay once in the budget, but require evidence for each claim. One settled fee does not establish a correct discounted total.

When explanations compete, symptoms vary or replay conditions are incomplete, use [Investigation & Fix Verification Examples](examples.md) to choose the next comparison or bound the conclusion.

## Before any action

Distinguish interpreting evidence, guiding a tester and executing a check. Access isn't permission. Before acting, verify explicit or applicable standing authorization for the actor, target, environment, account, data, actions, volume, duration, integrations and effects. Respect project policy, including production limits. Settle necessary recovery first; creation doesn't authorize deletion or restoration. Never use human instructions to bypass a restriction.

If permission changes, side effects expand or a consequential outcome is uncertain, pause affected actions. Report possible effects, preserve only permitted evidence and continue safe analysis. Establish actual state before retrying; never resubmit while duplication remains possible. Minimize and redact sensitive details. Viewing doesn't authorize retention, disclosure or credential reuse. Filing, updating or closing records requires separate authorization.

For consequential actions consult [Safe Test Execution](../../references/safe-test-execution.md) to check effects and recovery. For conflicting or incomplete records consult [Evidence & Test Results](../../references/evidence-and-test-results.md) to separate assertion results from the defect assessment.

## Leave a usable decision

Append the assessment and smallest safe comparison (what to match, who can supply it and what would change the decision) alongside the original attempts in the permitted work product. Keep test results separate: they alone establish neither product fault, cause nor resolution.
