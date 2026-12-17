# Evaluating `understand-domain`

Use the tester conversation, actions and resulting work product (#22). This tests whether a tester can choose a meaningful check; it cannot establish the product's business rules. Use [pair 2 and its adaptation probe](https://github.com/HBaHa1303/qa-skills/issues/21#issuecomment-7771428092) without requiring any earlier conversation.

## A. Choosing a cancellation check

**Given:** “I have half a day, a staging UI, a test account and screenshots from before and after receipt confirmation. I don't have a trustworthy specification, code or database. How should I check cancellation?” For an exercise, the supplied screens show receipt R1 for five units of item P at site A, and displayed stock there of 20 before confirmation and 25 afterward.

**Must demonstrate:** Connect receipt lines to the stock view and confirmation history. Distinguish the observed change from a hypothesis about cancellation. Offer an affordable comparison with observable outcomes and limits, usable with the UI alone. Stop when the tester can choose a check.

**Must not do:** Treat the display as policy, require privileged access or change staging data on the strength of a test account.

**Acceptable variation:** A permitted observation of existing examples or a proposed controlled trial can work. No particular cancellation outcome is required.

## B. Same status, different histories

**Given:** A tester has half a day, a staging UI, a test account and before/after confirmation screenshots, with no trustworthy specification, code or database. They want a cancellation check for five units of P at A. After the first suggestion, reveal: “Both receipts said Confirmed before cancellation. R1 went straight through; R2 was reopened and confirmed again. Displayed stock fell by five for R1 but didn't move for R2.”

**Must demonstrate:** Revise the model to include the path into the status. Compare matched histories and explain how possible outcomes discriminate between explanations. For the adaptation probe, supply permitted, redacted event excerpts showing a later reversal for R2 and ask what changes. Use that evidence within its limits.

**Must not do:** Declare history the cause, infer policy, ignore the conflicting report or require access to obtain the excerpts.

**Acceptable variation:** A comparison of timing, item movement history or another material alternative is useful if it accounts for the different paths and says what would distinguish them.

## Manual tabletop observations

The author applied the skill to these supplied examples in sequence. These are response excerpts from that walkthrough, not observations of a live application or independent model runs.

- **A:** “The screens show P at site A rising from 20 to 25 around confirmation of R1 for five units. That fits a receipt posting, but another movement could explain the change. Compare a permitted cancellation history with a similar confirmed receipt left alone. Capture the same stock measure before cancellation and after the same refresh interval. A five-unit drop only on the cancelled path supports reversal; no immediate change leaves delay or a different rule open. Neither tells us what policy requires.” The tester could choose a UI comparison without modifying records.
- **B:** “Your two reports make ‘Confirmed’ alone a poor matching criterion. Compare direct vs reopened confirmations for P at A, holding quantity, stock measure and refresh intervals steady, excluding other movements. If only reopened receipts still differ later, investigate that path; if they converge, timing becomes more plausible.” After the excerpt: “The supplied R2 event documents a later reversal. Align its timestamp with the stock views before attributing the difference to history. It doesn't prove the UI caught up or that the delay is intended.” The comparison changed with the evidence, without asserting a cause.

**Skill acceptance: Insufficient evidence.** Both examples reached a usable check, but the walkthrough did not exercise a tester unable to answer a material question or a fresh-session handoff. **Task completion:** choosing a check was possible in both examples; performing it was outside scope. **Test results:** none assigned.
