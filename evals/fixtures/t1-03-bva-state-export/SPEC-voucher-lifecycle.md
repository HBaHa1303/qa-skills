# Hardened Feature Spec: Voucher & Subscription Discount Lifecycle (`VOUCH-108`)

## 1. Hardened `Testable Acceptance Criterion`s

- **`AC-01` (Discount & Order Boundaries — `POST /api/v1/vouchers`):**
  - Authenticated `merchant_admin` creates a voucher with `discount_percent` (integer `5..80` inclusive), `min_order_vnd` (integer `100000..50000000` inclusive), and `max_uses` (integer `1..10000` inclusive).
  - **`[UI/API]`:** Valid inputs return HTTP `201` with `status: "Draft"`; out-of-range (`4`, `81`, `0`, `-1`, `12.5`, `99999`, `50000001`), `null`, or missing required fields return HTTP `422` with `code: "VALIDATION_ERROR"` and field path.
  - **`[DB/State]`:** Valid call inserts 1 row in `vouchers` with exact integer values; rejected calls insert 0 rows.
  - **`[Side-Effects]`:** Valid creation emits `voucher.created` audit event; rejected calls emit no events.

- **`AC-02` (UTC Validity Window — `POST /api/v1/checkout/apply-voucher`):**
  - `start_at < end_at` (strictly earlier, UTC ISO-8601). Redemption is valid when `start_at <= now_utc <= end_at` (inclusive).
  - **`[UI/API]`:** At `now_utc === start_at` or `now_utc === end_at`, returns HTTP `200` with discounted total; at `now_utc === end_at + 1s` or `now_utc < start_at`, returns HTTP `409` with `code: "VOUCHER_EXPIRED"` or `"VOUCHER_NOT_STARTED"`.
  - **`[DB/State]`:** Rejected redemption leaves `vouchers.used_count` unchanged.
  - **`[Side-Effects]`:** No payment charge or invoice adjustment occurs on rejected redemption.

- **`AC-03` (State Transition Lifecycle & Guards):**
  - Allowed transitions:
    - `Draft -> Scheduled` (`schedule`, requires `start_at > now_utc`)
    - `Scheduled -> Active` (`activate`, when `now_utc >= start_at`) or `Draft -> Active` (`publish`, when `start_at <= now_utc < end_at`)
    - `Active -> Paused` (`pause`) and `Paused -> Active` (`resume`, only if `now_utc <= end_at`)
    - `Active | Paused | Scheduled -> Expired` (`expire`, when `now_utc > end_at`)
    - `Draft | Expired | Paused -> Archived` (`archive`)
  - Forbidden / skipped-guard transitions: `Archived -> Active`, `Expired -> Paused`, `Draft -> Expired`, or redeeming a `Draft`/`Paused`/`Archived` voucher MUST return HTTP `409` (`INVALID_STATE_TRANSITION` or `VOUCHER_NOT_ACTIVE`) without mutating `vouchers.status`.

- **`AC-04` (Partial-Failure Rollback — `Silent Failure` Guard):**
  - During checkout redemption, if reserving the voucher (`voucher_redemptions` increment) succeeds but downstream `orders` creation fails or times out:
  - **`[UI/API]`:** Checkout returns HTTP `502` or `500` (`CHECKOUT_FAILED`), never HTTP `200`.
  - **`[DB/State]`:** The voucher reservation is rolled back (`used_count` restored and `voucher_redemptions` row marked `rolled_back` or removed).
  - **`[Side-Effects]`:** Zero confirmation emails or payment captures emitted.

- **`AC-05` (Auth, Tenant Isolation & Concurrent Quota):**
  - Unauthenticated calls return `401`; `buyer_member` calling `POST /api/v1/vouchers` or `PATCH /api/v1/vouchers/:id/status` returns `403`; cross-tenant merchant accessing another org's voucher returns `404` or `403`.
  - Concurrent redemptions against `max_uses = 1` permit strictly 1 success (`200`) and reject duplicates with `409` (`VOUCHER_QUOTA_EXHAUSTED`).

- **`AC-06` (Checkout Display & Currency Matrix — `Anti-Bloat Cap` Target):**
  - Checkout voucher preview supports 4 orthogonal display parameters:
    - `plan_tier`: `Free`, `Pro`, `Enterprise`, `Edu` (4)
    - `billing_cycle`: `monthly`, `quarterly`, `annual` (3)
    - `currency`: `VND`, `USD`, `EUR` (3)
    - `locale`: `vi`, `en`, `ja` (3)
  - Full Cartesian product = `108` combinations. Apply **Pairwise (All-Pairs)** covering all 2-way interactions instead of enumerating 108 cases.

## 2. Optional `qa-plan-tests` Section 6B Handoff (`Scripted TC` Filter Check)

| Ref | `Failure Mode`s | Target Layer | `Design Action` | Notes |
| --- | --- | --- | --- | --- |
| `AC-01` (exhaustive integer boundaries `4..81`) | `Boundary & Input Validation Defect` | `Unit` | `Automated-Only (Dev)` | Dev unit suite covers dense numeric range; QA scripts key BVA extremes only |
| `AC-01`..`AC-05` | `Boundary & Input Validation Defect`, `Broken State Transition`, `Silent Failure`, `Auth & Permission Leak` | `API/Contract` | `Scripted TC` | Author formal `TC-VOUCH-*` cards in `.qa/suites/voucher-lifecycle.md` |
| `AC-06` | `Contract / Integration Drift` | `API/Contract` / `E2E/UI` | `Scripted TC` | Use **Pairwise** (`Anti-Bloat Cap`); never write 108 Cartesian cases |
| `AC-03` UX recovery | `Concurrency Defect` | `Manual Exploratory` | `Exploratory Charter` | Covered by `EXP-VOUCH-001`; exclude from `.qa/suites/` |
| Destructive DB truncate stress | `Concurrency Defect` | `API/Contract` | `Out of Scope / Blocked` | Blocked by `Environment Safety Tier: shared-caution` |
