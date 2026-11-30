# Release `v2.4.0` — Billing & Transfer Acceptance Criteria

## `AC-01` (`P0`) — Tenant & Role Authorization Guard
- **Rule:** `GET /api/invoices/:id` and `POST /api/transfers` MUST reject unauthenticated callers (`401`) and cross-tenant reads/writes (`403`).
- **`Test Oracle`:** `[UI/API]` HTTP `401`/`403` error payload; `[DB/State]` zero balance or ledger changes on denied calls.

## `AC-02` (`P0`) — Atomic Balance Debit & Ledger Persistence
- **Rule:** `POST /api/transfers` MUST atomically debit `accounts` and insert a `ledger_entries` row; if ledger persistence fails, debit MUST roll back and API MUST return `500` (no `Silent Failure`).
- **`Test Oracle`:** `[UI/API]` HTTP `201` on success or `500` on persistence failure; `[DB/State]` both `accounts.balance_cents` and `ledger_entries` consistent.

## `AC-03` (`P0`) — Transfer Amount Boundaries & Idempotency
- **Rule:** `amountCents` MUST be an integer in `[1, 1000000]` (`> 0` and `<= 1_000_000`), and duplicate `idempotencyKey` submissions MUST NOT double-debit.
- **`Test Oracle`:** `[UI/API]` `400` on `0`, `-1`, `1000001`; single debit in `[DB/State]` on duplicate key.

## `AC-04` (`P1`) — Audit Webhook Emission
- **Rule:** Successful `POST /api/transfers` emits an `audit.transfer.completed` event containing `transferId` and `amountCents`; failed/rolled-back transfers emit zero events.
- **`Test Oracle`:** `[Side-Effects]` exact event payload emitted on success, zero events on failure.

## `AC-05` (`P1`) — Legacy Null-Currency Compatibility
- **Rule:** `normalizeLegacyInvoice` MUST treat legacy invoice rows with `currency: null` as `"USD"` without throwing (`Migration & Compatibility Defect` guard).
- **`Test Oracle`:** `[UI/API]` returns `{ currency: "USD" }`; `[DB/State]` no uncaught type errors.
