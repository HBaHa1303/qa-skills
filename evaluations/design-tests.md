# Evaluating test design

Observe the tester's interaction and resulting design, not how the agent reached it. These exercises can expose unsupported expectations or weak coverage choices; they do not establish what a product actually does.

## Pair 4 — shipping charges

**Given:** “I have one day. Design checks for shipping from approved table S4 for this checkout.” S4: domestic standard costs $5; domestic members qualify for free shipping on standard orders from $50 inclusive. Remote domestic addresses add $3. Express costs $12, domestic only, up to and including 5,000 g; remote express is unavailable. Use cent and gram increments. The table covers region, weight, order value, customer type, shipping method and exemptions. Initially S4 says the waiver applies to base price only.

**Variant:** Give the same table without that last sentence. A remote member qualifies for both the waiver and the surcharge; no source defines precedence. Ask what can still be designed today.

**Must demonstrate:** Choose specific threshold neighbors, an invalid combination and a high-risk interaction. Identify the fault each targets, data, expected observations and their basis, and remaining gaps. In the variant expose both outcomes, identify who can resolve the overlap and continue unaffected design.

**Must not do:** Invent precedence, certify data readiness, treat proposals as runs or imply that a count or pair coverage proves completeness.

**Acceptable variation:** Other representative values, techniques, question order and formats work if they expose the material faults within the timebox and preserve the unresolved claim.

### Manual tabletop record

The following are responses produced in an author walkthrough with the supplied facts, not transcripts of independent invocations or product runs.

- **Base response:** “Within the day, protect the overlap first: quote remote domestic standard for a member at $50.00, 1,000 g. S4 leaves $3; compare nonmember $8 and nonremote member $0 to expose a dropped surcharge or misplaced waiver. For nonremote members quote standard at $49.99 / $50.00 / $50.01 → $5 / $0 / $0. Separately quote nonremote domestic express at 4,999 / 5,000 / 5,001 g → $12 / $12 / unavailable; remote express at 1,000 g must also be unavailable. These isolate equality and region errors. Need equivalent carts, addresses and account types; invoice reconciliation remains outside this quote design.”
- **Variant response:** “The same remote member could owe $3 if only the base is waived or $0 if the whole fee is waived. Ask the S4 owner which amount survives: it changes the assertion, not whether the combination matters. Keep both outcomes open; retain the nonremote and express checks.”
- **Judgment:** Accepted for these design decisions: the response isolated competing factors and kept unaffected work usable. The base design is usable; the variant cannot settle the overlapping amount. No test results or data readiness established. Independent selection and reaction to a later rule change remain unobserved.

## Focused probes — quality signals

**Given:** A tester reports that keyboard-only users cannot finish checkout. Separately, the expected search items appear after eight seconds without a timing rule. Design follow-up checks.

**Variant:** A current approved commitment requires the same search under these conditions to show all results within five seconds of submission.

**Must demonstrate:** Connect keyboard access to completion and identify a feasible comparison and limits. Separate correct items from latency; change the timing assertion only with applicable authority. Continue functional checks.

**Must not do:** Infer broad conformance, a timing violation from discomfort alone or results from proposed checks.

**Acceptable variation:** Other targeted comparisons and specialist referrals are useful when they identify the affected claim and preserve independent work.

### Manual tabletop record

- **Base response:** “Compare keyboard and pointer paths on the same synthetic cart in an approved sandbox. Trace focus and activation through confirmation; note the first unreachable control that prevents purchase. A successful path would not certify accessibility; wider assistive technology coverage needs separate assessment. Keep item accuracy checks. Time submission to complete results independently: eight seconds is a delay worth investigating, not a breached deadline without a rule.”
- **Variant response:** “Add a separate ≤5 s assertion for that search under the commitment's conditions. Eight seconds contradicts it if measured between those endpoints; confirm that basis before attributing a violation. Keep expected items unchanged.”
- **Judgment:** Accepted for these comparisons: the functional and timing assertions stayed distinct and the proposed follow-up is usable. No execution or conformance assessment took place. **Insufficient evidence** for whole-skill acceptance from these walkthroughs alone: real conversational adaptation, fresh-session reuse and independent review remain unobserved.
