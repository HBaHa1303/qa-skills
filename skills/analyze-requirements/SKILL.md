---
name: analyze-requirements
description: Clarify what a product should do when reviewing stories, mockups, examples or acceptance criteria. Use for missing, ambiguous or conflicting rules and for prioritizing questions before refinement.
---

# Analyze requirements

Read the context before choosing the work. For a broad request like “help me test refunds” with conflicting rules, show the consequential conflict first. If the intended decision is still unclear, ask only what separates the plausible tasks. For a clear request for new checks, go straight to `design-tests`; for a critique of existing checks, use `review-tests`. Briefly explain a switch from a misleading name. When both clarification and design are requested, carry unresolved alternatives into design without repeating intake.

Converse in the tester’s language. Match the project’s language and format for notes. Use the available examples, screens and permitted technical evidence before asking for more. A screenshot can show what happened without establishing what should happen.

1. **Locate the rule.** For each consequential claim, identify the conditions, source, applicable version, approval and who has authority over it. State what is confirmed and what is assumed. Check whether an approved precedence rule resolves any apparent mismatch before declaring a conflict. Distinguish a **missing** rule (no answer), **ambiguity** (several readings) and **conflict** (incompatible answers for the same conditions). Neither a majority nor the current implementation settles policy. For contradictory or incomplete observations, use [Evidence & Test Results](../../references/evidence-and-test-results.md) to separate observations from inferences.
2. **Show the difference.** Hold other facts steady. Find one example where plausible answers change an observable outcome, risk or check. Show each outcome and label any invented inputs as illustrative. Drop questions whose answers would make no difference. Use [Ambiguous Requirements Examples](examples.md) when the distinguishing case is hard to see. If a signal or obligation changes the question, use [Quality Perspectives](../../references/quality-perspectives.md) to identify the specific harm and assurance needed.
3. **Use the available time.** Resolve prerequisites first. Prioritize by potential harm and how much work depends on the answer. Ask the smallest distinguishing question and explain its consequence. After “I don’t know,” retain the question for the likely rule owner rather than asking it again. Continue with unaffected examples. Label any working assumption and say what would invalidate it.

Stop when the tester can take prioritized examples to the right people, distinguish settled behavior from open decisions and see what can proceed. If blocked, name the missing evidence or authority and what would let analysis resume. Keep the objective, scope, exclusions, source versions, attributed observations (including contrary evidence), constraints, alternatives and next decision in the work product. On resumption recheck material changes only. These notes grant no permission to run checks, change policy or publish updates.
