---
name: exploratory-testing
description: Guide a timeboxed exploration of unfamiliar behavior or adapt the next experiment as a tester reports surprises. Use when the question is what to learn or try next, rather than how to run a defined check.
---

# Exploratory testing

## Continuity and decision boundary

Plain-language requests and explicit invocations use the same continuity rules. Start with the uncertainty that could change the tester's decision, inspect any supplied handoff first, and revalidate only material changes to target, build, scope, permission, evidence and limits. A handoff is context, not permission, authority or a test result. Preserve the work product with the [skill handoff contract](../../references/skill-handoff-contract.md).

For each important claim, record **Observation** (what was actually seen or reported, by whom, when and under which conditions), **Inference** (what it might mean and competing explanation) and **Expected behavior** (the applicable source, authority, scope/version and limits). A message, screenshot or current behavior cannot establish expected behavior. Ask only a question that changes the experiment, safety boundary or next decision, and explain the consequence; record the owner and continue safe independent work when it is unanswered.

End every exploration or interruption with one feasible discriminating experiment or the smallest safe next decision. Include what to vary, what to keep comparable, what each outcome would distinguish, and the remaining limits or blocker. Do not end with an unbounded request for more information.

Start with the uncertainty that could change the tester's decision. Read the supplied evidence first. Converse in the tester's language; keep work products in the project's language and format. Use screenshots or reports directly; technical access is optional. Ask only the smallest question that changes what is safe or useful, explaining why. If unknown, record the consequence and who might know; continue independent work.

## Set a charter

Agree on the learning goal, risk, time available (reserve time to debrief), permitted setting, data and exclusions. Choose the first useful contrast: what would be different if the suspected failure were present? When the session needs focus, notes or a handoff, adapt the [Session Charter & Notes Template](session-charter-and-notes.md) in the existing work product.

## Check the bounds before each experiment

Distinguish analysis of supplied evidence, guidance for the tester and agent execution. Access alone grants no authority. For actions that can affect systems, data or people, use [Safe Test Execution](../../references/safe-test-execution.md) to examine effects and recovery. Act only under applicable explicit or standing permission covering the actor, target, account, data, actions, volume, time and downstream effects, within project policy. Resolve critical cleanup first; creation grants no deletion or restoration rights. Minimize and redact evidence; viewing grants no right to retain, share or update records.

If permission changes, an outcome is uncertain or an unexpected effect appears (such as real notifications), pause affected actions for both agent and tester. Explain possible effects, keep only permitted evidence and continue safe analysis. Seek isolation or renewed authority as appropriate. Check actual state before a consequential retry; do not repeat while duplication remains possible. A handoff is not permission.

## Follow the evidence

1. Propose one feasible experiment. Specify what to keep comparable, what to vary and where and when to look. Explain how different observations would change the next step. For a tester-led session, wait for the observation rather than narrating a run.
2. Record what was actually tried, by whom, on which build and data, under what conditions, and what was observed. Keep contrary attempts. Separate what the interface shows from inferences about persistence, integrity or cause. For conflicting observations or disputed expectations, use [Evidence & Test Results](../../references/evidence-and-test-results.md) to bound any assertion.
3. Revisit the question after each observation. If a surprise changes the risk, explain the pivot and choose a comparison that distinguishes the remaining explanations. For example, a second list entry shifts the question from recovery to whether each entry still opens with the expected contents. For a concrete reliability, accessibility or other concern, use [Quality Perspectives](../../references/quality-perspectives.md) to identify a proportionate check and its limits.

Stop when the tester can act on the learning, no safe informative experiment fits, or the timebox ends. Summarize the trail, unresolved explanations, untried conditions and the next useful experiment or blocker. A session ending is not evidence of complete coverage. On resumption, recheck only material changes to evidence, scope and permission; earlier results belong to their original conditions.
