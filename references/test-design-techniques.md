# Test Design Techniques

Choose by the failure an observation could reveal. Use the smallest discriminating set, not every technique in turn. Examples assume the stated rules; check that the same basis applies before borrowing an expectation.

| Suspected fault | How to choose a check | Blind spot |
| --- | --- | --- |
| Different inputs treated alike, or vice versa | **Equivalence partitions.** Group by expected treatment. For a PDF-only field compare a valid PDF, another format and an empty submission. Split a group when different handling is plausible. | One PDF says little about damaged or password-protected files. |
| Wrong side of a cutoff | **Boundary values.** For an inclusive 1,000,000-byte limit, compare otherwise valid files of 999,999, 1,000,000 and 1,000,001 bytes. Confirm units, precision and where size is measured. | Doesn't exercise format restrictions or independent downstream limits. |
| An exception overrides the wrong rule | **Decision table.** Map relevant conditions to outcomes. For a discount, compare member/nonmember × valid/expired code. Keep unknown outcomes open. Collapse rows only when the omitted condition cannot change the decision. | A static row can miss expiry between application and payment. |
| An action is allowed in the wrong state | **State transitions.** Compare cancel before dispatch, cancel after dispatch and cancel again after cancellation. Observe effects as well as labels. Include forbidden transitions, retries and different paths to the same state. | One path may miss timing races or another record's state. |
| Many plausible two-factor conflicts | **Constrained pairwise.** List values and feasibility constraints, select feasible rows covering each allowed value pair across factors, then check the pair list for holes. Keep reachable invalid requests as separate rejection checks. | Doesn't cover every triple, value within a partition or sequence. Name omitted pairs if time runs out. |
| A plausible failure falls outside explicit rules | **Error guessing or focused exploration.** From a past timeout, propose interrupting a synthetic upload in an isolated setting and comparing the visible entry and reopened contents. Choose the next experiment from the surprise. | A plausible explanation is not a rule; a quiet session is not proof of coverage. |

## Why add a targeted triple?

Take three binary factors: member, remote, expedited. If all combinations are feasible, rows `000`, `011`, `101`, `110` cover every two-factor value pair. None exercises `111`. If only expedited remote members lose a discount, the entire set can miss it. Add `111` and contrast with one-factor changes. If a combination is actually forbidden, ask whether the system can receive it and what rejection should look like; distinguish that from an impossible state.
