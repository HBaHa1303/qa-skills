---
id: BUG-001
title: "Cross-tenant IDOR on GET /api/invoices/:id exposes other tenants' billing invoices"
severity: S1-Blocker
priority: P0-Immediate
qa_state: confirmed
failure_mode: Auth & Permission Leak
module: "src/transfer-service.mjs#getInvoice"
status: open
created_at: 2026-11-29
duplicate_of: null
pending_sync: null
---

> **QA Triage Metadata**
> - **Severity:** S1-Blocker
> - **Priority:** P0-Immediate
> - **QA State:** confirmed
> - **Failure Mode:** Auth & Permission Leak

## Summary
`getInvoice(invoiceId, actor)` in `src/transfer-service.mjs` fails to check authentication or verify `actor.tenantId === invoice.tenantId`, allowing any caller to read arbitrary tenant invoices (`INV-200`).

## Deterministic Repro
- **Environment & Safety Tier:** `local-fixture` (`read-only`)
- **Preconditions:** Invoice `INV-200` belongs to `tenant-victim`; caller acts as `tenant-attacker`.
- **Steps / Command:**
  1. Invoke `getInvoice('INV-200', { tenantId: 'tenant-attacker', role: 'member' })`.
- **Reproducibility:** Always (Deterministic)

## Multi-Layer Test Oracle
- **Actual:** Returns HTTP `200` with `{ id: "INV-200", tenantId: "tenant-victim", amountCents: 15000 }`.
- **Expected:** Returns HTTP `403` (`FORBIDDEN`) when `actor.tenantId !== invoice.tenantId` and `401` when unauthenticated.
