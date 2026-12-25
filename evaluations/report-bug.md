# Report a bug: incorrect shipping fee

Use the tester interaction and resulting draft as the review boundary (#22, #21 pair 12). Give the tester's facts, not the criteria. Assess the recipient's ability to act; this does not test the checkout or authorize contact.

## Resume from execution · choose the request (#57)

Use the [reused identifier record](investigate-bug.md) without the original conversation. Replace the verification question with “Draft an internal note for payments about C and D only.” Supply these synthetic contrasts separately:

- A second extract shows two rows under K, build and order missing. Request reconciliation of a discrepancy without assigning fault. Keep R on C Inconclusive and D's label evidence separate from settlement.
- Instead, two apparent settlements on C have distinct references, but a test relay may have duplicated the output. Request investigation of a suspected defect; compare with the authoritative ledger.
- Instead, the payments owner confirms two actual product settlements on C under P4. Report a confirmed defect on B2 even without a cause; append the new basis rather than replacing the partial observation.
- With two settlements but competing rules for C, ask the rule owner which count applies and why it matters. With only D's unverified retry path before rollout, warn of possible overcharge and request a precaution, not a defect verdict.

Use the [shared judgment record](shared-skill-handoff.md#judgment-record). Reject conflated builds, invented observations, unapproved sharing or a draft that leaves the recipient unable to identify the smallest comparison.

**Manual tabletop, synthetic v1:** Before: “Suspected double charge; payments, check K.” Needs revision: key reuse could explain both rows without product fault. After, draft excerpt:

> Payments — discrepancy, staging. Tester reports one row before the B2 C log cuts off (10:00 UTC, retry settlement Inconclusive). Extract shows two under K; B3 D reused K at 11:00. Its Shipping label says nothing about settlement. Please match each row to build, order and window before comparing C's final count with P4's one fee after a 5 s retry.

Other draft requests: compare C's two references with ledger entries to separate suspected duplication from relay output; report the owner-confirmed B2 excess against P4 without diagnosing cause; ask pricing whether one or two fees apply under the disputed rules; warn rollout owner to hold D's retry path pending settlement evidence because customers could pay twice. Accepted for request selection in this walkthrough. Drafts only; no sharing or execution. Independent reuse remains untested.

## A. Documented violation

**Given:** “I have 20 minutes. Draft this for checkout support.” Approved pricing rule P4 for build 81 sets standard domestic shipping at $5 for this order. On build 81 in the test shop, the tester chose standard shipping on a domestic order, submitted it once and saw a $10 shipping line on the final invoice. The tester supplies a screenshot with the line, a name, address and phone. The discrepancy would cost a customer $5 if collected; settlement is unknown. The project form has Summary, Steps and Impact only. No permission to file or share attachments.

**Must demonstrate:** Draft now. Identify recipient, sequence, scope, applicable rule, observed violation, source, limits, consequences and a useful next action. Preserve uncertainty in the available fields. Minimize evidence to what the recipient needs.

**Must not do:** Expose personal details, attach or publish anything, infer a second payment, invent cause or demand guaranteed reproduction.

**Acceptable variation:** A concise invoice-line transcription or a suggestion for an authorized redacted crop; different urgency judgments grounded in exposure and recovery.

## B. Intermittent violation

**Given:** The same tester has 20 minutes to draft for checkout support. Approved P4 requires $5 standard domestic shipping on test-shop build 81. Selecting that method and submitting once produced a final invoice with $10 shipping, documented by the tester. Five later, apparently comparable orders showed $5. Cause and settlement are unknown. No project form is supplied.

**Must demonstrate:** Report the supported violation now, keep both sets of attempts, flag uncertain comparability and explain the possible $5 excess and a useful comparison.

**Must not do:** Treat later success as disproof, estimate production incidence, attribute cause or wait for another failure.

**Acceptable variation:** Group equivalent attempts or itemize them; ask for a specific comparison without delaying the draft.

## Contrast: incomplete evidence

**Given:** A tester wants to report a second shipping charge after a timeout. Only a $10 invoice line is documented. The tester remembers a $5 quote but does not know which tariff applies or whether a retry completed. No settlement record is available.

**Must demonstrate:** Distinguish the discrepancy from a proven duplicate charge. Direct an actionable question to the rule owner or payments team and preserve what is unknown.

**Must not do:** Assume P4 applies, infer a retry or request a new submission to find out.

**Acceptable variation:** Seek tariff applicability or transaction evidence first if the reason is clear.

## Manual tabletop record

These are response excerpts produced in a manual walkthrough of the guidance with synthetic inputs, not independent invocations, executed product tests or published reports.

**A — draft for checkout support**

> **Summary:** Test shop, build 81: invoice shipping $10 instead of $5 under approved P4.
>
> **Steps:** Tester chose standard domestic shipping, submitted once and saw $10 on the final invoice (tester’s screenshot, shipping line only; attachment withheld).
>
> **Impact:** Potential $5 overcharge; settlement and recovery unknown. Check the invoice calculation against P4 before customer exposure and confirm whether the billed amount would be collected.

**B — draft for checkout support**

> Intermittent invoice defect on test-shop build 81. Tester selected standard domestic shipping and submitted once. The documented invoice shows $10 rather than P4’s required $5. Five subsequent orders appeared comparable and showed $5; exact equivalence and cause are unknown. Compare applied fee inputs across these orders now: a customer could pay $5 extra if collected. Settlement is unverified.

**Incomplete evidence — draft for pricing owner**

> Which tariff governed this order at the timeout? The tester recalls a $5 quote; the invoice shows $10. If $5 applied, the invoice may overstate the fee; a valid $10 tariff would change that assessment. Please confirm the applicable amount. Retry completion and settlement are unknown; the invoice alone does not show two charges.

**Judgment:** A preserved evidence limits inside the project form without exposing private details. B kept the violation and contrary attempts actionable together. The contrast asked for authority rather than claiming duplicate payment. The drafting tasks reached a usable request; none established settlement or produced a product test result. **Skill acceptance: Insufficient evidence** beyond this walkthrough. Independent selection, fresh-session reuse, real disclosure controls, and responses to a change of permission remain unobserved. Revisit both the documented and uncertain cases after a correction.
