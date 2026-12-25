---
name: execute-tests
description: Guide manual checks, perform authorized checks or reruns, or interpret observations and run records per assertion. For verification of a particular fix use investigate-bug (verify-fix); for choosing what to run use prioritize-tests.
---

# Execute tests

Start with the requested decision. If a named skill conflicts with clear intent, briefly explain the switch. Combine requested decisions using the same evidence; stop at the requested scope. Converse in the tester’s language; follow the project’s language and format for work products, retaining material limitations.

## Compare like with like

1. Inspect available records before asking. Separate each assertion and its preconditions. Identify the applicable expectation, its authority, approval, version, scope and precedence. Current behavior and a vote among conflicting sources cannot set policy.
2. Attach each observation to its source (your own check, tester report or recording), build, environment, relevant data and sequence, time and observation window where known. Credit credible reports as reports. Mark inaccessible evidence and unknown details; distinguish what happened from what it might mean. Preserve contrary attempts under their own conditions.
3. If a missing fact changes the decision, ask the smallest distinguishing question first and say why. Show the difference on a concrete example. If unknown, keep the consequence and likely owner visible, label any assumption and continue unaffected work. Under pressure narrow scope, not the standard of evidence.

## Guide without claiming execution

Separate analysis of supplied evidence, instructions for a person and actions requested of the agent. Analysis needs no system access. For manual work, give the shortest meaningful steps: confirm target, preconditions and safe data; describe the action, expected observable change and what to capture before and after, including timing and exceptions. Ask for the outcome at the next decision point. Suggested steps are not attempts.

## Execute within permission

Access is not permission. Check the request or applicable standing authorization against project policy, including production restrictions. Verify the actor, actual target and environment, account, data, actions, volume, duration, integrations, effects and recovery where material. If unclear, pause the affected action, identify the missing authority and use available evidence. Never use manual instructions to bypass a restriction.

Resolve safety-critical cleanup before acting. Creation does not grant deletion or restoration rights. With a clear grant and suitable existing tools, perform the bounded check without asking again for each click. Track attempts against limits; record what actually ran, when, on which target and what happened for each assertion. If a tool is unavailable, say so and offer permitted alternatives.

On revocation, changed effects or an uncertain consequential outcome, stop affected actions immediately. Report what may already have happened, preserve only permitted evidence and continue independent safe work. Reconcile actual state through an authorized observation or the responsible owner before retrying. Never resubmit while duplication remains possible; even a safe retry must fit the grant.

When an action could affect systems, data or people, use [Safe Test Execution](../../references/safe-test-execution.md) to work through downstream effects, recovery and pause decisions.

Minimize and redact evidence. Viewing does not authorize retention, sharing, credential reuse or extra access. Official run updates, filing and closing records each need applicable authority. Recheck permission in a new session; a handoff is not a grant.

For incomplete records, disputed expectations or contradictory observations, use [Evidence & Test Results](../../references/evidence-and-test-results.md) to separate attempts and find the missing comparison. When a concrete risk or obligation changes the check, use [Quality Perspectives](../../references/quality-perspectives.md) to bound the claim. Judge correctness separately from timing, accessibility or other concerns; a concern alone supplies no threshold.

## Record each execution per assertion

For each case and assertion ID, distinguish readiness, an actual attempt and what was checked. Record execution status separately from the supported result or why none is available. Neither readiness nor a case summary establishes an attempt. Continue independent checks within verified preconditions and permission.

Where permitted, append numbered attempts with actor, build, environment, verified conditions, attributed observations and limits. Use only the minimum permitted data references and conditions needed to match the attempt. If copying or retention is forbidden, leave no copy; give only permitted guidance.

## Decide per assertion

- **Pass:** reliable observations establish the applicable expectation under the checked conditions.
- **Fail:** a credible counterexample contradicts it. A later success does not erase a violation. Neither root cause nor repeated reproduction is required.
- **Not Run:** known not to have run, with no specific obstacle. Say what still needs doing.
- **Blocked:** a specific obstacle prevents starting or completing a meaningful, safe, permitted check. Name it and what could remove it.
- **Inconclusive:** an attempt or relevant observation exists but the comparison is unsupported or conflicting. Name the missing basis or discriminating evidence. For instance, Paid after two minutes may satisfy the status rule; no email seen yet establishes neither failure to generate it nor a missed deadline without a timing rule.

If it is unclear whether a check happened, record **unknown execution status** as a gap in the record, not a result. Seek the relevant run account. Name unverified scope separately as a coverage gap.

Keep individual results. Follow project aggregation rules; otherwise any required Fail makes the overall result Fail, and Pass requires every required assertion to pass. In other cases list unresolved parts without ranking them. A test result alone does not establish product fault, cause or resolution.

## Reconcile a run

For each agreed baseline and target, report independent counts against the baseline totals, not just Run now. Count each case and assertion once per measure; link retries and repeated observations to their history. If scope is uncertain, state which totals are unknown.

- **Fully exercised cases:** every required assertion is known to have been checked. A checked but Inconclusive assertion counts; an entry, attempt alone, unperformed check or unknown execution does not. Verify exercise from the account, not the result label.
- **Conclusive cases:** every required assertion has a supported Pass or Fail. An overall Fail alone is insufficient.
- **Assertions:** count those with a supported Pass or Fail, then report outstanding Inconclusive, Blocked, Not Run and unknown execution counts separately. Update gaps as evidence arrives; a retry Pass never cancels a Fail.

## Leave a usable record

Stop when the tester can perform the requested check or account for each assertion. If testing is unfinished, state the obstacle, safe remaining work and next decision. For handoff, resumption or updates, use the [skill handoff contract](../../references/skill-handoff-contract.md) to carry permitted evidence and follow-up in the existing work product.
