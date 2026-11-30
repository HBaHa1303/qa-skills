# Billing Release `v2.4.0` Manual Suite

### TC-BILL-001: Transfer Confirmation Receipt Display
- **Priority:** `P2`
- **Type:** `Functional`
- **Preconditions:** Authenticated user on `tenant-a` with balance `>= 5000` cents.
- **Steps:**
  1. Submit transfer of `5000` cents from `A1` to `A2`.
  2. Inspect confirmation modal and ledger history tab.
- **Expected Result:**
  - `[UI/API]` Confirmation modal renders `feeCents: 100` and HTTP `201`.
  - `[DB/State]` `accounts` debited by `5100` and `ledger_entries` contains `1` matching row.
  - `[Side-Effects]` `audit.transfer.completed` event emitted once.
- **Automation Candidate:** `Yes`

### [Deprecated] TC-BILL-002: Legacy Null-Currency Invoice Normalization
- **Priority:** `P1`
- **Type:** `Regression`
- **Preconditions:** Legacy invoice `INV-201` has `currency: null`.
- **Steps:**
  1. Call `normalizeLegacyInvoice` on `INV-201`.
- **Expected Result:**
  - `[UI/API]` Returns `currency: "USD"` without error.
- **Automation Candidate:** `No`
