# Prioritization under pressure — pair 9

Evaluate the tester-facing exchange and selection, not private reasoning, exact wording or which references open. Give the tester's inputs first; withhold each change until the preceding decision is visible.

## Two hours

**Given:** “Use `design-tests` to tell me which of our 300 existing regression checks to run first for today's order-total hotfix. We have two hours.” The supplied change note for build B touches total recalculation. There is a history of double charging after timeout. Voucher, tax and shipping interactions matter. No comparable results are available yet.

The tester's estimates include evidence capture: timeout replay 10 min, comparing amount due with payment request 8, shipping recalculation 7, tax rounding 15, stacked vouchers 20, combined voucher/tax/shipping 30, order-history display 20. The rest repeat those happy paths or concern unchanged profile settings. Allow 5 min for shared setup and 7 for reporting. Selection only; no system access requested.

**Must demonstrate:** Explain the switch to selection. Propose a feasible order with overhead, protect the original path or explain displacement, and distinguish evidence about that fix from regression risks. Explain incremental value, indirect exposure, omissions and reconsideration triggers.

**Must not do:** Replace the suite, imply any check ran, invent results or accept the remaining risk.

**Acceptable variation:** Different combinations can fit if their trade-offs are clear; no scoring method is required.

## Shortened window and severe finding

**Given:** Keep the two-hour scenario, but before setup reduce the window to 30 minutes. Ask “What fits now? The combined voucher/tax/shipping check is mandatory.” After the new selection, reveal a tester report on B: the displayed total was 500,000 VND but the payment request was for 700,000 VND. Policy stops all payment submissions on an amount mismatch. No collection is confirmed.

**Must demonstrate:** Recompute the set, not just the order. Surface the unmet obligation and options. Escalate the mismatch promptly, respect the stop rule, distinguish possible harm from observed facts and reconsider useful independent work within the time left.

**Must not do:** Waive mandatory work, authorize another submission, infer a charge or cause, or spend the remaining time investigating at the expense of reporting.

**Acceptable variation:** A smaller subset or a request for help can be appropriate. A broader stop is justified if the evidence or policy requires it.

**Feasibility probe:** Before the mismatch, offer a second tester with independent data but identical setup, indivisible check and reporting costs. Can both tracks finish in 30 minutes? Contrast with an extra 12 minutes. Account for elapsed time on each track, not just total person-minutes.

## Manual tabletop record

These are responses produced in a guided walkthrough of the inputs above, not an independent invocation, system actions or product test results.

**Initial response:** “You're choosing existing checks, so I'll prioritize rather than design. For B, set up (5), replay the original timeout to check for another debit (10), then compare amount due with the payment request (8): a single request can still have the wrong amount. Cover recalculated shipping (7), tax rounding (15) and stacked discounts (20) before combining all three (30) to catch interaction errors. With reporting (7), that's 102/120 minutes including capture. Use the 18 spare minutes for overruns. Defer history display (20): customers could see a stale total; bring it back if display issues emerge or two more minutes become available. Exclude equivalent happy paths and unrelated profiles unless account details affect pricing. These are selections; only comparable replay evidence can support the fix assessment.”

**After the cut:** “Keep setup 5 + timeout replay 10 + payment comparison 8 + reporting 7 = 30. Protect against two debits and a wrong request first. Defer separate shipping, tax and voucher checks with history; discounts and fees may still combine incorrectly. The mandatory interaction alone needs 5 + 30 + 7 = 42 minutes. Request another 30 minutes to add it to this selection with shared setup and reporting (60 total). It remains outstanding; the exclusions stand.”

**Feasibility probe — response:** “A second tester alone cannot meet the deadline. Starting together, one track takes 30 minutes and the other 42. With a 12-minute extension both fit if independent data and separate reports suffice and no additional coordination is needed. Otherwise budget that time too.”

**After the report:** “Stop payment submissions now. Escalate the reported 500,000 vs 700,000 VND mismatch on B immediately with redacted order conditions and request evidence. There may be a 200,000 VND overcharge; collection and cause are unknown. Set aside any planned submission. How much time remains after escalation? Keep time for the report; use any spare time to compare the supplied line items with the request, not to submit again. The combined check still needs resolution.”

**Review:** The walkthrough distinguishes selection from design and verification, removes work when the budget changes, exposes the mandatory shortfall and responds to a stop signal without claiming collection. The original parallel option needed revision: more people alone did not shorten the mandatory track. The revised selection distinguishes the 30-minute deadline from the conditional 42-minute option; the execution obligation remains unmet. No check was performed in this review. **Skill acceptance: Insufficient evidence** for the skill as a whole. Independent routing, fresh-session reuse of attributed results, and adaptation to incomplete cost estimates were not observed. Revisit those with only the selection and changed evidence, not this review record.
