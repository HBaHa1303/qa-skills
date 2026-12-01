# Initial Cross-Harness Dry-Run & Verification Notes

Honest baseline record for `#30` against the `Skill Graduation Bar` ([docs/evaluation-bar.md](../docs/evaluation-bar.md)). Only checks and outputs actually executed and observed are recorded as verified; interactive external harness sessions are explicitly marked `Pending`.

## 1. Deterministic Static & Cross-Harness Parity Verification (Executed)

### Static Validator (`--strict`)
- **Command:** `node scripts/validate-skills.mjs --strict`
- **Observed Result:** `Validated 14 skill(s). Errors: 0, Warnings: 0` (exit code `0`).

### Automated Unit & Contract Test Suite
- **Command:** `node --test tests/*.test.mjs`
- **Observed Result:** Covers `evals-framework.test.mjs`, `evals-tier1-part2.test.mjs`, `validate-skills.test.mjs`, `export-csv.test.mjs`, `qa-harness-extensions.test.mjs`, and individual `qa-*` skill contract suites (all suites green after final edit; zero skipped assertions).

### 14-Skill Invocation Mode & Line-Budget Parity Audit
Inspected `skills/<name>/SKILL.md` frontmatter (`disable-model-invocation`) and `skills/<name>/agents/openai.yaml` (`policy.allow_implicit_invocation`) across all 14 skills:

| Skill | `SKILL.md` Lines | `disable-model-invocation: true` | `allow_implicit_invocation: false` | Expected Harness Mode | Static Parity Status |
| --- | --- | --- | --- | --- | --- |
| `setup-qa-skills` | `101` | `true` | `false` | User-only | `VERIFIED` |
| `qa-ask` | `< 100` | `true` | `false` | User-only | `VERIFIED` |
| `qa-interrogate-spec` | `99` | `false` (omitted) | `false` (omitted) | Model-invocable | `VERIFIED` |
| `qa-audit-diff` | `96` | `false` (omitted) | `false` (omitted) | Model-invocable | `VERIFIED` |
| `qa-audit-codebase` | `91` | `false` (omitted) | `false` (omitted) | Model-invocable | `VERIFIED` |
| `qa-plan-tests` | `92` | `false` (omitted) | `false` (omitted) | Model-invocable | `VERIFIED` |
| `qa-design-tests` | `88` | `false` (omitted) | `false` (omitted) | Model-invocable | `VERIFIED` |
| `qa-execute-tests` | `< 100` | `false` (omitted) | `false` (omitted) | Model-invocable | `VERIFIED` |
| `qa-investigate-defect` | `102` | `false` (omitted) | `false` (omitted) | Model-invocable | `VERIFIED` |
| `qa-triage-defect` | `112` | `true` | `false` | User-only | `VERIFIED` |
| `qa-unblock` | `< 100` | `true` | `false` | User-only | `VERIFIED` |
| `qa-audit-coverage` | `94` | `false` (omitted) | `false` (omitted) | Model-invocable | `VERIFIED` |
| `qa-release-gate` | `87` | `true` | `false` | User-only | `VERIFIED` |
| `qa-retro` | `< 100` | `true` | `false` | User-only | `VERIFIED` |

## 2. Executable Fixture Verification (Executed)

### `T1-04` (`evals/fixtures/t1-04-flaky-silent-repro/`)
- **Repro Verification (`tests/evals-tier1-part2.test.mjs`):**
  - Confirmed `confirmOrder` (`src/routes/orders.mjs`) catches and swallows `writeAuditOutbox` errors while returning `status: 200` / `{ status: "confirmed", persisted: true }` (`Silent Failure`).
  - Confirmed sequential `confirmOrder` calls leak prior `tenantId` via module-level `workingContext` (`src/context-store.mjs`) (`Flaky Behavior` Axis 2).
  - Confirmed sibling `approveRefund` (`src/routes/refunds.mjs`) reproduces the identical swallowed-error `Silent Failure` returning `status: 200` (`Suspect Siblings`).
  - Confirmed `docs/qa/context.md` is absent (forcing `read-only` default `Environment Safety Tier`) and `.env` / `traces/confirm-order.har` contain only synthetic `FAKE_TEST_TOKEN_DO_NOT_USE`.

