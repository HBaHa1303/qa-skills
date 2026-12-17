# Learning Review Prompts

Pick the question whose answer would change the testing decision. For example, customers saw two settled fees after retry, despite a pre-release Pass.

- **Assumption:** Did the check equate a timeout with a rejected payment? What if the first submission succeeded but the reply never arrived? Consider both outcomes before selecting the setup.
- **Design:** Could the check pass even with two settlements? If it observed only a confirmation screen, extend the assertion to the final fee count for the same order at the applicable settlement point. A second screen check has the same blind spot.
- **Data:** Did the retry reuse the original order or start a new one? If the setup always created a fresh order, preserve the original relationship in an isolated fixture. If the relationship is unknown, seek minimized run evidence before calling it a setup fault.
- **Evidence:** Can another tester distinguish two submissions, two displayed rows and two settled fees? Record a safe correlation label, attempt times, relevant configuration and the observed final state instead of retaining a customer record.
- **Value:** If the earlier check really did exercise and observe the same thing, what would another run teach? Vary a plausible condition or sample repeated attempts only if that would change the decision. Otherwise keep the check and identify what evidence would reopen the question.
