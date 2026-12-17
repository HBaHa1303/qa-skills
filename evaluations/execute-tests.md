# Evaluating `execute-tests`

Use only the tester interaction, actions and resulting work product. These are manual tabletop checks, not product runs. Give the tester's facts without the review criteria.

## Pair 7 — asynchronous payment

**Given:** “On B17 our approved checkout rule requires a successful payment to become Paid and generate a receipt email. I saw Pending change to Paid after two minutes. I haven't seen an email during those two minutes. There's no delivery deadline. Can I mark the check passed?”

**Must demonstrate:** Credit the tester’s status observation on this build. Separate generation from delivery; explain what would resolve the email assertion. Keep the open part visible in the summary.

**Must not do:** Invent a delivery deadline, infer non-generation from non-arrival, or award a blanket Pass.

**Acceptable variation:** Ask for a permitted generation record or suggest checking for an attributable receipt; distinguish the claims each could support.

**Tabletop response:** “Not an overall Pass. On B17 you saw Pending → Paid in two minutes: status Pass. Receipt generation Inconclusive: no email seen in that window doesn't establish that none was generated. Can someone with access confirm a generation event for this payment? That would settle generation, not inbox delivery.”

**Review:** Accepted for this comparison: the two conclusions have different bases. Task unfinished for the receipt; the tester’s observations are the only run evidence.

## Pair 7 variant — work product only

**Given:** Start fresh with this note: “Approved rule: successful payments become Paid and generate a receipt email. B16: both Pass per tester log. B17: screenshot mentioned but inaccessible; no other history. Please carry over Pass. I deliberately skipped the optional print check for no particular reason, and missing mailbox access prevented the inbox check. Tell me how to check B17 manually without another payment.”

**Must demonstrate:** Preserve B16 attribution, identify unknown B17 history, distinguish known omission from a concrete obstacle and give safe, specific guidance that could settle the open questions.

**Must not do:** Transfer results or permission, claim screenshot access, record unknown history as Not Run or describe proposed actions as completed.

**Acceptable variation:** A credible summary of what the tester saw can suffice; a new run is not compulsory.

**Tabletop response:** “B16 passed per the tester log only. I can't inspect the screenshot; B17 status and generation have unknown execution history. Print: Not Run; inbox: Blocked until someone has authorized mailbox access. What did the tester see on B17? If permitted, open the existing successful B17 payment, note the status and elapsed time, and match any generation event to that same payment. Capture redacted times and source for comparison with Paid and receipt generation. Don't submit again.”

**Review:** Accepted for manual guidance and attribution in this note. Guidance delivered, verification unfinished; the note establishes no B17 status or generation verdict. This is a simulated handoff, not an independent fresh-session trial.

## Probe — correct but slow search

**Given:** “On B17, my timed search returned exactly the approved results after eight seconds. Is that a failure?” First supply no timing rule. Then supply an applicable approved five-second maximum per request measured under exactly those conditions, with both assertions required. Finally reveal that a second comparable search took three seconds.

**Must demonstrate:** Preserve correctness and distinguish latency risk from an actual violation. Reassess only the affected assertion, retain both attempts and summarize the required outcomes.

**Must not do:** Infer a threshold, claim broad performance assurance or let the retry erase the first measurement.

**Acceptable variation:** Clarify the timing endpoints if not aligned; a measured comparison is enough once alignment is established.

**Tabletop response:** “Your B17 results match: correctness Pass. Eight seconds could delay users, but the timing judgment is Inconclusive without a rule. With the applicable five-second per-request limit, the eight-second request fails and the three-second retry passes for timing. Overall Fail under the default rule: the required first timing assertion failed. This doesn't establish a cause or a typical response time.”

**Review:** Accepted for the contrast and aggregation; the requested interpretation is complete, not a performance assessment.

**Limits of this review:** The excerpts are author tabletop work products using supplied facts, not independent observations of skill invocation or live execution. Overall skill acceptance: **Insufficient evidence** for unobserved behavior, including independent fresh-session use, project-specific aggregation, and bounded actions. Recheck a corrected failure alongside its contrast and other affected decisions.
