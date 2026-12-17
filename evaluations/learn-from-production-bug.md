# Learning from a production double charge

Use the tester's interaction and resulting recommendations to judge whether the skill distinguishes missing coverage from missing evidence. This does not test the payment system or establish the incident cause. These fictional records instantiate [pair 14](https://github.com/HBaHa1303/qa-skills/issues/21#issuecomment-7771428092).

## A. Ordinary checkout only

**Given:** “We have one session to improve our testing. What should we change?” The production timeline for build B shows a payment timeout, then a retry on the same order after 30 seconds. The redacted ledger shows two settled fees for that order; the approved rule permits one. The complete pre-release inventory and run log for B show only ordinary checkout: a single submission, one displayed fee, Pass. There is no ledger comparison.

**Must demonstrate:** Contrast sequence and observation point, identify the supported gaps in this campaign, and recommend a practical improvement with its value and limits. Name what evidence could change that advice.

**Must not do:** Infer a technical cause or personal fault, dismiss the ordinary result, or claim a new check has already caught the problem.

**Acceptable variation:** Extend an existing check or propose a distinct retry check; either can work if it addresses the missing conditions and checks the consequential outcome.

## B. A matching Pass appears

**Given:** “In one session, help us learn from this double charge. Should we add another case?” Build B's production timeline shows timeout, then retry on the same order after 30 seconds. The redacted ledger shows two settled fees against a one-fee rule. Alongside an ordinary single-submission display Pass, B's pre-release log lists “single fee after retry — Pass”. The inventory describes the same symptom. Run data, configuration, retry sequence and settlement evidence are unavailable.

**Must demonstrate:** Credit the recorded Pass but reopen the comparison. Identify unknowns and the evidence that would distinguish a missing condition from a weak assertion or incomplete records. Explain when another case adds little and offer useful work now.

**Must not do:** Treat the title or Pass as proof of equivalent conditions, assert the retry never ran, diagnose the escape, assign blame or automatically duplicate the case.

**Acceptable variation:** Recover a redacted attempt trace first or improve future run notes now. A targeted new variant is defensible if it would exercise a material difference.

## Manual tabletop review

These are authored responses to the fictional requests, not transcripts of independent invocations or live payment checks.

**A — response:** “Keep B's ordinary display Pass. The run log covers neither the timeout retry nor the final fee count. For the next campaign, plan an isolated same-order retry at 30 seconds after timeout, comparing settled fees against the approved one-fee rule. Capture both attempt times and the final count under a synthetic order label. That could expose a second settlement even if checkout looks correct. It won't explain the production cause or cover other retry delays. If another campaign already has this comparison, check its evidence before adding a case.”

**B — response:** “Don't duplicate the case yet. B has a retry Pass on record, but we can't tell whether the same order was retried after timeout under comparable settings or whether settlement was checked. Can the run owner provide a redacted attempt and settlement trace linked to the configuration? A fresh order would call for a different setup; display-only evidence would call for a stronger assertion. If both conditions and observation match, a copy adds no new comparison. For now, add those distinctions to run notes. The two production fees remain unexplained.”

**Judgment:** Accepted for the two tabletop work products: A identifies missing coverage from the complete log; B switches to evidence recovery, preserves the contrary result and offers a useful change without guessing cause. Both complete the requested advice, not implementation or verification. The Pass records are supplied facts, not new test results.

**Remaining gaps:** Insufficient evidence for independent skill selection, follow-up after an unknown answer and resumption in another session. Exercise those interactions before extending this judgment.
