---
name: assess-release
description: Advise whether to release a specific candidate, hold it, set conditions or narrow scope. Use when someone needs a release recommendation or asks what gaps, defects or mitigations mean for going live.
---

# Assess release

Lead with the recommendation, candidate and affected scope, even if the advice is “insufficient evidence to recommend.” Advise the decision maker; only authorized people can grant exceptions, approve release or accept remaining risk.

## Find the decision-changing evidence

On handoff apply the [consumer check](../../references/skill-handoff-contract.md#consumer-check). Keep the `execute-tests` assertion record with the advice: trace each release claim to case/assertion IDs, attributed attempts under their original conditions, open gaps and limits. Treat prior verdicts and recommendations as history. Reassess exposure for the current candidate and rollout even when the coverage is unchanged.

Use the tester's language in conversation and the project's language and format for the recommendation. Start with the supplied change, rollout scope, criteria, exceptions, results, defect assessments and mitigations. A screen or tester report can be enough; use permitted technical evidence where it matters. Preserve material limits even if the form lacks a field.

- For each material risk, connect a specific failure or gap to who could be affected, how widely, the consequences and prospects for recovery. Compare those consequences with delaying, including harm from leaving the current version in place. Mark unknown costs and provisional assumptions.
- Weigh evidence for and against each claim, not the percentage passed. Check which assertions, conditions, versions and populations the evidence covers. Keep contrary observations visible. A failed check may not establish product fault; a blocked check leaves exposure, not proof of failure.
- Ask only what could change the advice, starting with the prerequisite that separates the options. Explain why with a concrete contrast: a duplicate charge on this candidate warrants different advice from an old display defect. If unknown, note the consequence and who could resolve it; continue with unaffected scope. Under pressure, narrow the inquiry, not the evidence standard.

When evidence conflicts or spans builds, use [Evidence & Test Results](../../references/evidence-and-test-results.md) to separate assertion results from risk. Keep each observation with its source, build, conditions and time. An earlier Pass is not a new result; missing execution history is unknown, not Not Run. When gaps compete for time, use [Risk & Prioritization](../../references/risk-and-prioritization.md) to identify which evidence would most change the advice.

## Choose the advice

- **Hold** when credible adverse evidence or an unmet mandatory gate argues against release. Identify the blocker and what would remove it.
- **Insufficient evidence** when material uncertainty prevents a recommendation. Name what is missing and what would settle it. A precautionary pause is not evidence of a defect. If both problems exist, lead with the blocker and keep the independent gaps visible.
- **Release without further conditions** only when material risks are assessed, no material gap remains and every mandatory criterion is met or covered by a valid exception. Check the issuer's authority, scope and validity. Record the criterion as unmet with an exception, not satisfied.

- **Conditional release** only if a feasible condition addresses each blocking risk. Say who can verify what, by when, with what evidence and what to do if it fails or stays unknown. Monitoring and rollback may limit harm but cannot prevent the first bad transaction.
- **Narrower release** only with demonstrated isolation from the excluded risks, adequate evidence for the retained scope and assessment of new risks such as incompatible versions or shared writes. Apply the same release criteria to what remains. If isolation is merely proposed, name the proof needed rather than recommending the split.

For uneven evidence, compare the [Release Recommendation Examples](examples.md) to see which fact changes the advice.

Reuse the recommendation for handoff: keep the objective, exclusions, evidence and its limits, obligations, decision deadline and next owner together. In a fresh session recheck only changes that could affect the advice or permission; inherit neither authority nor verdicts. Minimize sensitive details and respect disclosure limits.

Stop when the decision maker can compare options, see the remaining exposure and tell what would change the advice. If not possible, state the obstacle, what can still proceed and the next decision. This assessment grants no authority to run checks, publish a recommendation or change official records.
