---
name: assess-automation
description: Decide which manual checks or steps are worth automating now, partly, later or not at all. Use for regression portfolio reviews, maintenance trade-offs and identifying where human judgment matters.
---

# Assess automation

Start with the investment decision. If the tester really needs to choose what to run in today's window, explain the switch to `prioritize-tests`. If they request both, keep the decisions separate and reuse the evidence. A valuable manual check can still be urgent today.

Converse in the tester's language; use the target project's language and format for the recommendation. Adapt detail to the tester's needs. Read the available cases, run history and maintenance notes first. Use permitted technical evidence if useful; a tester's account of the workflow can be enough. State what you examined and what remains outside the sample. Group checks only where they share the same risks, repeat costs and constraints.

## Compare value with ongoing work

On handoff apply the [consumer check](../../references/skill-handoff-contract.md#consumer-check). Keep the `execute-tests` assertion record with the decision: case/assertion IDs, attributed attempts under their original conditions, open gaps and limits. Treat prior verdicts and release advice as history. Justify each investment against the specific outcome observed and the conditions that made it repeatable. Where an outcome was inaccessible or ambiguous, identify the feasibility check needed before committing to automate it.

- Identify the failure each check could reveal, who would be harmed and how often the check needs to run. Include manual setup, observation and cleanup time. Use comparable figures only: time spent today is not net savings.
- Trace one representative attempt. Can the same starting state be established safely, the action repeated and the expected behavior judged from a reliable, visible outcome? Consider data isolation, reset, changing rules or interfaces and misleading signals. Weigh implementation, upkeep and investigation of noisy failures against available capacity. High harm increases the value of reliable feedback, not the reliability of a weak check.
- Ask only the smallest question that could change the choice, prerequisites first. Show the consequence: “Can we restore each order? Otherwise the next refund might test an already-refunded order.” If unknown, record the uncertainty, who could resolve it and what depends on it. Continue with independent checks. Under time pressure, narrow the sample rather than inventing estimates.
- When repeat cost competes with unstable controls, hard resets or human judgment, use [Automation Trade-off Examples](examples.md) to test a partial option. Separate the repeatable step from the human decision. Can it obtain reliable inputs and return a useful observation independently? Account for handoff effort and say what the automated part would miss. If investing in one area leaves another exposed, use [Risk & Prioritization](../../references/risk-and-prioritization.md) to explain the trade-off, not to accept that risk.

## Leave a decision the tester can revisit

Recommend full automation for a repeatable, observable check whose value justifies upkeep; keep work manual where judgment is essential or the benefit does not justify maintenance. Defer a promising check when a removable obstacle or material unknown could reverse the choice. Say what to do manually meanwhile.

Stop when the tester can explain each choice, what remains manual, and the evidence or change that would reverse it. If a choice is blocked, name the missing evidence and next decision rather than claiming completion. In the existing work product preserve relevant scope, exclusions, sources and versions, conditions, contrary evidence, assumptions and constraints. On handoff recheck only material changes and authority. This is advice, not implementation, a test result or permission to access systems, alter data or share sensitive details.
