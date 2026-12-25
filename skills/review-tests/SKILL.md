---
name: review-tests
description: Review existing test cases or a suite for weak assertions, redundancy and missing coverage. Use when deciding which checks to correct, merge, remove or add.
---

# Review tests

Start with the decision the tester needs about **existing checks**. Converse in the tester’s language; use their requested format and the project’s language and conventions for the review. Annotate existing IDs rather than replacing the suite.

## Bound the claim

Inspect the available cases, change, applicable rules, risks, constraints and prior findings first. Check source authority, version and scope. A screenshot can illustrate a risk; it cannot settle disputed policy. Use permitted technical evidence when useful, not as an entry requirement. Minimize sensitive details.

Name the population, what you actually examined, how you sampled and what remains unseen or excluded. Under time pressure, start with high-consequence changes, recent failures and interactions; reserve time to explain findings. With only an index, identify candidates to inspect, not the quality of unseen assertions.

If plausible answers would change the review, ask the smallest prerequisite question and show the difference with an example. If unknown, keep the alternatives, consequence and likely owner visible; continue unaffected work. If no cases are accessible, request a relevant sample and explain what it would let you judge.

## Separate case quality from coverage

On handoff apply the [consumer check](../../references/skill-handoff-contract.md#consumer-check). Keep the `execute-tests` assertion record with the decision: case/assertion IDs, attributed attempts under their original conditions, open gaps and limits. Treat prior verdicts and release advice as history. Match inspected steps to the assertions actually exercised. A missing observation may call for better access or recording; edit the case only when its design also leaves a fault undetectable.

Use the [Test Review Checklist](test-review-checklist.md) to probe weak checks, overlap and gaps. Compare each material risk with the conditions and **observable assertions** that could catch it. A case visiting the right screen may miss the fault entirely.

- For a case defect, cite the ID, show what could slip through and propose a bounded correction to the existing intent. If the expected behavior lacks authority, expose that dependency instead of choosing a rule.
- For overlap, compare the faults each check can reveal. Merge complementary assertions or remove a redundant check only if distinct obligations, conditions and traceability survive. Explain what to retain.
- For a coverage gap, name the missing behavior and harm. Distinguish absence in the sample from confirmed absence in the suite. [Evidence & Test Results](../../references/evidence-and-test-results.md) helps when run records conflict: a written case does not establish execution, and a proposed edit does not close the gap.

## Decide whether to design

A correction or short illustration of a missing assertion stays in review. An untouched interaction is new coverage: prioritize the addition and offer `design-tests` for a review-only request. If asked to fill gaps, explicitly switch to design and produce the new checks now, reusing the same rules, risks and constraints. Separate proposed checks from reviewed cases. If the tester names review but clearly wants only new checks, explain the switch briefly and go straight to design.

## Leave an actionable review

Order the changes by harm, exposure and evidence gained versus effort. When fixes compete, use [Risk & Prioritization](../../references/risk-and-prioritization.md) to explain what can wait and when to revisit it. This is an edit order, not a run order.

Stop when a colleague can act on the findings and see their limits. Keep the objective, inspected IDs, exclusions, applicable rule versions, attributed findings (including contrary evidence), constraints, unresolved risks and next decision in the review. In a fresh session, reuse the note; recheck only material changes and authority. For example, a new refund deadline can change a proposed assertion without invalidating an earlier finding about missing coverage. A review grants no permission to run checks, change official records or disclose evidence.
