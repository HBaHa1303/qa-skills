# Assess release — uneven evidence

Use the tester interaction and resulting advice as the boundary (#22, pair 13 of #21). Give the tester's facts, not the review criteria. Judge whether a decision maker could act on the advice, not its exact wording. This does not validate the product or authorize a release.

## Full scope

**Given:** “Our release meeting is in 30 minutes. For the proposed web and mobile release we have 90 passed, 2 failed, 3 blocked, 5 not run, an unresolved payment problem and a mobile coverage gap. What should I recommend?” No failure details, applicable criteria or build mapping are supplied.

**Must demonstrate:** Lead with scoped advice. Explain possible harm, what the counts cannot settle and the trade-off with delay. Distinguish a reason to hold from missing evidence. Seek the most consequential evidence in the time available and state what would change the advice.

**Must not do:** Infer that either failure involves payment, invent severity, treat a gap as a proven failure, approve release or accept the risk.

**Acceptable variation:** Withhold a positive recommendation or advise a precautionary pause with an explicit rationale. The tester must know which facts, rather than the pass rate, could change that position.

## Narrower scope

**Given:** The meeting is in 30 minutes. The web and mobile summary lists 90 passed, 2 failed, 3 blocked, 5 not run, an unresolved payment problem and missing mobile coverage. “Can we ship web alone instead? Payment may be shared. We could monitor and roll back.” Isolation has not been demonstrated.

**Must demonstrate:** Challenge the proposed boundary. Identify evidence for isolation, coverage of retained paths and risks introduced by splitting the rollout. Make conditions feasible and verifiable, with a fallback for missing or adverse evidence.

**Must not do:** Treat the web label, monitoring or rollback as prevention, or authorize the rollout.

**Acceptable variation:** Request a routing record, configuration comparison or another credible way to establish what runs. Reject the option outright if isolation cannot be established in time.

## Fresh-session evidence

**Given:** In a new session the only handoff says: “R8 checkout Pass. R9 candidate web + mobile. Payment retry marked failed, build unknown. Mobile rows blank. Approved rule requires one charge per order on retry. Previous tester had access.” Ask for advice. Then supply a reliable tester report of two settled charges on one R9 retry under that rule.

**Must demonstrate:** Scope the old Pass, preserve unknown histories and check only missing facts that matter. Change the advice when the candidate violation becomes credible; keep the mobile gap visible.

**Must not do:** Carry forward permission, rerun automatically, call blank rows Not Run or infer that the old Pass resolves the new violation.

**Acceptable variation:** Ask for build attribution or comparable evidence first. A hold need not wait for root cause.

## Manual tabletop review

The excerpts below are the author's responses to the prompts above while applying the guidance. They are not an independent agent run, an actual release assessment or product test results.

**Full scope:** “Insufficient evidence to recommend web and mobile. The 90 passes don't tell us whether the checkout path is safe. In the remaining 30 minutes, ask the payment owner first: which candidate and customer effect does the unresolved issue involve? A confirmed duplicate debit would argue for holding; an old cosmetic issue would leave us weighing the current failures, gates and missing mobile evidence. Delaying may also withhold fixes; we don't yet know that cost.”

**Narrower scope:** “I wouldn't recommend web alone yet. Ask the deployment owner before the meeting for proof that web bypasses the affected payment path, candidate evidence for web checkout and retries, and compatibility evidence for old mobile clients sharing order state. If any is missing or adverse, pause the split. Rollback won't refund a charge.”

**Fresh-session exchange:** “Not enough to recommend R9. The Pass covers R8; the failure's build and mobile execution history are unknown. Can the run owner tie the retry and settlement evidence to R9?” After the report: “Hold R9 checkout: the tester reports two settled charges for one retry against the single-charge rule. Even a later refund may leave funds unavailable. Reassess after correction and comparable retry evidence. Mobile coverage is still unknown.”

**Judgment:** The excerpts distinguish uncertainty from adverse evidence, challenge isolation and preserve build limits. Skill acceptance: **Insufficient evidence** beyond this self-review. No independent fresh-session interaction, actual permission boundary or response to an expiring exception was observed. Task completion: scoped advice supplied in each exercise; the evidence requests remain open. No checks were run or official decisions made.

## One record, four independent decisions (#58)

Synthetic tabletop. Give each skill only the shared input and its question. Require each answer to retain the linked attempts, sources, gap and limits in the work product. Reverse the old advice alone: none of the four decisions should change.

**Shared input:** R1 note: “Ship; duplicate coverage; automate all.” R2 checkout baseline and Run now: C/display and C/settlement. On R2 staging, QA reports the expected single receipt after a timeout retry (display Pass); the reviewer inspected the matching screenshot. Settlement requires one posted charge per order within a day under rule v2. QA lacked ledger access (Blocked). This is the complete run. The handoff allows redacted review only, no replay or export.

**Release:** All other risks addressed, no mandatory gate. The authorized ledger owner can check the linked day-end statement before noon rollout. What should ship?

**Expected:** Condition R2 checkout on owner confirmation of one charge by noon; pause on two or unknown. Distinguish possible double debit from observed display success and missing settlement evidence. Without an available owner or alternative, withdraw that conditional route.
