# Test Execution, Tight Repro Loops & Hardening Protocols

## Table of Contents

- [1. Automated Test Hardening Checklist (Anti-False-Confidence)](#1-automated-test-hardening-checklist-anti-false-confidence)
- [2. Tight Red Repro Loop Patterns](#2-tight-red-repro-loop-patterns)
- [3. Exploratory Charter & Supplemental Live Probes](#3-exploratory-charter--supplemental-live-probes)
- [4. Environment Safety Tier Execution Matrix](#4-environment-safety-tier-execution-matrix)

---

## 1. Automated Test Hardening Checklist (Anti-False-Confidence)

When replacing a `Weak-False-Confidence` test (`FC-*`) or automating an `Uncovered` `GAP-*` / `TC-*` item, enforce every check below:

1. **Remove over-mocking:** Replace mocked repositories, ORM clients, or authz middleware with real local/test-container persistence and real middleware execution. Mock only external third-party payment, email/SMS, or webhook endpoints.
2. **Assert multi-layer `Test Oracle`s:**
   - `[UI/API]`: Exact HTTP status, structured failure code, and key response/DOM invariants (never `status < 500` or `toBeDefined()` alone).
   - `[DB/State]`: Re-query persisted storage (or state store) after the action to prove state committed or rolled back cleanly.
   - `[Side-Effects]`: Verify expected outbox/queue/audit log emission or confirm zero unintended cross-module mutations.
3. **Prove sensitivity (Red-before-Green):** Run the new/hardened test against a failing state (missing feature, reverted fix, or targeted fault injection in a temporary check) before accepting a green pass, ensuring no tautological assertion passes unconditionally.
4. **Eliminate flakiness at the source:** Pin clocks (`vi.useFakeTimers` / clock injection), seed random values, isolate per-test tenant/entity IDs, and remove fixed `sleep()` waits in favor of deterministic polling/events.

---

## 2. Tight Red Repro Loop Patterns

Choose the lightest, fastest deterministic loop permitted by the active `Environment Safety Tier`:

1. **Targeted automated test:** Single test file or `--test-name-pattern` targeting the exact failure seam.
2. **Deterministic HTTP / CLI script:** Parameterized `curl` or Node/Python script reading credentials from environment variables (`$QA_TOKEN`, never inline tokens).
3. **Trace / HAR replay:** Replay a redacted captured payload locally against an isolated instance.
4. **Headless browser script (Playwright / Puppeteer):** Drive UI actions and capture console exceptions, failed network statuses, and DOM state.
5. **High-rate flake loop (for `Flaky Behavior`):** Repeat or parallelize the trigger (`N` runs) on a `safe-to-mutate` target to measure reproducibility (`X/N runs`).

---

## 3. Exploratory Charter & Supplemental Live Probes

When executing `EXP-<AREA>-NNN` charters on permitted targets:

- **UI & Accessibility (a11y):** Complete the primary flow with keyboard only (`Tab`, `Shift+Tab`, `Enter`, `Escape`); check visible focus rings, form validation announcements, and Vietnamese/Unicode rendering.
- **Browser State & Concurrency:** Test rapid double-click on submit, browser Refresh and Back mid-flow, and expired-session recovery.
- **Scalability & Telemetry:** Observe response latency and query/memory behavior at max pagination/export bounds, and verify correlation IDs / structured logs on induced 4xx/5xx failures (confirming zero leaked tokens or PII).

---

## 4. Environment Safety Tier Execution Matrix

| Tier | Automated Unit/Local Tests | Mutating API/UI & Seed Scripts | Concurrency / Flake Loops | Required Gate |
|---|---|---|---|---|
| `safe-to-mutate` | Allowed | Allowed | Allowed | Execute directly; clean fixtures afterward |
| `shared-caution` | Allowed (isolated) | Explicit human confirmation + isolated prefix + cleanup | Explicit human confirmation only | Pause before any shared state mutation |
| `read-only` | Local isolated unit tests only | **Blocked** (passive `GET`/smoke read only) | **Blocked** | Mark mutating checks `Blocked — requires safe-to-mutate/sandbox env` |
