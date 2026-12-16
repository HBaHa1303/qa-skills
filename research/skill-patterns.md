# Which skill patterns transfer to testers without code access?

**The tester can decide what would count as evidence, where to look for it and what to try next.** Those decisions need neither source code nor a test runner. They do require a distinction between intended behavior, observed behavior and a proposed explanation. A tester can show that canceling one item also removes another from view. That observation alone establishes neither the cancellation policy nor what happened in storage.

This reading of Matt Pocock’s `mattpocock-skills` **1.3.1** uses paths relative to the plugin root and counts lines from the start of each file, including frontmatter (`.claude-plugin/plugin.json`, lines 2–6, 21–49). The source statements below describe the originals. The examples and failure modes are my interpretation, not results from a product test or an evaluation of these skills with testers.

The examples follow a fictional store where a tester has an approved policy, a test account and the order screen. They assume the [skills-only design brief](https://github.com/HBaHa1303/qa-skills/issues/2): the tester retains judgment and needs no new toolchain.

## Which questions need a human?

### Grilling: separate facts from decisions and ask in dependency order

`skills/productivity/grilling/SKILL.md`, lines 6–8 and 24–30, groups **all currently independent questions** into a round, offers recommendations and waits for answers. Fact-finding can continue separately. The user confirms shared understanding before action. The original assigns lookups to subagents; the distinction between a fact and a decision survives even when the tester alone can see the screen.

**Example.** The tester can already see a Cancel button beside each item. The policy omits mixed shipments. Two questions are ready: should a pending item remain cancellable after another ships, and which customer roles are in scope? A proposed answer is not approval. What confirmation should appear after a successful mixed-order cancellation depends on the first answer.

**Failure mode.** Asking for confirmation text in the first round quietly assumes the action is allowed. The button proves availability, not entitlement.

### Domain modeling: test a term with a counterexample

`skills/engineering/domain-modeling/SKILL.md`, lines 8 and 44–64, distinguishes using vocabulary from changing it. It challenges conflicting terms with concrete cases, checks claims against code and keeps definitions separate from specifications. Without code or editing authority, a tester can surface a conflict between policy and observation, not settle it by rewriting the glossary.

**Example.** If item A ships and item B is canceled, is this a “canceled order” or an “order with a canceled item”? The difference changes whether the tester expects the entire order to leave the active list. A definition clarifies the object; the policy must still establish list membership.

**Failure mode.** Treating both phrases as synonyms makes disappearance of an active order look correct.

## What would convince the tester?

### TDD: agree what the observation can prove

`skills/engineering/tdd/SKILL.md`, lines 12–26 and 28–31, asks the user to confirm a public observation boundary (a *seam*), including what it catches and misses. The expected result comes from an independent source. `skills/engineering/tdd/tests.md`, lines 45–61, contrasts inspecting storage with retrieving through the public interface.

**Example.** Suppose the approved example says canceling B leaves A visible as shipped. Reopening order details can check that claim. It cannot establish that money reached the customer. Refund settlement remains unverified without independent evidence.

**Failure mode.** Using the success banner as both the source of the expected result and the proof of success lets a missing item pass unnoticed.

### TDD: let one result change the next check

`skills/engineering/tdd/SKILL.md`, lines 32–38, pairs one failing test with one minimal implementation, learning between cycles. The learning transfers; checking an existing build is not test-driven development and does not include implementing a fix.

**Example.** A disappears immediately after canceling B. Before trying more shipping combinations, the tester reopens the same order to distinguish a transient display problem from a discrepancy that survives reopening.

**Failure mode.** Running a predetermined matrix without revisiting the first discrepancy can produce many screenshots and no answer about persistence.

### Diagnosing bugs: reproduce the exact symptom before explaining it

`skills/engineering/diagnosing-bugs/SKILL.md`, lines 12–16, 49–66 and 68–86, requires redacted evidence, a demonstrated failure signal and removal of one condition at a time. The original requires an executable command even for human-assisted runs. A manual reproduction preserves the evidence discipline but does **not** satisfy that automation requirement.

**Example.** On fresh equivalent orders, A was absent immediately after cancellation in three of five attempts but visible after reopening each time. Removing a coupon leaves the symptom intact. If no attempt reproduces it, the useful finding is what was tried and what redacted evidence is missing.

**Failure mode.** Counting any cancellation error as a reproduction confuses a rejected request with a successful cancellation followed by a missing item.

### Diagnosing bugs: distinguish competing predictions and retest the original case

`skills/engineering/diagnosing-bugs/SKILL.md`, lines 88–112 and 114–135, ranks falsifiable explanations, invites nonblocking feedback, changes one variable per probe and revisits the original scenario after a fix. A tester can compare predictions without instrumenting code, applying a patch or asserting an internal cause.

**Example.** If the symptom depends on mixed shipping states, two pending items should not show it. If it depends on the active filter, changing only that filter should change the result. On a candidate build, the tester can compare both the reduced case and the original coupon order against the earlier reproduction rate.

**Failure mode.** A single clean run of the reduced case neither rules out an intermittent failure nor verifies the original report.

## How do the patterns fit together?

### Writing for agents: share a reference without starting another task

`skills/productivity/writing-for-agents/SKILL.md`, lines 10–18, 29–41 and 76–79, separates ordered work from references needed only on particular branches. `skills/productivity/writing-for-agents/SKILL-MECHANICS.md`, lines 5–14, distinguishes who can invoke a skill from who can use a common reference. This distinction appears in practice: `tdd` reads domain language and conditionally consults design vocabulary (`skills/engineering/tdd/SKILL.md`, lines 10 and 26); reading terms alone is not active domain modeling (`skills/engineering/domain-modeling/SKILL.md`, line 8).

**Example.** The tester uses the same definition of “order item” in a test and a defect report. Only a mixed shipment requires the shipping exception. Neither lookup requires a terminology workshop or an agent capable of invoking other skills.

**Failure mode.** Copying the exception into both records as separate policy statements lets one drift after a policy change.

### Writing for agents: make the stopping condition match the decision

`skills/productivity/writing-for-agents/SKILL.md`, lines 45–58, distinguishes a clear stopping condition from how much work it demands. The originals use different checkpoints: grilling waits for confirmation (lines 26–30), while diagnosis shares hypotheses without waiting (lines 90–98). Neither rule implies automatic permission to act.

**Example.** The tester can continue comparing already authorized test orders while an explanation awaits feedback. A verdict on mixed-shipment eligibility still needs an agreed rule. The report can state the observed outcome and identify that decision as open.

**Failure mode.** Treating silence as policy approval converts a provisional explanation into an unsupported pass or fail. Requiring approval of every tentative explanation creates the opposite error: useful observation stops unnecessarily.
