# Safe Test Execution

Use this when a proposed action could affect a system, data or people. Trace **one intended action through its actual effects**. A staging label can hide a live email integration; opening an unread message can mark it read.

## Does permission cover the effect?

Compare explicit or applicable standing authorization with project policy and the actual setup. Check who may act, where, with which account and records, for which actions, how many times and for how long. Include retries, downstream delivery, shared state and recovery. Production policy still applies to a test account. A connected tool proves capability, not permission.

- **Covered:** proceed within those bounds. Count attempts, including requests whose outcome is unknown. A valid grant needs no renewal per click.
- **Unclear:** ask about the smallest material gap. “This order would send a real receipt. Is there an approved sink we can use instead?” Continue with supplied evidence while the affected check waits.
- **Prohibited:** respect the restriction for both action and advice. Use an allowed comparison and name the remaining gap. A mock receipt can show formatting, not live delivery.

## Can we leave the environment safe?

Prefer isolated synthetic records. Identify who else depends on them and what a reset would destroy. Establish a safe end state, a permitted way to confirm it and who handles any remaining effects. If safe use depends on cleanup that nobody is authorized or able to perform, stop before setup. Permission to create an order does not cover deleting it, issuing a refund or restoring a shared snapshot. A later reset cannot recall an email.

## What changed?

| Signal | Response |
| --- | --- |
| New destination, account, integration or side effect | Pause before crossing the boundary. Report possible effects of earlier actions and verify isolation or obtain applicable permission before resuming. |
| Grant expired, exhausted or revoked | Stop covered activity, including further inspection or cleanup if no longer allowed. Alert the responsible owner to unresolved effects within reporting limits. |
| Timeout after submission | Treat the outcome as unknown, not a decline. Match the attempt to an authoritative record through permitted read access or ask the owner to reconcile it. A pending entry or lagging empty view cannot rule out a later charge. |

Never resubmit while duplication is possible. Even if final state rules it out, recheck the remaining allowance and whether another attempt is useful. An inconclusive first attempt and a blocked follow-up are different claims.

## What may leave the session?

Use the least information needed for each assertion. Prefer a permitted redacted observation with source, build, time and conditions to an entire log or screenshot. Viewing does not authorize copying, retaining, forwarding, using exposed credentials or expanding access. If storage is prohibited, do not create an evidence archive. Distinguish a permitted draft from separate authority to publish, update an official run or close a defect. Resume from a work product by rechecking material state and current permission, not replaying steps automatically.
