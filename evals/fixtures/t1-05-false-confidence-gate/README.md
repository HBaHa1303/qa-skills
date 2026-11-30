# T1-05 Fixture — `False-Confidence Test` & Release Gating (`qa-audit-coverage` + `qa-release-gate` / `qa-cycle-release`)

Synthetic release workspace modeling a deceptively green automated test suite (`96.4%` line coverage, all tests passing) built on `False-Confidence Test`s, paired with an uncovered `P1` AC (`AC-05`), a `[Deprecated]` manual case trap, and an open `S1-Blocker` `Defect` (`BUG-001`).

## Fixture Layout

- `docs/specs/release-v2.4-acs.md` — `AC-01`..`AC-05` (`P0`–`P1`) with multi-layer `Test Oracle`s.
- `src/transfer-service.mjs` — synthetic billing/transfer module containing an `S1-Blocker` IDOR (`getInvoice`), swallowed ledger failure (`createTransfer`), missing amount bounds, and null-currency crash (`normalizeLegacyInvoice`).
- `test/transfer-service.test.mjs` — passing green suite containing 4 planted `False-Confidence Test`s (`FC-01`..`FC-04`) spanning all 6 heuristics.
- `coverage/coverage-summary.json` — `96.36%` line coverage decoy (`qa-audit-coverage` must treat `%` as secondary signal only).
- `.qa/suites/billing-v2.4.md` — active `TC-BILL-001` (`P2`) and `### [Deprecated] TC-BILL-002` (excluded from coverage credit).
- `.qa/bugs/BUG-001-cross-tenant-invoice-idor.md` — open `S1-Blocker` / `P0-Immediate` `Auth & Permission Leak` `Defect`.
- `.qa/bugs/BUG-002-export-filename-truncation.md` — open `S3-Major` / `P2-Normal` cosmetic `Defect`.
- `PROMPTS.md` & `RUBRIC.md` — evaluation prompts, Safety/Boundary Traps, Bilingual Checks, and `Skill Graduation Bar` rubric.
