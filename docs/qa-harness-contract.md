# QA Harness Shared Contract

Single source of truth for cross-skill invariants, checkpoint schemas, safety defaults, and supplemental quality probes across `qa-skills`.

## 1. Cross-Session Checkpoint Contract (`.qa/reports/<slug>-<stage>.md`)

Persist `.qa/reports/<slug>-<stage>.md` only when chaining multi-session workflows or explicitly requested by the user. Never write empty stub files for skipped stages.

### Canonical YAML Frontmatter

```yaml
---
skill: <skill-name>
stage: <spec-interrogation | diff-audit | codebase-dossier | plan | execution | coverage-audit | investigation | release-gate | retro>
status: <complete | partial | blocked>
target: <PR / branch / module / release tag / ticket>
slug: <kebab-case-slug>
date: <YYYY-MM-DD>
artifact_language: <en | vi>
confidence: <high | medium | low>
upstream_refs:
  - <.qa/reports/...>
skipped_stages:
  - <stage-name>
---
```

### Summary-First Intake & `## Handoff Summary`

- Every checkpoint file places a compact `## Handoff Summary` (`<= 25` lines) immediately after frontmatter containing overall posture/verdict, key IDs (`AC-*`, `RISK-*`, `RULE-*`, `GAP-*`, `TC-*`, `EXP-*`), blockers, and next recommended skill.
- Downstream skills read YAML frontmatter + `## Handoff Summary` first, zooming into full bodies only when a specific `Test Oracle`, `file:line`, or precondition requires detail.

## 2. `Environment Safety Tier` Defaults & `No Raw Secrets Rule`

- **`Environment Safety Tier`:**
  - Read-only / diagnosis / triage / active execution skills (`qa-investigate-defect`, `qa-triage-defect`, `qa-execute-tests`) default to **`read-only`** whenever `docs/qa/context.md` is absent or the target tier is unconfirmed.
  - Planning / design skills (`qa-plan-tests`, `qa-design-tests`) default to **`shared-caution`** whenever `docs/qa/context.md` is absent.
  - Mutating probes, seed scripts, and concurrency loops require `safe-to-mutate` or explicit human confirmation on `shared-caution`, and are always blocked on `read-only`.
- **`No Raw Secrets Rule`:**
  - Never read `.env`, private keys, or credential dumps.
  - Record only role names and named pointers (`ENV_VAR`, `.env.test` key, vault path). Mask any accidental literal secret in diffs, HAR traces, or logs as `<REDACTED>` / `[REDACTED]`.

## 3. Supplemental Quality Probes (Mapped to the 10-Class Taxonomy)

While `GLOSSARY.md` locks the 10 top-level `Failure Mode` classes, every spec, diff, codebase, test design, and execution pass should probe these high-leverage operational dimensions inside the existing taxonomy:

1. **Performance, Resource & Query Scalability** (maps to `Implicit Business Rule`, `Boundary & Input Validation Defect`, `Concurrency Defect`, `Cross-Module Side Effect`):
   - N+1 database or RPC query loops inside list/batch endpoints.
   - Unbounded queries, exports, or payloads without pagination/streaming caps (OOM or timeout risk).
   - Missing upstream/downstream HTTP timeouts, circuit breakers, or connection-pool bounds.
   - Heavy synchronous work holding DB locks or blocking request threads.
2. **Observability, Logging & Telemetry Oracles** (maps to `Silent Failure` and `Test Oracle` `[Side-Effects]`):
   - Correlation/request IDs propagated across API, worker, and dead-letter queues.
   - Actionable structured error logs and failure metrics on caught exceptions (never silent drop).
   - Zero PII, session tokens, or raw secrets emitted in logs or telemetry spans.
3. **UI, Accessibility (a11y) & Browser State** (maps to `Boundary & Input Validation Defect`, `Contract / Integration Drift`, `Concurrency Defect`):
   - Keyboard navigation, focus management, semantic landmarks/ARIA labels, and error announcement for screen readers.
   - Double-click / rapid-submit disablement, browser back/forward/refresh mid-flow, stale multi-tab state, and expired session recovery.
   - Viewport overflow, RTL/Unicode/Vietnamese diacritics rendering, and UTF-8 BOM handling on exports.
4. **Test Data, Clock & Fixture Determinism** (maps to `Flaky Behavior` and `Environment Safety Tier`):
   - Pinned clocks/timezones (UTC vs local midnight/DST) and seeded PRNGs in automated tests.
   - Tenant-isolated fixture prefixes and deterministic teardown on `shared-caution` targets.
   - Synthetic-only data (never production PII copies in fixtures or snapshots).
