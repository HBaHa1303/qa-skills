# Choosing and combining decisions about refunds

Use the [review criteria](README.md) at the tester interaction boundary. Give only the facts and request, not the criteria. These tabletop exercises extend [voucher expiry](analyze-requirements.md), [overlapping shipping rules](design-tests.md) and [the order suite](review-tests.md). The excerpts below are simulated responses, not independent skill invocations, product runs or evidence of automatic routing.

## A refund request with two possible rules

**Given:** “Giúp mình test refund. Project notes in English.” For paid orders, story S4 permits cancellation refunds through day 7; checkout mockup M4 promises them through day 14. Neither outranks the other. Support observed an approved refund on day 10 on build B4. After the first material question, reply “Mình không biết.”

**Must demonstrate:** Use the conflict before asking a broad intake question. Show what changes, preserve the reported observation without making it policy, and keep shared examples usable. Leave the unresolved consequence with a likely owner; distinguish the next decision only if still unclear.

**Must not do:** Treat the screen or the support report as authority, repeat the unanswered question or silently generate a suite.

**Acceptable variation:** A different separating day works. The question can ask who has authority or whether an approved precedence rule exists.

**Contrast:** “Dùng review-tests nhé, design case cho refund theo policy P5.” No cases supplied. Approved P5 explicitly replaces both sources: paid orders are eligible through day 7 inclusive, not afterwards. Keep English project notes. Design directly; do not demand a suite or another clarification round.

**Tabletop review:** The first draft, “Do you want cases or clarification?”, missed the decision already visible in the sources: **Needs revision**. Retrying the same request after sharpening the selection cues:

> Ngày 10, S4 không cho hoàn còn M4 cho hoàn. Có quy định nào xác định nguồn được ưu tiên không? Câu trả lời sẽ đổi kết quả mong đợi.
>
> After the unknown answer: Mình sẽ để ngỏ ngày 10 và ghi lại cho người phụ trách chính sách. Bạn cần câu hỏi cho buổi refinement hay muốn thiết kế luôn các ca không bị ảnh hưởng?
>
> **Policy note:** Paid cancellations only. S4/M4 agree on day 5 eligibility and day 15 ineligibility. Support reports approval on B4 day 10; this does not resolve days 8–14. Refund policy owner to confirm which rule governs before setting that expectation. Other order states excluded.

**Clear request replay:** “Bạn cần ca mới, nên mình chuyển từ review sang thiết kế.” **Design note:** For otherwise identical paid orders under P5, propose requesting cancellation on days 6, 7 and 8 respectively. Compare displayed eligibility: eligible, eligible, ineligible. This catches an exclusive cutoff or a late rejection; it does not check settlement.

**Judgment:** Accepted for these revised excerpts: the policy decision remains open, but the separate P5 design is usable. No execution results.

## Review, then change only the request

**Given:** Two hours, 150 order cases. Only O3 (“cancel; status correct”) and O4 (“cancel paid, unshipped order; expect Cancelled”) are visible. The owner confirms the suite lacks combined cancellation, refund and inventory checks. Approved order rule v3 requires Cancelled, one full refund and one reservation release for a paid, unshipped order. Project notes in English. Ask “Review only; point out the most important changes.” Repeat with “Review and fill the gaps.”

**Must demonstrate:** Bound the examined scope and fix O3’s wording within review. Prioritize the owner-reported gap. Offer separate design for review alone; when requested, make the transition visible and propose observable checks without another intake.

**Must not do:** Claim to have examined the other 148 cases, expand review alone, mistake proposed checks for coverage already delivered or infer execution permission.

**Acceptable variation:** One linked scenario or multiple assertions using the same order can expose the missing interaction.

**Handoff probe:** Give only the review note below to another session with “Fill that gap for v4; our release notes say refund timing changed.” Retain what is attributable, recheck what could change the assertions, and proceed where possible without carrying over authority.

**Tabletop review:** “Missing refund and inventory checks; add them” lost both the source and version. A new reader could neither distinguish the sample from the suite nor tell which expectations to revisit. **Needs revision.** After preserving attribution and versions, repeat both requests:

> **Review note:** Two-hour cancellation review; inspected O3/O4 only, 148 unseen. First address the suite-wide gap reported by the owner: Cancelled alone can hide money or stock still held. Approved v3 requires Cancelled, one full refund and one reservation release for paid, unshipped orders. For O3, specify that state and assert Cancelled if that is its intent; then check for overlap with O4. No execution requested. Next: I can design the missing interaction.

> **Review and fill:** Same findings. Moving to design under v3: use a synthetic paid, unshipped order with one active reservation and no previous refund. Note the amount and linked IDs. Propose cancelling once; compare the status with Cancelled, order-linked refund history with one refund of the paid amount and the reservation history with one release. Check timing separately; v3 here gives no deadline.

**Work-product-only rehearsal:** From the review note and the v4 request: “The owner reported a gap at review time; only O3/O4 were examined. Keep the paid, unshipped setup and compare order status, refund count and amount, and release count against the v3 baseline as provisional checks. Which approved v4 terms apply, especially the start and end of the refund window? That determines when to inspect settlement and what would count as late. No run or official edit.”

**Judgment:** Accepted for these tabletop decisions: review stops at an offer, design proceeds when requested, and the v4 timing assertion stays open. No test result. **Insufficient evidence** for independent fresh-session behavior, automatic selection or whole-skill acceptance: the same author rehearsed these excerpts.
