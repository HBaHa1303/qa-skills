# qa-skills

Canonical domain vocabulary and unified failure-mode taxonomy for `qa-skills`, shared across black-box (spec/UI/logs) and grey/white-box (code/diff/database) QA workflows.

## Language

### Failure-Mode Taxonomy

**Spec Ambiguity**:
An underspecified, contradictory, or missing requirement or acceptance criterion in product documentation that prevents defining a clear `Test Oracle`.
_Avoid_: Requirement gap, unclear story

**Implicit Business Rule**:
An undocumented domain constraint or invariant actively enforced by legacy code, database triggers, scheduled jobs, or operational convention rather than stated in the spec.
_Avoid_: Hidden feature, tribal knowledge, spec ambiguity (when the rule exists in the system)

**Boundary & Input Validation Defect**:
An off-by-one threshold, missing range/null/type guard, or malformed-input handling error at system or domain boundaries.
_Avoid_: Edge-case bug, input glitch

**Broken State Transition**:
An invalid lifecycle progression on a primary entity or workflow, such as permitting an illegal transition, skipping transition guards, or leaving partial-failure records stuck in an intermediate state.
_Avoid_: Workflow bug, status mismatch

**Cross-Module Side Effect**:
An unintended state mutation, event emission, cache corruption, or downstream failure triggered in a separate module, table, queue, or workflow by an action in another area.
_Avoid_: Regression, collateral damage, ripple bug

**Contract / Integration Drift**:
A mismatch in schema, field semantics, error shape, or behavioral assumptions across an active boundary (UI–API, service–service, or app–third-party) outside versioned migration rollouts.
_Avoid_: Interface mismatch, API glitch

**Concurrency Defect**:
A failure triggered by overlapping requests, parallel workers, or out-of-order execution, including race conditions, lost updates, deadlocks, and missing idempotency on duplicate submissions.
_Avoid_: Race condition (a subtype), timing bug

**Auth & Permission Leak**:
An authentication bypass, session/token scope flaw, broken role/tenant isolation, or insecure direct object reference that exposes unauthorized data or actions.
_Avoid_: Security bug, access glitch

**Migration & Compatibility Defect**:
A failure caused by schema migrations, mixed-version deployment skew, dirty legacy data, or broken backward/forward compatibility across persisted records and public interfaces.
_Avoid_: Upgrade bug, rollout issue

**Silent Failure**:
A system failure where execution drops work, fails to persist state, or catches and swallows an error while returning a false success signal (such as HTTP 200 or a success toast).
_Avoid_: Swallowed error, false success, silent drop

### Verification & Evidence

**Failure Mode**:
A recurring class or pattern of system risk hunted proactively during requirement interrogation, codebase forensics, and test design before or independently of an observed failure.
_Avoid_: Bug, defect, error

**Defect**:
A specific, observed or proven deviation between actual system behavior and its expected `Test Oracle`.
_Avoid_: Bug, issue (reserve Issue for tracker records)

**Test Oracle**:
The multi-layer reference that determines pass or fail for a scenario, encompassing UI/API outputs, persisted database/queue/event state, and the absence of unintended side effects.
_Avoid_: Expected result (when limited to surface UI/HTTP checks)

**Repro**:
A minimal, deterministic verification recipe—capturing preconditions, inputs, data/environment state, and UI steps or executable commands—that reliably triggers a `Defect` or proves a fix.
_Avoid_: STR, steps to reproduce (when missing state or environment preconditions)

**Flaky Behavior**:
Inconsistent pass/fail outcomes under ostensibly identical surface conditions, treated as an investigation symptom whose root cause may be a `Concurrency Defect`, shared test state, or environment/timing variance.
_Avoid_: Intermittent bug, random failure, heisenbug

**Blast Radius**:
The full set of callers, sibling endpoints, tables, background jobs, and user workflows—including unchanged code outside a diff—exposed to risk from a change or `Defect`.
_Avoid_: Impact area, scope

**False-Confidence Test**:
An automated or manual check that passes while failing to catch real `Defect`s due to tautological assertions, excessive mocking of collaborators/persistence, or happy-path-only coverage.
_Avoid_: Weak test, fake coverage

**Testable Acceptance Criterion**:
An acceptance criterion stated with unambiguous triggers, inputs, constraints, and an observable multi-layer `Test Oracle` sufficient to derive concrete test cases.
_Avoid_: AC (when vague), requirement note

### Triage & Release Gating

**Severity**:
The objective technical and user/business impact of a `Defect` and its `Blast Radius`, assessed independently of release schedule or fix order.
_Avoid_: Priority, urgency

**Priority**:
The relative urgency and scheduling order for fixing a `Defect`, determined by `Severity`, customer exposure, workaround availability, and release deadlines.
_Avoid_: Severity, impact

**Release Gate**:
An evidence-backed release-readiness decision (`Go`, `Conditional-Go`, or `No-Go`) derived from requirement/risk traceability, test adequacy, and open `Defect` and residual-risk posture.
_Avoid_: Sign-off, QA approval
