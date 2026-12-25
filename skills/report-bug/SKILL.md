---
name: report-bug
description: Draft or improve a bug report, investigation request, rule clarification or risk notice from test observations. Use when someone needs to act on a discrepancy, including an intermittent one, even before the cause is known.
---

# Give the recipient something they can act on

Start from the requested decision, not the word “bug.” Draft for the person who can take the next action. If the tester instead wants to distinguish causes or verify a proposed fix, explain the switch to `investigate-bug`. When both are requested, share the evidence and draft as soon as someone can act.

Read the available notes, rules and permitted evidence first. Converse in the tester’s language; write in the target project's language and requested or applicable format. Ask only the smallest question that changes the recipient, claim or action, explaining why. If unknown, record the consequence and who could resolve it. Continue with the supported parts.

When receiving or passing work, apply the [Skill handoff contract](../../references/skill-handoff-contract.md). Reuse the `execute-tests` assertion record in place. Append the proposed assessment and its basis separately from each relevant case, assertion, attempt and result or gap. A result alone establishes neither product fault, cause, resolution nor authority to close.

## Make the claim checkable

- Identify the affected path, build, setting, relevant data and sequence. Describe the actual attempt rather than promising that the steps always reproduce it. Attribute what was seen and when to the tester, a recording or direct observation; label interpretations separately. Credit credible reports without claiming to have inspected inaccessible material.
- Compare expected and actual behavior under those conditions. Cite the rule's authority, version and scope or say what's missing. A credible product violation of an applicable rule warrants a **confirmed defect** report even if the cause is unknown. A failed assertion alone need not establish product fault.
- Preserve contrary attempts alongside the violation, noting any differences in conditions. One incorrect fee followed by five correct fees under apparently comparable conditions supports an intermittent symptom, not a production frequency or proof of a fix. Report now rather than waiting for another failure. For mixed records, use [Evidence & Test Results](../../references/evidence-and-test-results.md) to separate assertion results from defect assessment.
- Explain **severity** through harm, extent and recovery; explain **priority** through urgency, exposure and business timing. Separate observed harm from possible consequences. Give the recipient a specific action and the evidence that would settle any material unknown.

If a violation is not established, choose the request the evidence supports:

- Sources differ without pointing to product fault: describe the **discrepancy** and ask the evidence owner for the smallest comparison that could reconcile it. For a reused key, match build, order and time before counting events together.
- A discrepancy credibly suggests product fault but the environment or data may explain it: label it a **suspected defect** and request investigation, naming what would distinguish the explanations.
- The rule is missing or disputed: show the concrete difference and alternative outcomes in a clarification request to the rule owner. Current behavior alone does not establish policy.
- Harm is plausible but the affected path is unverified: draft a risk notice naming exposure, the evidence gap and a feasible precaution or check. Flag urgent consequences promptly without accepting the risk.

Use the existing form, retaining limitations in the nearest relevant field. If there is no suitable format and structure helps, use the [Defect Report Template](defect-report-template.md). Prose is enough for a short request.

## Keep control with the tester

Minimize details before quoting or linking evidence. Prefer a relevant redacted excerpt to an entire screenshot or log. Viewing does not authorize retention, disclosure, credential reuse or more access. Produce a draft only: sending, filing, updating and closing each require applicable permission. Do not run a retry to complete a report. For proposed actions with external effects, consult [Safe Test Execution](../../references/safe-test-execution.md) to check scope and recovery.

Stop when the recipient can act at the stated confidence. If even a useful request is blocked, say why and what would unblock it. Keep the scope, exclusions, attributed evidence, limits and next decision in the draft for reuse. On resuming, recheck only material changes and permissions; neither authority nor results transfer to a new context by default.
