# Worked Test Design Examples: partial refunds

Illustrative policy R2: a captured $100.00 payment has $30.00 already refunded. Accept positive refunds up to the remaining balance for supervisors and up to the lesser of $50.00 and that balance for clerks. Reject other amounts. Accepted refunds reduce the balance once; rejected requests leave it unchanged. Amounts use cents. These examples propose checks, not prepared accounts or observed results.

## Which guard decided?

Start each example with a separate equivalent captured payment and the stated role. Inspect the decision and the resulting refundable balance, not only the message.

| Actor and amount | R2 assertion | Why keep it? |
| --- | --- | --- |
| Clerk, $49.99 / $50.00 / $50.01 | Accept to $20.01 / accept to $20.00 / reject at $70.00 | Locate an off-by-one role cutoff without competing balance limits. |
| Supervisor, $50.01 | Accept to $19.99 | A blanket amount cap could mimic correct clerk rejection. |
| Supervisor, $69.99 / $70.00 / $70.01 | Accept to $0.01 / accept to $0.00 / reject at $70.00 | Expose use of the original payment rather than available balance. |
| Clerk, $70.01 | Reject, balance still $70.00 | Both guards apply. R2 doesn't prescribe which message wins; keep message precedence open. |

## What if the same amount was previously valid?

On one equivalent payment, propose two distinct $40.00 requests from a clerk in sequence. The first should leave $30.00; the second should be rejected with $30.00 still available. Contrast the same clerk's fresh $40.00 request on another $70.00 balance. This can expose stale eligibility that isolated amount checks miss.

If only one record can be arranged, protect the sequence and request fresh equivalents for independent comparisons. Reusing the depleted payment changes the question. Negative and zero inputs, concurrency and uncertain submissions remain outside this slice; two distinct requests do not establish retry behavior. Use only isolated synthetic data under applicable permissions, never a real refund to settle an expectation.
