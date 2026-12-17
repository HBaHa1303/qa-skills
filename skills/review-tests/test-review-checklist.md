# Test Review Checklist

Use the questions that could change a finding. Keep the suite’s format.

- **Can someone establish the starting state?** Look for a missing role, record link, prior transition, time window or reset that makes the check ambiguous or dependent on run order.
- **What would distinguish correct from incorrect?** Locate the applicable rule and an observation tied to the same record and time. Replace “works correctly” with a visible difference. If the observation is inaccessible, identify who could supply it.
- **What could be wrong even if this check passed?** Try a counterexample. A cancellation banner might appear even though the reservation remains. Look across cases for an assertion about that effect, not just another cancellation step.
- **Do the selected examples expose the actual fault?** For a missed cutoff or state transition consult [Test Design Techniques](../../references/test-design-techniques.md). If a concrete risk such as a keyboard-inaccessible cancellation changes what must be checked, use [Quality Perspectives](../../references/quality-perspectives.md) to bound the claim.
- **What disappears if we drop this case?** Compare roles, boundary values, histories, environments and obligations. Similar steps can protect different claims. Preserve independent diagnosis when combining checks.
- **Which correction changes confidence most?** Prioritize a missing check for irreversible harm over cosmetic cleanup. Identify the evidence needed to confirm a suspected gap and a reason to revisit any deferred change.
