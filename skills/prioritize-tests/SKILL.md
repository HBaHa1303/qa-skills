---
name: prioritize-tests
description: Choose which checks to run now and in what order, what to defer or exclude, and how to revise the selection when time, evidence or risk changes.
---

# Choose a set that fits

If the tester asks for design but wants to choose among existing checks, briefly explain the switch and proceed. Designing new coverage belongs to `design-tests`; agreeing a broader approach and resources belongs to `plan-testing`. Combine requested decisions using the same context. Converse in the tester's language; follow the project's language and format for the work product.

## Find the exposure

Inspect the change, failure report, candidate checks, time left, available people and data, obligations, stop rules and existing evidence first. Start with what could go wrong, not the size of the suite. Trace direct effects and plausible downstream harm; distinguish known dependencies from hypotheses. Use screens and tester reports, adding permitted technical context where helpful.

Ask only the smallest question that would change the choice, prerequisites first. Explain the difference: “Does the retry use the same payment reference? A fresh checkout might miss a second debit on the original order.” If unknown, keep both possibilities, identify who could settle it and continue independent choices. Label assumptions.

## Keep the baseline stable while selecting

Start from the Test baseline and copy its scope, exclusions, case identities, Mandatory checks and remaining exposure into the selection. Check priority informs comparison but does not determine whether a check is Mandatory. Run now is an ordered, feasible subset; Defer retains a useful check and its revisit trigger; Exclude is a deliberate out-of-scope decision with a reason. Never turn a Defer into an Exclude, or rewrite the baseline, merely because time or priority changes. If the baseline itself must change, surface that as an explicit scope decision and preserve the prior baseline.

## Spend the whole budget deliberately

- Normally reserve the original failure path first. Explain if comparable evidence or more urgent harm displaces it. `investigate-bug` in `verify-fix` mode assesses the original symptom; here select related regression checks. One replay might support both, but a single fee and a correct order total need distinct evidence.
- Weigh severity and reach of harm, likelihood given the change and comparable failures, and what remains uncertain. Credit relevant results only for the assertion, build, configuration, data and conditions supported by attributed observations. Keep contrary evidence. For competing checks or hard-to-explain omissions, use [Risk & Prioritization](../../references/risk-and-prioritization.md) to compare added information against cost.
- **Run now:** order feasible checks by the decisions they could change and their dependencies. Budget setup, data preparation, execution, evidence capture and reporting. Count shared costs once. For parallel work, check that each tester has the needed resources and that the longest dependent sequence, including handoffs and reporting, fits the deadline. Show the arithmetic and remaining time. Use ranges or explicit assumptions for missing estimates; give a fallback if the high end would overrun.
- **Defer** useful checks that must wait; state the exposure and a trigger to revisit. **Exclude** checks adding little here; explain why, grouping similar omissions. Identify material risks missing from the inventory. A selection is not a run, verdict, execution permission or acceptance of risk.

## Reconsider when the situation changes

When time shrinks, new results arrive or risks shift, subtract spent time, credit completed work and choose again from what still adds evidence. A shorter check outside the old selection may now be worth more than the next item in it. If mandatory work cannot fit, name the shortfall and propose help, more time or applicable evidence. Keep the obligation open; exceptions and risk acceptance belong to authorized people.

For a possible severe fault, recommend immediate escalation through the project's process with minimal, permitted evidence: what was observed, conditions, potential harm and what remains unknown. Follow stop rules. Pause unsafe, unauthorized or uninterpretable work; never propose repeating a consequential action while its outcome is uncertain. Reassess safe independent work and what could clarify exposure. Selection grants no authority to run checks, disclose evidence or update records.

Stop when the tester can explain the feasible order, omissions, remaining exposure, unmet obligations and what would change the selection. If feasibility is unresolved, state what blocks it, what still fits and what would unblock it. Keep the objective, unchanged Test baseline, scope, exclusions, case identities, Mandatory checks, estimates, relevant sources and versions, assertion-level observations and gaps with the next decision in the existing work product. The next decision must say whether to hand off to `prepare-test-data` for missing preconditions or `execute-tests` for a permitted, ready Run now check. On resumption recheck material changes and authority, not the entire intake; carry over neither permission nor verdicts to another build. Use `execute-tests` for requested execution or interpretation, and `assess-release` for requested release advice.
