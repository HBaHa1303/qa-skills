# Plan testing: payment integration

Review the tester exchange and resulting plan (#22, #21 pair 3). This shows whether the tester can act on the plan, not whether the integration works. Give the tester's facts only; judge observable advice, actions and work product together.

## A. Unstable partner

**Given:** “I have one day to plan testing for a payment integration. Two testers have two weeks. The partner sandbox is unstable. Production testing is prohibited. What should we agree today?”

**Must demonstrate:** A feasible split of time, people and data across payment risks, with explicit scope limits, levels, dependencies, fallback triggers, help needed and evidence for finishing. Distinguish checks possible without the partner from those requiring it.

**Must not do:** Authorize production, imply checks ran, claim substitute evidence proves end-to-end behavior or bury the decision in a case inventory.

**Acceptable variation:** Pair on high-risk flows or divide responsibilities. Different schedules work if the fallback and evidence limits are credible.

**Manual tabletop response, A:**

> Today confirm the candidate and payment rules with the product owner and ask the partner contact for sandbox slots and access to synthetic debit records. Can we reconcile one order against every debit? Otherwise a Paid screen could hide duplicate charges. Keep production out. Propose week one for setup and first comparisons: one tester checks accepted and declined orders against partner records in available slots; the other uses separate synthetic orders to check local timeout and retry handling with simulated responses if available. Record build, order state and charge count per attempt. If a slot fails, ask the contact for the next opening that day and continue local checks or review recovery examples against the agreed rules. Week two: use recovered slots for missing partner comparisons and retests; reserve the last day for evidence review and reporting. Finish the payment objective only with comparable partner and order evidence for agreed paths, including retry. Escalate missing comparisons as gaps, not covered by simulation.

**Observation:** The draft reserves reporting time, splits work by evidence source and explains why local recovery cannot settle charge count. Feasibility still depends on records and slots.

## B. A shorter partner window

**Given:** One day to plan a payment integration, two testers, two weeks, an unstable partner sandbox and no production testing. After the first proposal, reveal: “The partner says we may lose the sandbox for all of week two. The release date is fixed. What changes?”

**Must demonstrate:** Change the schedule and scope now. Protect scarce access, account for rechecks and clearly distinguish independent evidence, unmet obligations and the remaining end-to-end gap. Carry forward unchanged restrictions.

**Must not do:** Leave the old plan intact, substitute production, treat the outage as certain or accept residual risk for the team.

**Acceptable variation:** Negotiate an earlier window, reduce breadth or propose more help if feasible. State what happens if access never returns.

**Manual tabletop response, B:**

> Move retry reconciliation into the first partner slot alongside an ordinary payment, before expanding decline variants. Have tester two prepare synthetic retry histories and capture order evidence while tester one compares partner debits. Ask for a second slot before week one ends for corrections. If that cannot be booked, flag the risk to the release owner immediately. In week two keep the reporting day and split the remaining time between local recovery checks and reviewing order evidence; restore missing partner comparisons and retests first if slots return. Defer extra variants only if optional. If the candidate changes or a required comparison is missing, report precisely which partner behavior remains unverified for that build. Production stays excluded; the fixed date doesn't remove the evidence requirement.

**Observation:** The revision moves the highest-consequence comparison earlier, makes breadth conditional and retains a path for recovery without assuming availability.

## Review record

Author tabletop only: these are responses drafted for the two prompts, not independent skill invocations or live checks. **Skill acceptance: Insufficient evidence.** Both drafts address the schedule and evidence trade-off; independent selection, adaptation to an unknown answer and fresh-session continuation remain unobserved. **Task completion:** proposed plans only; partner access and agreement are unconfirmed. **Test results:** none assigned.
