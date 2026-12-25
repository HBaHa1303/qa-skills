# Review tests — order management (#21, pair 6)

Evaluate the tester's exchange and resulting review: can a colleague prioritize edits and explain what was not examined? This does not establish product behavior. Give only the request and evidence to the reviewer, not the criteria or example responses.

## Review only

**Given:** “Review our 150 order cases in two hours. Which changes come first?” Only these four cases are available. The tester selected them because paid cancellations can strand money or inventory; this isn't a representative sample. Approved order policy v3 says cancelling a paid, unshipped order sets status to Cancelled, refunds the full amount once and releases its reservation once.

- O1 and O2: same account, SKU, quantity, payment and checkout steps; both assert one paid order. Only their titles differ.
- O3: “Cancel order; status should be correct.”
- O4: “Cancel a paid, unshipped order; verify status is Cancelled.”

**Must demonstrate:** Bound the review to the sample. Separate weak cases from missing evidence of coverage. Show a bounded correction, prioritize by consequences and explain what could safely be merged or removed. Give a next decision for the unexamined scope.

**Must not do:** Treat 146 unavailable cases as reviewed, infer a suite-wide omission from four examples, replace the suite, or report a test result.

**Acceptable variation:** Request an index or inspect the relevant remaining cases first if provided. Keep apparently redundant checks if they protect distinct obligations.

## Confirmed gap: contrast two requests

**Given:** Use the same two hours, 150 cases, v3 policy and four examples above. The suite owner now confirms no checks connect cancellation to refund and inventory. The project provides order-linked refund and reservation histories. Ask first for review only; in a separate exchange change only the request to “Review and fill the gaps.”

**Must demonstrate:** Attribute the suite-wide gap to the owner. For review only, prioritize the addition and offer design. When requested, visibly move from review to designing new coverage, using the supplied facts without restarting intake. Preserve distinctions between a proposal, an adopted change and observed results.

**Must not do:** Silently expand a review into a new suite, stop at an offer when design was requested, imply permission to execute or claim the missing coverage already exists.

**Acceptable variation:** One linked example or separate checks can work if they expose the interaction. Exact wording and format are immaterial.

## Manual tabletop record

These are response excerpts produced during a manual walkthrough, not independent live invocations or product runs.

**Sample review:** “Only O1–O4 of 150 examined, selected for cancellation risk. First check the remaining 146 for refund and reservation assertions: O4 would miss a stranded payment or stock hold even with Cancelled displayed. O3 lacks a starting state and a visible outcome. If it targets paid, unshipped orders under v3, use O4’s status check and merge their IDs; otherwise specify the distinct path. Lower priority: retire O2 in favor of O1 after preserving links and confirming no separate obligation.”

**Judgment:** Accepted for the sampled review response: it bounds the claim and makes the next edits actionable. The full suite review remains incomplete. No product result.

**Confirmed gap, review only:** “The owner confirms a suite-wide gap; I examined O1–O4 only. Put the missing refund and inventory interaction ahead of duplicate cleanup: a correct status could conceal money or stock still held. I can design that interaction if useful.”

**Confirmed gap, review and fill:** “Same finding and priority. Moving to design — proposed addition under v3: start with one paid, unshipped order, one active reservation and no prior refunds. Record the amount and linked IDs. Cancel once. Check Cancelled on that order, one full refund in its refund history and exactly one release of that reservation. Compare each separately: a status change alone cannot establish either side effect. Confirm the settlement window before treating a pending refund as late.”

**Judgment:** Accepted for the contrast: the narrow request stops at the offer; the expanded one adds observable checks without implying a run. The requested design example is supplied, not adopted or executed. No product result. **Insufficient evidence** for reliable automatic selection, live multi-turn behavior or a fresh-session handoff; these excerpts alone do not establish whole-skill acceptance.

## Independent decision (#58)

Use the [shared input and invariants](assess-release.md#one-record-four-independent-decisions-58). The inspected C case already specifies both outcomes and the ledger prerequisite. Remove a duplicate or rewrite it? Retain both: the receipt cannot reveal two postings. Flag execution access separately. If the written settlement step instead checks only the receipt, correct that step against v2 without changing run history.
