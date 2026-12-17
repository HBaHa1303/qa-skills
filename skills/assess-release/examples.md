# Release Recommendation Examples

A checkout change fixes an outage affecting some customers. Delay prolongs that outage; duplicate charges could tie up customers' money even after rollback. These are alternative evidence sets for the same decision, not stages of a workflow.

**Insufficient evidence for web and mobile.** The retry failure has no build identifier. The summary says “payment passed” but identifies neither retry conditions nor the number of charges. Ask the run owner for the candidate's settlement record linked to the original retry. Without it we cannot distinguish a display problem on an old build from a current payment risk.

**Hold checkout on both platforms.** A credible report now ties two settled charges for one retry to the candidate's shared payment path. The applicable rule permits one. A later successful attempt does not remove the violation. Reconsider after correction and comparable evidence covering retries and the shared path. Monitoring would discover harm after customers were charged.

**Conditional advice for both platforms.** All other material concerns are resolved. The only open gate is a scheduled, authorized retry check in the partner sandbox. The payment lead can reconcile the candidate's order and settlement records by 16:00. Recommend release only if the required retry conditions each show one settled charge per order and the lead supplies that evidence before the cutoff. Hold if a comparison fails, is incomplete or arrives late.

**Narrow to web.** The fault is confined to a mobile retry adapter. Deployment records and request traces show web uses a separate unaffected path and the mobile change can stay disabled. Candidate evidence covers web payment, retry and recovery; mixed-version checks establish that old mobile clients can still read and update shared orders. Web meets its gates. Recommend web only; mobile users retain the outage pending a fix. If web could reach the affected adapter, this option would lose its basis.

**Recommend both without further conditions.** Comparable candidate checks cover the original failure and surrounding payment risks on both platforms. No material uncertainty remains. The only unmet criterion is a cosmetic report-format requirement. The authorized release owner documented an exception covering this build, scope and window. Keep the unmet item visible. If the window slips, recheck the exception before relying on it.
