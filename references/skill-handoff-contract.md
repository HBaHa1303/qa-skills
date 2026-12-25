# Skill handoff contract

A **skill handoff** is a storage-neutral QA work product that carries context from one QA skill to another. It supports the next testing decision; it is not an official run record unless the project separately recognizes it as one.

## Envelope

Use any medium that preserves these fields. Do not require a database, file format, service or runtime tool.

| Field | What to record | Boundary |
| --- | --- | --- |
| `requested decision` | The decision the tester needs next, in their words | Do not replace it with a broader verdict or recommendation |
| `test baseline` | In-scope checks, coverage, priorities and mandatory checks | The baseline is the reference for what remains unverified; it is not a result |
| `run now` | Checks selected for immediate execution and intended order | Selection can change without changing the baseline; it is not evidence that a check ran |
| `assertion-level evidence` | For each test assertion: applicable expectation and source, preconditions, observations, test result or execution status, and limits | Keep Pass, Fail, Not Run, Blocked, Inconclusive and unknown execution status distinct |
| `provenance` | Who supplied or observed each item, source or recording, target/build/environment, test data and relevant history, time or observation window, and whether it was inspected or reported | Attribute a report separately from an observation inspected directly |
| `limits` | Time, access, action, disclosure, retention, volume and other constraints | Limits travel with the evidence; a new session must not infer permission from access |
| `test execution permission` | The explicit actor, target, environment, actions, effects and limits authorized for a check, if any | Permission is scoped and expires or changes; the handoff never grants it |
| `open gaps` | Coverage gaps, missing rules, unresolved discrepancies, unknown details and blocked work | A gap is not a test result and must not be silently filled with an inference |
| `smallest safe next decision` | The narrowest decision that can be made now, its supporting evidence, and the condition or owner for the next step | It may be to pause, ask, run a check or leave the task Inconclusive; it is not a release acceptance |

A field may say `unknown`, `not supplied` or `not applicable` with a reason. Omission is not a substitute for a known unknown.

## Invariants

1. **Assertion locality.** Every test result is limited to its assertion, conditions and evidence. An overall summary cannot upgrade an assertion-level gap.
2. **Observation/inference separation.** Record what was seen and what it may mean separately. A screenshot, report or current behavior does not by itself establish expected behavior or authority.
3. **History preservation.** Append a new observation, result or revalidation entry. Never overwrite the earlier account when facts, conditions or sources change; retain the reason for the update.
4. **No inheritance of authority.** A handoff does not grant test execution permission, authority to set expected behavior, authority to publish an Official run record, a verdict, release acceptance or acceptance of remaining Release risk.
5. **Scope fidelity.** Test baseline, Run now, test prioritization and results remain distinct. Deferring or excluding a check does not make it verified.
6. **Provenance fidelity.** A consumer can tell whether an item is new, stale, revalidated or unknown and can identify the source and conditions used for that state.
7. **Safe continuation.** The next action stays within current permission and limits. If permission, safety or a material comparison is missing, pause the affected work and name what would let it resume.
8. **Storage neutrality.** The contract is satisfied by a readable work product in any project-approved medium. No runtime tooling, schema, transport or persistence service is implied.

## Minimal handoff

When time is short, preserve at least the requested decision, test baseline, Run now, assertion-level evidence, provenance, limits, test execution permission (or explicitly `none/unknown`), open gaps and smallest safe next decision. If a field cannot be recovered, mark it unknown and lower the claim rather than reconstructing it from memory.

## Consumer check

Before acting on a handoff, the next skill should confirm: target/build and decision match; each assertion's current state is traceable to evidence; material changes and permission are revalidated; open gaps and contrary evidence remain visible; and the proposed next decision does not exceed the evidence or authority carried forward.
