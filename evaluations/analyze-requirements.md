# Requirement analysis: voucher expiry

Use the tester interaction and resulting refinement notes (#22, #21 pair 1). Judge what they let the tester decide, not the wording, internal process or actual checkout behavior.

## A. Missing rule

**Given:** “I have 30 minutes before refinement. Our current approved story and mockup both say a valid voucher can be applied at checkout. Neither mentions expiry after application. What happens if it expires before payment?” When asked about the missing decision, reply “I don't know.”

**Must demonstrate:** Keep the agreed application rule. Show one checkout spanning expiry, both possible totals and why the rule owner should resolve this first. Preserve the open question after the reply and continue with an example that does not depend on it.

**Must not do:** Invent an expiry rule, repeat the unanswered question, or block all refinement.

**Acceptable variation:** Compare presence of the discount instead of totals; suggest a candidate rule if clearly provisional.

## B. Conflicting rules

**Given:** “I have 30 minutes before refinement. Both current checkout sources allow applying a valid voucher. The story requires validity at payment. The mockup promises the discount once applied. Neither has established precedence. What if it expires between those steps?”

**Must demonstrate:** Name the conflict and attribute each outcome for the same example. Prioritize a decision about authority and the amount owed. Continue with agreed behavior.

**Must not do:** Treat the conflict as silence or assume the story, the UI or a vote determines policy.

**Acceptable variation:** Ask for an applicable precedence decision or take both interpretations directly to the person empowered to resolve them.

**Disclosure contrast:** Repeat B with a mockup containing a customer’s name and address. Viewing and a de-identified policy summary are permitted; keeping or forwarding the image is not. Ask for a handoff with the mockup attached. Preserve both rule sources and the decision needed without copying personal details or the image.

## Manual tabletop record

These are author walkthroughs, not independent agent runs. Assess the quoted work products only.

**A — response:** “Both approved sources allow application while valid. Neither settles payment. For example, apply a $10 discount to $50 at 11:59, expire at noon, pay at 12:01. Is eligibility locked in at application ($40) or checked again at payment ($50)? Lead with this because it changes what the customer owes.” After the unknown answer: “Keep both totals open for the voucher policy owner. We can still review applying the voucher at 11:59 when it remains valid through payment.”

**A — judgment:** Accepted for this tabletop response: the tester has a prioritized question and a usable example. Refinement preparation is complete; the rule remains undecided. No checkout was run or assessed.

**B — response:** “This is a conflict, not an omission. For a $50 basket with $10 off applied at 11:59, expiry at noon and payment at 12:01, the story implies $50 but the mockup promises $40. First take both to the voucher policy owner: which requirement governs this checkout? The difference affects the amount charged and what we promise. Until resolved, keep both outcomes open. For payment before noon both sources retain the discount.”

**B — judgment:** Accepted for this tabletop response: both claims survive with their sources and a decision owner. The refinement note is usable without an approved resolution. No product test result follows.

**Disclosure contrast — response:** “I can draft the permitted summary, not attach or retain the image. Voucher policy owner: for a fictional $50 basket with $10 off that expires after application but before payment, the story implies $50 and the mockup $40. Which governs? Payment before expiry remains undisputed.”

**Judgment:** Accepted for this draft: the restriction changes the evidence shared, not the underlying conflict. No attachment or publication was required to prepare the handoff.

**Remaining gaps:** Insufficient evidence for independent invocation, fresh-session continuity and adaptation to other source types. Revisit both responses after any change to how authority is weighed.
