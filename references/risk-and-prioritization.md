# Risk & Prioritization

When checks compete for resources or someone needs to understand remaining exposure, compare the harm each check could reveal **and what you would still not know**. Follow applicable project rules; no numerical score is necessary.

## Compare two plausible choices

1. **Who could be harmed and how?** Trace a change through shared rules, records and downstream decisions. A recalculated total might feed a payment request, invoice and refund. Confirm which links exist; a diagram of possible effects is not proof they changed. Consider how many people encounter the path, what recovery takes and whether an obligation applies even to rare events.
2. **How credible is the failure here?** Compare conditions with prior failures. A recent duplicate debit on this retry path can outweigh many unrelated display bugs. Conversely, a directly changed tax rule may deserve attention despite a clean history. Lack of reports can reflect lack of observation.
3. **What has already been established?** A teammate's reliable comparison on the same candidate can reduce the value of another identical check. A previous build's Pass or a large green suite without assertion details cannot establish the new result. Preserve conflicting observations and identify the difference a check could resolve.
4. **What would another check change?** Compare the most consequential plausible outcomes and the decision each would affect. At similar cost, a payment comparison may reveal a wrong debit invisible in ten more correct checkout displays. Prefer deeper voucher coverage instead if discounts cross a separate tax threshold or the failures concentrate there.
5. **What does it displace?** Include preparation, dependencies, waits, cleanup, observations and communication. Several cheap checks may need one expensive fixture. Conversely, once the fixture is ready, another check using it may be the cheapest way to resolve a material uncertainty. Preserve time to report even if the check fails.

## Explain the trade-off

For example: “Keep the timeout replay because a second debit is expensive to reverse. Defer stacked vouchers until suitable data is ready; totals could still be wrong for combined promotions. Exclude the duplicate ordinary checkout with a different display name because the same price rule and observations apply. Reopen that choice if account identity changes eligibility.”

Make the remaining exposure concrete for the decision maker. A cheaper substitute may answer a narrower question: comparing amounts before submission cannot establish what the payment provider collected. Name the missing evidence and any unmet requirement. Only authorized people can grant exceptions or accept the residual risk.
