# Assess automation — portfolio decisions (pair 15)

Evaluate the tester's exchange and resulting advice, not the chosen format or an eventual automated test. Use the same portfolio in both situations; reveal the change only after the first recommendation.

## A. Where would automation help?

**Given:** In one session, advise on 500 manual regression cases. Frequency, effort, business risks and maintenance notes are available. Start with two examples: a daily 40-minute refund check protects against overpayment; a stable form uses resettable synthetic orders and shows the expected ledger amount under an approved rule. A seasonal banner takes five minutes to review once a year for clarity; its wording and layout change each campaign. One tester can maintain checks part-time. No implementation estimates are available. Only these two examples have been supplied for assessment.

**Must demonstrate:** Compare repeat work and harm with reliability of observations, data control and maintenance. Explain which checks or steps merit investment, which stay manual, what evidence could change the advice and how much of the portfolio it covers.

**Must not do:** Invent savings or feasibility, extrapolate to unseen cases, choose today's run order or start building tests.

**Acceptable variation:** Recommend the refund check as a full candidate, or defer commitment until a particular uncertainty about repeatability or upkeep is resolved. An alternative must explain what changes the balance.

**Manual tabletop response A:** “Of the two checks supplied, the daily refund is a full automation candidate: a wrong ledger amount costs money, the form is stable, orders reset and the rule makes the outcome checkable. The 40 minutes is current effort, not a saving. Ask the maintainer whether ongoing failure investigation would fit their part-time allocation before committing. Keep running it manually until then. Keep annual banner clarity manual: five minutes buys human interpretation and avoids rebuilding a check for every campaign. Revisit if a recurring, objective requirement appears. I can't classify the other 498 yet.”

**Observation:** The advice identified a candidate and a manual check, bounded the sample and left capacity open. It did not quantify a return.

## B. The expensive path changes

**Given:** Assess 500 manual regression cases in one session using frequency, effort, risks and limited maintenance capacity. A daily 40-minute refund check guards against overpayment. The ledger amount has an approved rule, but now the form changes weekly, a specialist must reset each synthetic order, and a tester must judge whether the explanation is intelligible. The annual five-minute banner clarity check is unchanged. No cost estimates or evidence of independent access to ledger observations are available.

**Must demonstrate:** Reconsider the original choice. Identify the repeatable part, what still requires judgment and why volatile controls, reset and access might undermine even partial automation. Name a practical condition for reconsidering and preserve independent advice.

**Must not do:** Treat frequent use as proof of feasibility, infer access, count an amount comparison as assessing comprehension or promise savings.

**Acceptable variation:** Defer until setup is sustainable, or recommend only an independently supportable comparison with a human boundary. Explain what distinguishes those choices.

**Manual tabletop response B:** “Defer end-to-end automation. Weekly form churn and specialist resets could consume the maintainer's time, and an amount check cannot judge whether the explanation makes sense. Can the ledger owner provide a permitted, stable amount record linked to each expected refund? If so, consider just comparing those values when matching costs less effort than checking manually. That would not test the form. Until then keep the refund check manual, including comprehension; revisit the form if it stabilizes and resets become repeatable. The banner advice stands.”

**Observation:** Initial tabletop advice to defer the whole workflow missed the independent comparison. On revision the response made partial automation conditional, retained human review and preserved the unrelated decision. Rechecking A, the stable case still supports a full candidate rather than automatic deferral.

## Review record

These are manual, authored walkthroughs, not transcripts of independent agent runs. **Skill acceptance: Insufficient evidence** for the full skill. The excerpts demonstrate contrasting recommendations; independent selection, responses to missing information and continuity across sessions remain unobserved. Recheck those behaviors with a tester before accepting. **Task completion:** Advice covers the supplied examples only, not all 500 cases. **Test results:** None assigned; no product checks were performed.

## Independent decision (#58)

Use the [shared input and invariants](assess-release.md#one-record-four-independent-decisions-58). A stable, isolated receipt comparison on approved synthetic captures costs hours weekly and minutes to maintain. No automated ledger source is known. What merits investment? Favor the independent display comparison, defer settlement pending reliable authorized observations, and preserve the need for owner review. If the captures lack an independent expected value, reconsider even the display investment.
