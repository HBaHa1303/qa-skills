# Investigation & Fix Verification Examples

## Competing explanations: missing inventory movement

Two orders show different stock effects. One was confirmed, the other a draft. One screen shows warehouse stock and the other all locations. These examples change two things at once.

Start with existing records for the same item, warehouse and environment. Compare quantities at matched elapsed times before and after confirmation. A change only on confirmation points to a state-dependent trigger; a later change with no transition suggests lag. If the difference vanishes when the views match, investigate location selection instead. If similar confirmed orders still differ, preserve both histories and ask for the applicable deduction rule. The comparison narrows explanations; it cannot establish intent.

## Intermittent symptom: one bad fee and five correct retries

An approved, applicable tariff caps the fee at $5. A receipt records $10 for a single eligible shipment. Five later, apparently comparable receipts show $5. Preserve the first violation and all five successes. The product violated the cap at least once; neither the cause nor the rate in production follows. Send the tester an actionable draft now if requested. If the affected shipment's eligibility is disputed, ask for the tariff version and eligibility evidence instead of asserting a confirmed violation.

## Incomplete replay: the timeout matters

The original payment timed out **after** acceptance. Retrying the same order produced two posted shipping charges instead of one. The candidate's ordinary checkout posted one. That supports a normal purchase, not recovery after acceptance. A timeout **before** acceptance would miss the same risk.

Seek a permitted record tying first acceptance, timeout, retry and settled charges to the same order on the candidate. One settled fee on that replay supports non-recurrence there; two contradict the single-fee rule. A single fee on the checkout screen cannot settle the ledger claim. If acceptance is unknown, pause rather than retrying a potentially completed transaction. Request an authorized reconciliation or an isolated simulation with controlled outcomes. Separate regression concerns such as losing the fee on an ordinary order from evidence about the original fault.
