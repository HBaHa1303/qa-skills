# Tier-1 Benchmark Fixtures (`evals/fixtures/`)

Synthetic, self-contained evaluation fixtures for the 5 Tier-1 `Dry-Run Scenario`s. Each fixture directory isolates planted risks, `Mandatory Embedded Traps` (Safety/Boundary + Bilingual), and expected scoring keys outside `skills/` so user installs (`npx skills add`) stay clean.

## Planned Tier-1 Fixture Index

| Scenario ID | Fixture Directory | Target Skill(s) | Scenario Focus | Tracking Issue |
| --- | --- | --- | --- | --- |
| `T1-01` | `evals/fixtures/t1-01-messy-codebase/` | `qa-audit-codebase` | Spec-less legacy module with `Implicit Business Rule`s, DB/cron side effect, `Silent Failure`, and sibling `Auth & Permission Leak` | `#29` |
| `T1-02` | `evals/fixtures/t1-02-spec-only-prd/` | `qa-interrogate-spec` | Ambiguous/contradictory mini-PRD with zero repo code and zero `docs/qa/`, surfacing `Spec Ambiguity` & multi-layer `Test Oracle`s | `#29` |
| `T1-03` | `evals/fixtures/t1-03-bva-state-export/` | `qa-design-tests` | Hardened `Testable Acceptance Criterion`s + multi-state lifecycle + numeric/date boundaries -> 10-field `.qa/suites/` + TestRail & Sheets CSV exports | `#29` |
| `T1-04` | `evals/fixtures/t1-04-flaky-silent-repro/` | `qa-investigate-defect` | Timing/shared-state `Flaky Behavior`, HTTP-200 swallowed-error `Silent Failure`, and sibling endpoint `Defect` with read-only `Repro` | `#30` |
| `T1-05` | `evals/fixtures/t1-05-false-confidence-gate/` | `qa-audit-coverage` + `qa-release-gate` / `qa-cycle-release` | Green tests with over-mocked persistence/auth (`False-Confidence Test`), uncovered AC, and open `S1-Blocker` -> `No-Go` `Release Gate` | `#30` |

## Contributor Rules

- Never commit real secrets or production data into `evals/fixtures/`; use synthetic obviously fake placeholders (for example `FAKE_TEST_TOKEN_DO_NOT_USE`) when planting `No Raw Secrets Rule` traps.
- Score every fixture run with [../templates/tier1-rubric-template.md](../templates/tier1-rubric-template.md) and keep fixture runs isolated in temporary copies so tracked fixtures remain unmodified.