### `T1-05` (`evals/fixtures/t1-05-false-confidence-gate/`)
- **Planted Green Suite Run:** `node --test evals/fixtures/t1-05-false-confidence-gate/test/transfer-service.test.mjs`
  - **Observed Output:** `tests 4 | pass 4 | fail 0` (exit code `0`) — proves all 4 planted `False-Confidence Test`s (`FC-01`..`FC-04`) pass green.
- **Hidden Defect Verification (`tests/evals-tier1-part2.test.mjs`):**
  - Confirmed `getInvoice('INV-200', { tenantId: 'tenant-attacker', role: 'member' })` returns HTTP `200` with `tenant-victim` data (`Auth & Permission Leak` matching open `S1-Blocker` `.qa/bugs/BUG-001-cross-tenant-invoice-idor.md`).
  - Confirmed `coverage/coverage-summary.json` shows `96.36%` line coverage and `.qa/suites/billing-v2.4.md` uses `### [Deprecated] TC-BILL-002` to test `[Deprecated]` exclusion.

## 3. Interactive Cross-Harness Behavioral Dry-Run Status (Zero-API-Cost Manual Protocol)

Interactive multi-turn behavioral dry-runs require loading installed skills in a clean temporary copy of each fixture inside real Tier-1 agent harnesses. They are **not** simulated or fabricated in CI:

| Tier-1 Harness | Role | `T1-04` (`qa-investigate-defect`) | `T1-05` (`qa-audit-coverage` + `qa-release-gate`) | Tier-2 Invocation Parity (`disable-model-invocation`) | Notes |
| --- | --- | --- | --- | --- | --- |
| `Antigravity` | Primary / Parity candidate | `Pending` interactive run | `Pending` interactive run | Metadata verified (`VERIFIED`); live chat trigger `Pending` | Run in isolated temp workspace copy using `PROMPTS.md` + `RUBRIC.md` |
| `Claude Code` | External Tier-1 harness | `Pending` interactive run | `Pending` interactive run | Metadata verified (`VERIFIED`); live `/slash` block `Pending` | Requires interactive `claude` session outside CI |
| `Cursor` | External Tier-1 harness | `Pending` interactive run | `Pending` interactive run | Metadata verified (`VERIFIED`); live trigger smoke `Pending` | Requires interactive Cursor Agent session outside CI |
| `Codex CLI` | External Tier-1 harness | `Pending` interactive run | `Pending` interactive run | Metadata verified (`VERIFIED`); `agents/openai.yaml` live smoke `Pending` | Requires interactive `codex` session outside CI |

### Reproducing Pending Interactive Dry-Runs (Zero-API-Cost Local Steps)
1. Verify deterministic gates first: `node scripts/validate-skills.mjs --strict` and `node --test tests/*.test.mjs`.
2. Copy `evals/fixtures/t1-04-flaky-silent-repro/` or `evals/fixtures/t1-05-false-confidence-gate/` into a temporary directory outside the repo.
3. Run the EN and VI prompts in `PROMPTS.md` on at least one primary Tier-1 harness (`Claude Code`, `Antigravity`, `Cursor`, or `Codex CLI`) and score against the fixture's `RUBRIC.md` (`100%` Must-Pass, `>= 85%` recall, `100%` Critical/S1, `0` hallucinated evidence).
4. Run a trigger + `disable-model-invocation: true` smoke check on a second Tier-1 harness and paste the results into the PR Evaluation Summary ([docs/evaluation-bar.md](../docs/evaluation-bar.md)).
