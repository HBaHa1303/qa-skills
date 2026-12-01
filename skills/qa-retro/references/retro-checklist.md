# QA Retrospective & Harness Improvement Checklist

## Table of Contents

- [1. Deterministic Check vs. Prose Rule Classifier](#1-deterministic-check-vs-prose-rule-classifier)
- [2. Living Domain & Glossary Promotion Rules](#2-living-domain--glossary-promotion-rules)
- [3. Escaped Defect Root-Cause Lenses](#3-escaped-defect-root-cause-lenses)

---

## 1. Deterministic Check vs. Prose Rule Classifier

When a failure happens repeatedly, pick the strongest cheap guardrail first:

1. **Mechanical / Syntactic Pattern -> Deterministic Script / Lint / CI Gate:** Examples include empty `catch {}` blocks, route handlers missing auth decorators, banned secret patterns, CSV schema drift, or missing test coverage on Tier 1 folders. Build or extend a linter/CI check rather than adding a prose reminder.
2. **Missing Context / Navigation -> Pointer in `docs/qa/context.md`:** Examples include unknown seed commands, missing staging URLs/tiers, undocumented OpenAPI/schema paths, or inaccessible log locations.
3. **Human/Agent Judgment Call -> `GLOSSARY.md` / `docs/adr/` / Reference Probe:** Examples include domain invariants, `Waiver` thresholds, or subtle multi-layer `Test Oracle` rules that cannot be parsed mechanically.

---

## 2. Living Domain & Glossary Promotion Rules

- **Promote to `GLOSSARY.md`:** Any confirmed `Implicit Business Rule` (`RULE-*`) or disambiguated domain term (`AMB-*`) reused across modules. Keep `GLOSSARY.md` purely domain-level (meaning + `_Avoid_` synonyms), free of file paths or code snippets.
- **Promote to `docs/adr/`:** Only decisions that are hard to reverse, surprising without context, and chosen over genuine alternatives.
- **Promote to `docs/qa/context.md`:** Concrete pointers (`API / Contract Specs`, `Database Schema`, `Seed / Reset Command`, `Observability / Logs`, `Environment Safety Tier`).

---

## 3. Escaped Defect Root-Cause Lenses

For each escaped `Defect` or `No-Go` gate, answer:
1. Which `qa-skills` stage should have caught it (`qa-interrogate-spec`, `qa-audit-diff`, `qa-design-tests`, `qa-execute-tests`, `qa-audit-coverage`)?
2. Was it missed because of a **missing probe**, an **over-mocked `False-Confidence Test`**, a **`read-only` environment blind spot**, or **stale domain docs**?
3. What single automated regression check + `evals/` benchmark trap ensures this exact `Failure Mode` never escapes twice?
