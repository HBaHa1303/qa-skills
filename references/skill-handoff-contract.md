# Skill handoff contract

Start at the tester's requested decision, whether they name a skill or ask in plain language. Read permitted work first. Ask only what changes the decision, safety or next check; explain why. Adapt pacing, language, explanation and format, not the agreed scope, permission, evidence standard, result meanings or tester's judgment. Reuse evidence across requested decisions, label each separately and explain a switch when the goal changes.

## Envelope

A skill handoff carries context for the next decision in the existing QA work product. Use any approved medium; no intake form, format or tooling is required. Keep only material, permitted details. Mark unknowns and limit the claim rather than reconstructing missing facts.

- **Context:** identify the work product, its purpose and status (e.g. draft or working note), requested decision, [test baseline and selection](#test-baseline).
- **Expected behavior:** identify the applicable rule, source, authority, approval, version, scope and precedence. Observed behavior alone cannot set policy.
- **Evidence:** link case and assertion IDs to each attempt, actor, attributed observation (reported or inspected), target build, environment, linked records, data state, relationships, history and time window. Record execution status and the supported result or why none follows. Keep [Pass, Fail, Blocked, Not Run, Inconclusive and unknown execution status](evidence-and-test-results.md) distinct. Separate inferences and competing explanations from observations; keep contrary evidence visible. Results apply only to the supported assertion and conditions; a summary cannot close a coverage gap.
- **Permission and limits:** identify who may do what, where, on which data, with what effects, volume, time, expiry and recovery constraints. Include access, copying, retention and sharing limits. If no grant is established, say so.
- **Change:** append what changed, when, according to whom and why; keep the original account under its own conditions. Mark new, stale, revalidated or unknown information.
- **Continuation:** name open questions, blockers, owner and next decision or skill. Give the smallest safe comparison, why it matters, prerequisites, what to vary or hold steady, expected observations, what each would distinguish and remaining limits. If blocked, name what would permit resumption and continue independent safe work.

### Minimal handoff

Under time pressure compress the same material facts in place: work identity, purpose and decision; baseline versus Run now; source authority, approval, version and precedence; affected assertions with attributed attempts, observations, relevant conditions and relationships, execution status and supported results; permission and limits; changes and their source; gaps and owner; next safe comparison and why. Reference accessible details rather than copying them. Leave the task open if needed; Inconclusive describes an assertion, not the task.

## Test baseline

Keep agreed scope, exclusions, stable case and assertion identities, coverage, priorities, mandatory status and remaining exposure together. Priority determines neither obligation nor order. Keep **Run now** (feasible selection and order), **Defer** (useful later, with a revisit trigger) and **Exclude** (outside scope, with a reason) separate. Selection, design and readiness establish neither execution nor risk acceptance. Changing time or order leaves the baseline intact. Surface proposed changes with reason and owner; preserve the prior baseline when a change is agreed.

## Consumer check

1. Resume at the next decision. Compare scope, rules, build, environment, evidence, risk and timing; revalidate only affected claims. Trace each new judgment to the `execute-tests` assertion record where available: case and assertion IDs, attributed attempts under original conditions, gaps and limits. Prior verdicts and release advice are history, not current conclusions.
2. Verify the current actor's grant, expiry, remaining allowance and recovery path against the actual target and effects using [Safe Test Execution](safe-test-execution.md). Isolate consequential actions while target, effects or outcome are unknown. Match uncertain effects to the original attempt by linked records and time, not a reused ID alone. If ambiguous, ask the authorized owner; keep the outcome unknown and block retry.
3. Verify current or replacement data per assertion, including relationships and history. A reset balance may support a display check but cannot establish no prior spend. Adapt the next comparison to the evidence without changing the baseline.

## Before switching skills, testers, sessions or targets

Identify unfinished assertions that depend on shared state, history or a time window. Before a reset, handoff or consuming action, flag what is already lost or could expire. Preserve those conditions where permitted, or ask the tester which coverage to protect if checks compete.

## Where to record progress

At meaningful milestones append permitted changes to the existing suitable note, draft or project record. If none fits, confirm purpose and destination once before creating one. Keep chat-only drafts in chat. If writing is prohibited, offer only permitted guidance, not a duplicate elsewhere.

Project practice determines official status, not write access. Require explicit authority for the specific creation or update of an Official run record; ask if unclear. A handoff grants no execution, policy, publication, defect closure, release or risk acceptance authority. Check viewing, copying, retaining and sharing independently for each destination and audience. Prefer minimal synthetic or redacted details; redaction does not override restrictions.
