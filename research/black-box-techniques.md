# When black-box test design techniques earn their cost

**Choose the smallest model that can expose the failure you care about.** Ask what must change for the result to be wrong: a category, a cutoff, a combination of facts, or the history of an action? If you cannot yet describe that difference, investigate it before enumerating cases.

This is a selection heuristic, not an empirical ranking. [ISTQB §5.2.3][ctfl] ties scope, technique, effort and coverage to product risk, including likelihood and impact. [ISTQB §§4.1–4.2, 4.4.2][ctfl] classifies the first four techniques below as black-box and exploratory testing as experience-based. A charter can guide exploration of observable behavior using any of the other techniques. [NIST §6.2][nist] treats combinatorial testing, including pairwise, as black-box.

## What the techniques cover

These are the source definitions. The choices and examples that follow are interpretations.

- **Equivalence partitioning** groups values expected to receive the same treatment. Partitions must be nonempty and disjoint. Count distinct identified partitions exercised, including invalid ones. Covering each choice for each input does not cover their combinations. [ISTQB §4.2.1][ctfl]
- **Boundary value analysis** requires ordered, contiguous partitions. Two-value analysis exercises each boundary value and its nearest neighbor in the adjacent partition. Three-value analysis includes both neighbors of each boundary value. State which criterion and boundaries you use. [ISTQB §4.2.2][ctfl]
- **Decision tables** relate conditions to expected actions. Coverage concerns feasible rule columns in the stated table. Remove impossible combinations; merge columns only where the differing conditions do not affect the actions. More conditions can multiply the rules. [ISTQB §4.2.3][ctfl]
- **State transitions** relate a starting state, event and optional guard to a target state and actions. Visiting states, exercising valid transitions and also attempting invalid transitions are different criteria. One sequence can exercise several transitions. [ISTQB §4.2.4][ctfl]
- **Pairwise coverage** requires every feasible value combination for every pair of distinct modeled factors. It needs defined values, constraints and a way to judge each result. Dropping an impossible row can lose other pairs; recheck coverage. Higher-order combinations are not guaranteed. [NIST §§2.1–2.2, 3.3.1, 6.2.1–6.2.3][nist]
- **Exploratory charters** give a session a mission without prescribing every action. The tester designs, runs and evaluates tests while learning. A timebox, notes and debrief can structure the work; a useful mission is narrower than “test everything” and broader than a single script. [ISTQB §4.4.2][ctfl]; [Bach, “How to Manage Such a Process?”][bach]; [Hendrickson §§2.3–2.4][charters]

## Choosing under time pressure

The following are invented requirements and proposed checks, not test results. Assume setup and observation time count against the budget. Start with the most consequential plausible failure, then ask what the competing technique could miss.

### Partitions or boundaries: can a one-unit change matter?

An order accepts **1 through 10 whole tickets**. Other integers must produce a quantity error and leave the basket unchanged. With time for three submissions, `-3, 5, 20` would exercise all three integer partitions. So would `0, 10, 11`. Only the second set could expose a change from “at most 10” to “fewer than 10.” If the cap just changed, choose the second set: expect rejection, acceptance of exactly ten tickets, then rejection. Reset the basket between submissions.

Report the gap: the upper crossing `10/11` was exercised if those submissions ran, but the lower crossing `0/1` still lacks `1`. Neither set checks fractional input. Confirm the unit before picking neighbors. For an unordered delivery choice where email and text send a receipt and any unsupported channel must be rejected, use partitions instead. Alphabetical neighbors have no meaning. Split email and text if delivery to the correct destination, rather than acceptance alone, is the risk.

### Decision table or pairwise: is there a named exception?

A shipping waiver applies **only** when the customer is a member, the order qualifies and shipping is domestic. Otherwise shipping costs $5. Encode those conditions in that order, with `1` meaning yes. Assume all eight combinations are possible.

The rows `000, 011, 101, 110` cover every pair: project onto any two positions and `00, 01, 10, 11` all appear. Yet all four rows expect $5. A system that always charges $5 passes them all. **The only waiver rule, `111`, is absent.**

With four checks, choose the rule table and prioritize `111` ($0) plus `011, 101, 110` ($5 each). Each negative case removes one necessary condition. This tests four of eight unmerged rules and deliberately misses `00` for each factor pair. If the decision is instead whether a receipt renders across two browsers, two themes and two languages, the original pairwise rows can earn their cost. Map each bit to one option, confirm all combinations are supported and check the displayed total and language in every configuration. Add a specific triple if, for example, only one browser in dark mode with the second language reportedly clips the total.

### State transitions or a charter: do we know what a retry means?

A paid booking may be cancelled once. Cancellation changes **Paid** to **Cancelled** and issues one refund. Cancelling again must be rejected without issuing another refund. Start with a paid booking, cancel, then repeat against the same booking. Check status and refund history after each attempt. Visiting both states alone misses the forbidden retry. Setup and observation are worth the cost when duplicate refunds are the risk. A static table of customer and fare types cannot distinguish these two attempts unless it also models state.

If the first cancellation times out, the visible status may no longer tell the tester what happened. Suppose the recovery flow is unspecified but the single-refund rule still holds. Use a **15-minute charter**: explore retry after a lost confirmation with disposable bookings, two tabs and refund history. Vary refresh and retry order; look for duplicate refunds and conflicting status. Record the sequence, timestamps, booking status and refund entries. Flag two refunds as a violation; ask how long a stale status is acceptable rather than inventing a deadline. Debrief with what remains untried. Once a failing sequence is understood, preserve it as a repeatable transition check. A timebox alone says nothing about which transitions ran.

## What to report

Separate **planned** from **exercised**, and **exercised** from **passed**. Name the risk, model and exclusions; identify what ran, what you observed, what remains unknown and which next check would change your judgment. For exploration, report discoveries and unanswered questions rather than a percentage with no defined denominator. The shipping example shows why two equally long lists can support opposite conclusions about coverage.

## Primary sources

- [ISTQB, *Certified Tester Foundation Level Syllabus*, v4.0.1][ctfl], pp. 39–42, 44, 52–53. [Official download page][istqb].
- [D. Richard Kuhn, Raghu N. Kacker and Yu Lei, *Practical Combinatorial Testing*, NIST SP 800-142][nist], §§2.1–2.2, 3.3.1, 4.3 and 6.2. [Publication record][record].
- [James Bach, *Introducing Thread-Based Test Management*][bach], “How to Manage Such a Process?” (description of session-based testing).
- [Elisabeth Hendrickson, *Explore It!*, publisher's excerpt][charters], §2.3 “Good Charters” and §2.4 “Generating Charters.”

[ctfl]: https://istqb.org/?sdm_process_download=1&download_id=3345
[istqb]: https://istqb.org/certifications/certified-tester-foundation-level/
[nist]: https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-142.pdf
[record]: https://csrc.nist.gov/pubs/sp/800/142/final
[bach]: https://www.satisfice.com/blog/archives/5214
[charters]: https://media.pragprog.com/titles/ehxta/charters.pdf
