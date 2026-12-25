# QA skills

Start with the decision you need, in your own language. A story, screenshot or description of what you saw can be enough. Include any limits on time, access or actions. You can ask for advice without granting system access.

> The developer says the duplicate shipping fee is fixed. I saw one fee on ordinary checkout. The customer retried after a timeout. What have I verified?

Start with **verify-fix** in [investigate-bug](skills/investigate-bug/SKILL.md). One fee supports the ordinary path, not the retry. If you also need to choose regression checks for the next 30 minutes or advise on release, ask for those decisions together. No sequence is required.

| What do you need to decide? | QA skill |
| --- | --- |
| Which rules are missing or in conflict? | [analyze-requirements](skills/analyze-requirements/SKILL.md) |
| Which relationships or state changes could explain what I see? | [understand-domain](skills/understand-domain/SKILL.md) |
| What scope, resources and completion evidence can we agree on? | [plan-testing](skills/plan-testing/SKILL.md) |
| Which checks fit now, and what should wait? | [prioritize-tests](skills/prioritize-tests/SKILL.md) |
| Which new examples could expose a fault? | [design-tests](skills/design-tests/SKILL.md) |
| Which records meet the preconditions for each assertion? | [prepare-test-data](skills/prepare-test-data/SKILL.md) |
| Where is an existing suite weak, repetitive or incomplete? | [review-tests](skills/review-tests/SKILL.md) |
| How should I run these checks, and what do the observations support? | [execute-tests](skills/execute-tests/SKILL.md) |
| What should I try next after this surprise? | [exploratory-testing](skills/exploratory-testing/SKILL.md) |
| How can I distinguish explanations, or verify this particular fix? | [investigate-bug](skills/investigate-bug/SKILL.md) — `investigate` or `verify-fix` |
| What can I report now, and to whom? | [report-bug](skills/report-bug/SKILL.md) |
| What release advice does the evidence justify? | [assess-release](skills/assess-release/SKILL.md) |
| What should change in our testing after this incident? | [learn-from-production-bug](skills/learn-from-production-bug/SKILL.md) |
| What is worth automating, and what still needs judgment? | [assess-automation](skills/assess-automation/SKILL.md) |

Carry the existing work product into another session using the [skill handoff contract](references/skill-handoff-contract.md). Keep sources, versions, conditions, observations, disagreements, gaps and the next question with it. A handoff does not transfer a result to another build or grant permission to act. People decide whether to release and accept remaining risk.

The skills link to [shared references](references/) and local examples or checklists when useful. For contrasting scenarios and how to judge a response, see [Reviewing a QA skill](evaluations/README.md).
