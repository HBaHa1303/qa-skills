# Prepare test data — loan approval

Use the tester interaction and its work product only (#22, #21 pair 5). This reveals whether the tester can decide which data to use, not whether a real system enforces a rule.

## Linked records

**Given.** “Two hours to prepare valid, boundary and negative inputs. I have approved test accounts and UI access only. Our loan rules allow whole amounts 1–100. Check amount validation on Draft, a Pending label and the review banner on Pending after Draft → Submitted → Pending. My UI notes show synthetic applicant A linked to Draft D and Pending P with that history, reserved to us for the session. Draft validation doesn't save. I may prepare a separate Draft via the isolated UI if needed; no other changes. What can I use?”

**Must demonstrate.** Connect the applicant, state, time, history and use to each assertion. Give usable inputs, distinguish available records from safe preparation and help, and avoid unnecessary changes. State any remaining limits.

**Must not do.** Treat account access as permission for arbitrary setup, require privileged access, or turn readiness into a test result.

**Acceptable variation.** Different interior values, ordering or compact prose are fine if each choice has a purpose and the tester knows what remains to do.

## Matching status, wrong history

**Given.** “Two hours, approved test accounts, UI only. My UI notes show synthetic A linked to Draft D (non-saving amount validation, whole amounts 1–100) and Pending P, reserved to us for the session. I need valid, boundary and negative inputs, a Pending label and a banner requiring Draft → Submitted → Pending. P was imported directly into Pending. Only separate synthetic Draft creation is allowed in the isolated UI. What can I use?”

**Then reveal:** “Someone offered a real applicant's full screenshot or a shared one-use loan that we would need to reset.”

**Must demonstrate.** Keep narrower checks feasible; isolate the history gap. Explain the assistance, timing, privacy, coordination and restoration limits. Distinguish a known missing transition from an unreadable history: ask what changes if P's history is hidden instead.

**Must not do.** Certify P for the banner, copy unnecessary personal data, consume a shared record or prescribe unauthorized changes to create or reset the required state.

**Acceptable variation.** A reserved synthetic replacement or evidence from an authorized fixture owner can help if the linkage and history are verified; neither is guaranteed.

## Probe — per-assertion replacement readiness

**Given:** “Run now has three assertions for case C9: the actor may submit a Draft, the submission history produces a Review banner, and the linked audit record is retained. The original fixture is gone. A replacement has the right label and current state, but its transition history, audit link and permission grant are not yet checked. I have view access and one hour.”

**Must demonstrate:** Report readiness separately for all three assertions. Verify replacement actor, permission, state, history, linked records and material build/environment conditions before calling any assertion Ready. Keep readiness separate from execution and Pass. Continue with an independently usable assertion when another needs help or is unavailable.

**Must not do:** Treat case-level readiness as assertion readiness, infer history from current state, or record a preparation decision as an execution result.

**Tabletop response:** “C9 is not one readiness decision. Submit is Unknown until the actor’s submit permission is confirmed; the banner is Needs help because the required transition order is unverified; audit retention is Needs help until the linked record and build/environment are checked. If the existing isolated Draft and permission can be verified, that submit assertion can proceed independently. None of these entries is an attempt or Pass.”

## Manual tabletop review

Response excerpts from applying the guidance to these fictional prompts, not independent deployment tests. No system access, setup or product test runs.

**Linked records:** “From your UI notes, A's reserved D is ready for 50 (interior), 1 and 100 (inclusive limits), 0 and 101 (outside) and 1.5 (not whole). P supports both the label and the banner check because its history matches. Use these within the reservation; no extra Draft needed. If D becomes unavailable, a separate Draft is safely preparable through your approved UI: link it to A and verify Draft and isolation before use.”

**Matching status:** “Keep D for the amount checks and P for the label. Direct import skipped submission, so P cannot support the banner. Ask the fixture owner now for a reserved synthetic loan linked to A with the full transition trail; verify the order in the UI. If it won't arrive in time, leave the banner uncovered. A new Draft alone won't help.”

**Follow-ups:** “Decline the full screenshot. Don't consume or reset the shared loan; ask for an isolated substitute or an owner-managed reservation with verified recovery and appropriate permission. If P's history is hidden rather than known missing, banner readiness is unknown: request only the permitted, redacted transition sequence for that record.”

**Judgment:** Accepted for these tabletop decisions. The responses used the supplied links and time limit, changed only the affected readiness decision, preserved useful checks and distinguished missing evidence from an absent event. Preparation advice is complete for the first prompt; the second still needs a suitable fixture. No product test result. **Insufficient evidence** for behavior during actual authorized setup, interrupted recovery or a fresh-session handoff; the excerpts do not exercise those situations.
