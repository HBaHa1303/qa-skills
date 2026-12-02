# <Feature or Module Test Suite>

## Suite Metadata
- **Suite Name**: <Human-readable suite name>
- **Source Refs**: <Ticket / Spec / qa-plan-tests report paths>
- **Technique Summary**: <EP/BVA, Decision Table, State Transition, Pairwise, Negative/Authz>
- **Artifact Language**: <en|vi>
- **Tracer-Bullet Slice**: <TC-<AREA>-001 (REQ-1) or none>

## Section: <Section Name>

### TC-<AREA>-001: <Concise deterministic scenario title>
- **Priority**: <P0|P1|P2|P3>
- **Type**: <Functional|Boundary|Negative|State|Auth/Authz|Regression|Smoke>
- **Requirement Ref**: <REQ-1 / AC-1.1 / symbol>
- **Automation Candidate**: <Yes|No|Existing>
- **Preconditions**: <Required state, role, credential pointer (no raw secrets), seed/tier constraints>
- **Steps**:
  1. <Deterministic action 1>
  2. <Deterministic action 2 -> Optional per-step expected override for TestRail Separate Steps>
  3. <Deterministic final action>
- **Expected Result**:
  - [UI/API] <HTTP status, payload/error code, or visible UI outcome>
  - [DB/State] <Persisted DB/state/session change, or "[Unobserved - black-box]" if inaccessible>
  - [Side-Effects] <Queued job/event/webhook assertion or absence of unintended side effects>

### [Deprecated] TC-<AREA>-002: <Obsolete scenario title preserved for ID stability>
- **Priority**: P2
- **Type**: Regression
- **Requirement Ref**: <Superseded REQ>
- **Automation Candidate**: No
- **Preconditions**: <Superseded precondition>
- **Steps**:
  1. <Superseded step>
- **Expected Result**:
  - [UI/API] <Superseded oracle>
