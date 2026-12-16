# How four testing traditions handle uncertainty

**A tester can have enough examples to explain a rule and still have good reason to keep testing.** Ask three separate questions: What supports this expectation? Which mistake would matter most? What, exactly, are we ready to stop doing?

## What the sources say

An **oracle** is a basis for judging an observed result, such as an agreed rule or a promise made to a customer. The accounts below overlap. ISTQB covers exploration and collaborative examples; Gojko Adzic explicitly recommends using key examples as a starting point for further exploration. These are not four mutually exclusive test plans. [1, §§4.4.2, 4.5.3] [8, “Key benefits”]

| Perspective | What supports an expectation? | Which risks get attention? | When is enough enough? |
| --- | --- | --- | --- |
| ISTQB Foundation Level [1] | Compare actual and expected results, but examine the material used to derive tests for defects too. Verifying specified requirements differs from validating real users’ needs. (§§1.1, 1.4.1) | Likelihood and impact guide scope, depth and priority. Monitor for emerging risks. (§§5.2.1–5.2.4) | Set exit criteria for each test level. If time or money runs out before other criteria are met, stopping can be acceptable if stakeholders review and accept the risk of going live without further testing. (§5.1.3) |
| Context-driven testing [2] | A conformance judgment needs the relevant specification. Whether the product solves the problem is another question. All oracles can miss failures. | Choose objectives and methods for the particular project and its stakeholders. As the product stabilizes, make tests more challenging or turn to different risks. | The principles call for cooperative judgment, not a universal completion threshold. The page gives no specific stopping test. |
| Exploratory testing, as described by James Bach [3–5] | Compare behavior with claims, user expectations or the product’s purpose. An inconsistency is a reason for suspicion, not proof of a defect. | Learn while testing. When surprised, examine the pattern’s plausibility and the importance of the risk it suggests before redesigning the test. | Deciding whether to interrupt a line of testing is part of the work. Bach gives no release threshold here. One optional structure in ISTQB is a time-boxed session with a charter and debrief. [1, §4.4.2] |
| Specification by Example, as described by Gojko Adzic [6–8] | Business participants clarify expected behavior in concrete examples that the team can challenge together. | Illustrate important business rules. Invite developers and testers to expose missing conditions, technical boundaries and past trouble spots. | Stop adding examples when participants have enough information to work. Examples give a measurable target for a feature, but Adzic warns against replacing all testing with them. |

## One ambiguous requirement, four decisions

*Illustration and interpretation, not rules prescribed by the sources.*

> Orders of $50 or more get free standard shipping.

Suppose a shopper puts $54 of goods in the cart and applies a $5 coupon. The cart still promises free shipping, but checkout adds $6 for standard shipping. Before discounts the order qualifies; after discounts it does not. **Report the conflicting messages now.** Neither the requirement nor the observed charge settles which amount should count.

1. **Clarify the rule with examples.** Ask the person responsible for the offer to decide the $54 minus $5 case. Contrast it with $55 minus $5: both interpretations grant free shipping at exactly $50 after discounts. The second case checks inclusion of the boundary; only the first distinguishes the two rules. Keep the disputed outcome open until confirmed.
2. **Check whose problem matters.** If the assignment is to verify the promotion terms, obtain the applicable terms. If the concern is surprise charges, the cart promise matters even if the checkout calculation follows policy. Ask whether shoppers see the correction before committing. A correct calculation would not answer that question.
3. **Prioritize and set an exit condition.** If coupons are common and the $6 first appears at confirmation, investigate unexpected charges before less frequent variations. Check those assumptions with support or sales. A possible exit condition for this promotion review: the team has confirmed the discount rule and the cart and checkout agree with it on both examples.
4. **Follow a clue.** Reapply the same coupon, then compare a fresh cart with one reached via Back. If only the returning cart shows the old promise, investigate when the message changes. When the session ends, record the paths tried, what differed and which paths remain untested. Ending the session need not satisfy the promotion review’s exit condition.

**The tester’s trade-off:** Spend the next few minutes settling policy if the decision is whether the fee is wrong. Spend them tracing the inconsistent promise if the decision is whether shoppers can rely on the displayed total. If only one is possible, state which question remains open and who needs to weigh the remaining risk. Do not convert either a passing example or an expired time box into release approval.

## Primary sources

1. ISTQB, [Certified Tester Foundation Level Syllabus v4.0.1](https://istqb.org/?sdm_process_download=1&download_id=3345), §§1.1, 1.4.1 (pp. 15, 18–19), 4.4.2, 4.5.2–3 (pp. 44–46), 5.1.3 (p. 49), 5.2.1–4 (pp. 52–53).
2. Cem Kaner and James Bach, [Principles](https://context-driven-testing.com/), principles 4, 5 and 7; “Illustrations of the Principles in Action” (oracles and stability); “Commentary”; “Contrasting context-driven with standards-driven testing.”
3. James Bach, [Exploratory Testing](https://www.satisfice.com/exploratory-testing), “The Exploratory Nature of Software Testing,” on learning, hidden risks and interrupting a test process.
4. James Bach, [Testing Without a Map](https://www.satisfice.com/download/testing-without-a-map), author’s description of the HICCUPP consistency heuristics.
5. James Bach, [Surprise Heuristic](https://www.satisfice.com/blog/archives/5171), sequence from reflection on plausibility through test redesign.
6. Gojko Adzic, [Specification by Example, chapter 1](https://manning-content.s3.amazonaws.com/download/0/e31349c-e7f9-457d-834d-3a29e71e9136/adzic_ch01.pdf), pp. 14–16, scenario review and “Better work alignment.”
7. Gojko Adzic, [How to effectively define a sufficient set of BDD scenarios/Acceptance tests?](https://gojko.net/2010/01/06/how-to-effectively-define-a-sufficient-set-of-bdd-scenariosacceptance-tests/), workshop participants, representative examples and paragraph beginning “At the point where everyone is happy”.
8. Gojko Adzic, [Focus on key examples](https://gojko.net/2014/05/05/focus-on-key-examples/), “Key benefits” and “How to make this work.”
