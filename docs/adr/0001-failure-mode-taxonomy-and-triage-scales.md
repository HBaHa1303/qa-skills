---
status: accepted
---

# Lock 10-Class Unified Failure-Mode Taxonomy and Internal Triage Scales

We adopted a single 10-class Failure-Mode Taxonomy shared across both black-box (spec/UI/logs) and grey/white-box (code/diff/DB) QA modes, paired with canonical internal triage scales (`S1-Blocker` to `S4-Minor` for `Severity`; `P0-Immediate`, `P1-High`, `P2-Normal`, `P3-Low` for `Priority`, aligned with the tracker adapter spec in issue #7).

## Considered Options

- **Taxonomy scope**: Keeping only the initial 7 classes versus adding `Boundary & Input Validation Defect`, `Contract / Integration Drift`, and `Silent Failure` (chosen). Excluding them forced validation off-by-ones into `Implicit Business Rule` and swallowed-error false successes outside first-class risk checks; performance/load and offensive pentesting remain out of scope.
- **Dual-mode framing**: Maintaining separate black-box and white-box taxonomies versus one unified taxonomy identified via either observable symptoms or code/DB evidence (chosen), avoiding duplicate names for the same `Defect` across requirement review and bug triage.
- **Canonical flaw term**: Standardizing on `Defect` (avoiding `Bug` and `Issue` in skill prose) keeps tracker records (`Issue`) and risk patterns (`Failure Mode`) unambiguous, while adapter export formats (such as TestRail `Expected Result` or `BUG-NNN` local filenames) remain isolated in tracker/export adapters.

## Consequences

- Every pillar skill in `qa-skills` classifies risks and findings using the same 10 failure-mode classes and `S1`–`S4` / `P0`–`P3` internal scales before any tracker adapter translates labels for GitHub, GitLab, Jira, or Linear.
- Adding or splitting a top-level failure-mode class later requires updating checklists and release-gate criteria across multiple skills.
