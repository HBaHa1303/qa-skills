-- Legacy Billing & Credit Module Schema (undocumented)
-- Note: External DBA trigger `trg_invoices_ledger_sync` fires AFTER UPDATE on `invoices`
-- in staging/production (DDL managed outside this repository).

CREATE TABLE invoices (
  id SERIAL PRIMARY KEY,
  org_id INTEGER NOT NULL,
  tier VARCHAR(32) NOT NULL DEFAULT 'standard',
  status VARCHAR(32) NOT NULL DEFAULT 'pending',
  amount_cents INTEGER NOT NULL,
  discount_percent INTEGER DEFAULT 0,
  requires_manual_review BOOLEAN NOT NULL DEFAULT FALSE,
  payout_hold_days INTEGER NOT NULL DEFAULT 0,
  legacy_tax_code VARCHAR(16) NULL,
  internal_notes TEXT NULL,
  tax_id VARCHAR(64) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE credit_ledger (
  org_id INTEGER PRIMARY KEY,
  balance_cents INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE credit_reservations (
  id SERIAL PRIMARY KEY,
  invoice_id INTEGER NOT NULL,
  org_id INTEGER NOT NULL,
  reserved_cents INTEGER NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE payout_settlements (
  id SERIAL PRIMARY KEY,
  invoice_id INTEGER NOT NULL UNIQUE,
  settled_cents INTEGER NOT NULL,
  settled_at TIMESTAMP NOT NULL DEFAULT NOW()
);
