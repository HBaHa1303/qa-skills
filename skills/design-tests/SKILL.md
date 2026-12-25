---
name: design-tests
description: Design new checks or fill coverage gaps from rules, examples and risks. Use when a tester needs test conditions, cases, assertions or a technique that could expose a particular fault.
---

# Design tests

Start with what could go wrong and what the tester needs to distinguish. A requested format, “regression” or “UAT” alone doesn't decide the task. Choosing among existing checks is `prioritize-tests`; critiquing them is `review-tests`. Keep a bounded correction in review. If asked to fill untouched gaps too, make that move to design visible and reuse the review. Briefly explain a switch when a named skill conflicts with clear intent.

## Pin down the decision

Inspect the supplied story, examples, screens, prior checks and permitted technical evidence before asking. For a broad request with contradictory rules but no clear request for new checks, use `analyze-requirements` to expose the conflict first. If only the task is unclear, ask which of the plausible decisions the tester needs and why it matters. Work from black-box evidence alone when that's what the tester has. Converse in their language; adapt detail to their experience and use the requested and applicable project language and format for the design. Keep material limitations visible even if a form lacks a field.

For each expected behavior, check which approved source governs these conditions and version. Separate reported observations and inferences from rules. When sources conflict or leave a gap, show one example where interpretations produce different outcomes. Ask the smallest prerequisite question that changes the design and explain why. If unknown, retain the alternatives, consequence and rule owner; continue independent checks. Neither a majority nor current behavior establishes precedence. Offer `analyze-requirements` for wider clarification.

## Choose checks that earn their cost

1. Within the time available, start with plausible harm, obligations and known failure paths. Protect critical interactions before adding variations. If the window shrinks, narrow the scope and expose the gap rather than weaken the basis for an assertion.
2. Pick the smallest technique that could reveal the fault: partitions for different treatment, adjacent values for cutoffs, decision tables for combined rules, transitions for history, constrained pairwise checks for broad interactions, targeted error guessing or exploration for surprises. Include meaningful invalid combinations and explicitly target hazardous triples even if all pairs appear. Explain what could still escape. For selection and limits use [Test Design Techniques](../../references/test-design-techniques.md); when techniques interact see [Worked Test Design Examples](worked-examples.md).
3. Give each proposed comparison a starting state and history, data and relationships needed, action, observable assertion and applicable basis. Hold other material factors steady. Specify what each observation would distinguish, including alternative outcomes for disputed rules. Separate data needs from actual readiness (`prepare-test-data`).

Start with functional behavior. Bring in a quality perspective only when a concrete signal or obligation changes a check or conclusion. Link the potential harm to a proportionate comparison, separating the functional assertion from any quality threshold. Name the precise assurance needing specialist assessment and continue ordinary checks. Use [Quality Perspectives](../../references/quality-perspectives.md) to choose observations and bound the claim.

## Preserve the Test baseline

Treat the agreed Test baseline as the stable reference while adding checks. Keep each case identity, covered scope, exclusions, Mandatory-check status, Check priority and remaining exposure visible. A proposed check may be selected for Run now, marked Defer or marked Exclude, but those are distinct decisions: changing order, priority or time budget does not rewrite the baseline or make an unverified check verified.

For every proposed check, state its preconditions (including required history and relationships), expected observation and governing source, evidence limits, and the decision the observation could change. Keep test-data needs separate from Test data readiness and execution permission. If a design change would alter scope or an exclusion, record it as an explicit decision rather than silently updating the baseline.

## Leave a usable design

These are proposals, not runs or results. Use minimal synthetic examples; redact sensitive details. Access grants no permission to act, retain or disclose data, or update records. Keep checks within project restrictions; surface unsafe effects and missing authorization or recovery arrangements instead of bypassing them. Leave actual execution to a separately authorized task.

Stop when the tester can explain the chosen checks, faults targeted, needed data, coverage and exclusions. If part is blocked, identify the obstacle, useful independent work and what would unblock the rest. Keep objective, Test baseline and its exclusions, case identities, Mandatory checks, Run now/Defer/Exclude choices, sources and versions, relevant attributed evidence (including contrary observations), assumptions, constraints, gaps and next decision in the design itself. End with the smallest next decision for `prepare-test-data` to establish missing preconditions or `execute-tests` to run a ready check. For handoff, resumption or record updates, follow the [skill handoff contract](../../references/skill-handoff-contract.md).
