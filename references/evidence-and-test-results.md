# Evidence & Test Results

When records conflict or leave a claim open, find the smallest missing link between **what should happen**, **what was seen** and **the conditions in which they can be compared**.

## What claim can this source support?

- For an expectation, check who can decide the rule and whether the approved version governs this build, channel, state and time. If two applicable sources disagree, show one concrete consequence and take it to the rule owner. A screenshot may show the current discount without deciding which discount is owed.
- For an observation, preserve source, time, build, action, relevant history and conditions. A tester’s specific account can be sufficient; a reference to an unavailable recording alone supplies no observation of its contents. Attribute what the tester says separately from anything you inspected.
- Ask what the signal measures. A screen saying “sent” is evidence about the displayed state, not proof of delivery. An inbox observation may establish arrival without identifying when a message was queued. Use permitted corroboration only when it changes a decision.

## Which comparison is defensible?

| Evidence for one assertion | Conclusion and follow-up |
| --- | --- |
| Reliable observation meets the applicable rule | **Pass**, limited to this check and these conditions. |
| Credible observation contradicts that rule | **Fail**. Keep the counterexample even if the mechanism is unknown. |
| Known omission with no identified obstacle | **Not Run**. Decide whether the check still needs to run. |
| A known barrier prevents safe, permitted or meaningful execution | **Blocked**. Identify the barrier and how to remove it. |
| Attempt or relevant observation, but no defensible comparison | **Inconclusive**. Identify the rule, observation or reconciliation needed. |
| Unclear whether anyone performed the check | **Unknown execution status**: a record gap. Seek a run account rather than assigning a result. |

Distinguish an obstacle to performing a check from uncertainty about evidence already collected. An unavailable mailbox can block an inbox inspection while a completed observation window with no delivery deadline leaves a delivery claim inconclusive. A coverage gap describes what remains unverified, not the reason a particular check stopped.

## When observations disagree

Separate different attempts before reconciling accounts of the same one. For competing reports of one event, check identifiers, clock alignment and what each person saw. Keep incompatible accounts visible if neither can settle the comparison. For different attempts, judge each on its own evidence.

For example, a correct search in eight seconds supports correctness. Without a timing basis, record a latency concern and possible user harm; a requested timing verdict is Inconclusive. An applicable five-second limit **per request** makes that observation a Fail; a three-second retry can Pass without overturning it. A percentile objective instead needs a comparable population, not a verdict from one sample.

Keep each result alongside any project summary. Absent project rules, a required Fail makes the overall result Fail; all required assertions must Pass for an overall Pass. Otherwise show unresolved parts without a severity ordering. A failed assertion warrants assessing whether the product, data, environment or another factor explains the discrepancy; it is not itself a diagnosis. Nor does a Pass establish a fix outside the original failure conditions.