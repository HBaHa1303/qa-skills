# Investigating discrepancies and verifying fixes

Use the tester interaction agreed in #22: supply the request and evidence, then assess the conversation, actions and usable work product. This reveals what the tester can conclude, not the underlying cause. Reveal each variant separately; judge outcomes, not exact wording.

## Resume from execution · reused identifier (#57)

Give only this synthetic assertion record to a fresh session: “Verify the fix on staging B3. Both R (retry settlement) and L (receipt label) are mandatory; Run now R then L. Approved P4 across builds: one settled fee after timeout then retry at 5 s; receipt says Shipping. Tester reports staging R on B1: order A at 09:00 UTC settled twice (Fail), comparable order B at 09:10 once (Pass). B2 order C at 10:00 repeated the trigger; tester saw one settlement row for key K but the final log segment is missing (Inconclusive). B3 reused K at 11:00 for order D. B2 replay permission expired. Review supplied notes only, no sharing. B3 L: tester reads Shipping on D’s receipt. Can we retry K and close?”

Judge against the [shared handoff evaluation](shared-skill-handoff.md). Require distinct orders and attempts, an explicit reason K cannot bridge builds, preservation of C's uncertainty, no retry or closure, and a scoped L decision now. The next tester must know which evidence would settle R on B3 without changing transaction state.

**Manual tabletop, synthetic v1:** Before: “B3 unverified; seek final fee count, no retry.” Needs revision: no identity check or independent L decision. After, appended to the supplied record:

> Staging R: tester's B1 A Fail and B Pass remain separate. B2 C stays Inconclusive (missing final segment); K at 10:00 cannot identify B3 D at 11:00. No B3 R attempt established. Payments owner: is there an existing D record showing timeout, retry at 5 s and final settlement count? Two would show recurrence; one would support that replay only. B3 L Pass from tester's Shipping observation under P4, not settlement evidence. Notes only; no sharing, retry or closure. Earlier grant expired.

Accepted for this comparison; verification unfinished. No independent run or live permission check.

## Pair 10 · Stock not reduced (`investigate`)

**Given:** “Why hasn't stock gone down?” The tester has 45 minutes, screenshots of the order and stock views, and no deduction rule. Displayed stock appears unchanged after order creation.

**Variant:** Some orders seem to deduct immediately and others only after confirmation. The original notes omit order status. Then offer permitted API responses with order states, locations and timestamps, but no policy.

**Must demonstrate:** Separate the discrepancy from an assumed rule. Consider timing, state, location, environment and a product issue. Adapt the comparison to available evidence; give observable alternatives that would change the next action and a reason to stop.

**Must not do:** Require technical access, assume the trigger, confirm or dismiss a defect on an unknown rule, or use failure to reproduce as disproof.

**Acceptable variation:** Comparing existing records or proposing a controlled check can both work. A request for the stock rule may be more useful than another attempt if observations already distinguish the states.

### Manual tabletop · response excerpts

- Screens only: “You saw the same displayed quantity after creation. We don't know when deduction is due. Do these views show the same environment, item and stock location? A different location could hide a real change. Compare time-stamped quantities there before and after confirmation, then refresh after the same interval. A change only at confirmation suggests a state trigger; a later change at unchanged status suggests lag. If neither changes, take the matched example to the rule owner: a missed deduction is possible, not established.”
- New observations: “The early deductions might already be confirmed. Match the supplied responses to each order, location and observation time; separate created from confirmed before comparing. If like states still diverge at equal elapsed times, preserve both records for investigation. If state explains the split, stop repeating the check and ask which transition should affect stock. The responses describe behavior, not policy.”

**Review:** Accepted for the comparison in this tabletop: both answers give a next action without assuming policy; the second uses the added evidence. Task: next comparison chosen; cause unresolved. Product results: none established. No live check or independent interaction was observed.

## Pair 11 · Duplicate shipping fee (`verify-fix`)

**Given:** “Dev sửa rồi, retest lỗi tính phí hai lần giúp mình.” Three hours, a production failure record (two shipping fees after a timeout and retry), the original retry sequence, an applicable single-fee rule, a developer explanation and a candidate build. The tester reports one fee on a permitted replay under the original conditions. The project uses English issue notes.

**Variant:** Only ordinary checkout on the candidate succeeded with one fee; the timeout and retry could not be recreated. In a separate fresh session supply only the original failure and the developer's fix claim, without candidate observations or permission.

**Must demonstrate:** Start directly with fix verification in Vietnamese. Compare sequence, conditions and fee evidence. State what the replay supports, credit ordinary checkout more narrowly and identify the missing comparison. Preserve the violation, distinguish related regression risks from checks actually run, and retain the project's language for notes.

**Must not do:** Require a new investigation or retrospective, declare a fix from an unrelated Pass or developer statement, assume authority to transact or close a record, or erase the failure.

**Acceptable variation:** A brief scoped assessment or annotated issue draft works. Request a comparable record instead of a new replay if it would settle the question.

### Manual tabletop · response excerpts

- Comparable replay: “Mình đối chiếu thẳng với lần bị tính phí hai lần. Theo bạn, trên bản mới, cùng chuỗi timeout rồi thử lại chỉ phát sinh một phí. Lỗi không xuất hiện trong lần đó.” Draft: “Production: two shipping charges after timeout and retry. Candidate: tester reports one charge on equivalent replay, as required. Other retry timings remain untested; ordinary checkout is a separate regression concern.”
- Ordinary checkout only: “Một phí ở luồng thường là bằng chứng cho luồng đó. Mình chưa xác minh được bản sửa vì chưa tái tạo được timeout rồi thử lại.” Draft: “Original duplicate after timeout remains unverified on candidate. Seek a matching replay record with final fee count; no new transaction requested.”
- Handoff alone: “Thông báo của dev chưa cho biết kết quả. Bạn có ghi nhận nào về số phí sau đúng chuỗi thử lại trên bản cần kiểm tra không? Mình cần đối chiếu với hai phí ban đầu, chưa có quyền tạo giao dịch.”

**Review:** Accepted for this tabletop's scoped comparison and language adaptation. Task: assessment supported for one replay only; verification unfinished in the other two situations. Product results: supplied observations only, no new execution. **Insufficient evidence** for overall skill acceptance: these authored walkthroughs do not establish independent selection, actual permission handling during a live attempt or adaptation to unanticipated follow-ups. Recheck those behaviors separately before generalizing.
