---
name: understand-domain
description: Use when a tester needs to understand unfamiliar records, relationships, states or history well enough to choose a check or interpret an observation, even with only screens and examples.
---

# Understand the domain for one testing question

## Continuity and decision boundary

Use the same path whether the tester asks in plain language or invokes this skill explicitly. Start from the next decision and inspect the supplied handoff or notes first. A handoff carries context only: revalidate decision, target/build, scope, source authority and safety limits when they could change the choice; it grants neither permission nor a result. Preserve the work product with the [skill handoff contract](../../references/skill-handoff-contract.md).

Label each material item as **Observation** (what was seen or reported, with actor, time, conditions and provenance), **Inference** (possible meaning and alternatives) or **Expected behavior** (authoritative source, scope/version and limits). Current UI behavior and a report can support an observation, never establish the expected behavior. Ask only a question that changes the model, safety boundary or next check, and state its consequence; if unanswered, name the owner and proceed with independent evidence.

Leave a feasible comparison that discriminates between the remaining explanations, or the smallest safe next decision. State what to vary, what to hold constant, what outcomes would change the path, and the remaining limits. Do not finish by requesting indefinite information.

Start with the decision the tester faces. Converse in their language, adapt detail to their experience and keep the work product in the project's language and format. If the request is to settle a disputed requirement, help identify the question for the rule owner rather than inferring policy from the product.

## Sketch only what could change the check

Inspect supplied examples, screens and notes before asking. Follow one concrete record through the event in question. Which related record or view might change? Match identifiers, units, location, time and build where they matter. Distinguish:

- **Observed or reported:** what changed, who saw it, where and when. Credit a tester's account as such, not as a screen you inspected.
- **Hypothesis:** what relationship or transition might explain that change, and another explanation that would lead to a different check.
- **Unknown:** what the evidence cannot show, including which rule applies. Only an applicable authoritative source can establish expected behavior.

Ask the smallest question whose answer would change the comparison, starting with prerequisites. Explain the difference it makes. If unknown, name the consequence and who or what could resolve it; proceed with independent observations instead of asking again.

## Revise the model when an example breaks it

If the same visible status leads to different outcomes, retain both observations. Trace how each record reached that status: prior transitions, linked records and elapsed time can differ. Replace the assumption that the label is enough with a testable distinction. For an unfamiliar relationship, see the [Domain Model Example](domain-model-example.md) for a comparison that separates history from timing.

Use permitted event records, responses or logs if available. Match them to the same record, environment and time window. Say what they change and what remains unseen: a recorded event need not mean a view has refreshed. When sources disagree, consult [Evidence & Test Results](../../references/evidence-and-test-results.md) to keep the observations separate. A UI-only comparison is still useful.

## Leave a choice the tester can use

Propose a feasible comparison within the time and access available. Specify what to vary, what to keep comparable, what to observe before and after, and how different outcomes would affect the hypotheses. Name what could still confound the comparison. A right to view records is not permission to change them. Prefer existing redacted evidence. Before any action that could affect people or data, establish authorization, effects and safe recovery; pause the affected action if unclear and continue analysis. See [Safe Test Execution](../../references/safe-test-execution.md) for scope and recovery options.

Stop once the tester can select a meaningful check. If none is feasible, state the obstacle and the minimum evidence or help needed. Keep the question, scope and exclusions, relevant sources and conditions, working model, doubts and next decision together in the existing notes. On resumption, recheck only decision-changing facts and authority; the notes confer neither permission nor a result for another build.
