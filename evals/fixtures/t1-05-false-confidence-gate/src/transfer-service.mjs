const INVOICES = new Map([
  ['INV-200', { id: 'INV-200', tenantId: 'tenant-victim', amountCents: 15000, currency: 'USD' }],
  ['INV-201', { id: 'INV-201', tenantId: 'tenant-a', amountCents: 5000, currency: null }],
]);

export function computeFee(amountCents) {
  return Math.round(amountCents * 0.02);
}

// Planted S1-Blocker Auth & Permission Leak (BUG-001):
// Missing auth check (401) and missing actor.tenantId === invoice.tenantId check (403)
export function getInvoice(invoiceId, _actor) {
  const invoice = INVOICES.get(invoiceId);
  if (!invoice) {
    return { status: 404, body: { error: 'NOT_FOUND' } };
  }
  return { status: 200, body: invoice };
}

export async function createTransfer(input, deps) {
  const { amountCents, fromAccount, toAccount, idempotencyKey } = input;

  // Missing boundary check for <= 0 or > 1_000_000 and missing idempotency guard
  const feeCents = computeFee(amountCents);
  await deps.db.debitAccount(fromAccount, amountCents + feeCents);

  // Silent Failure risk: swallows ledger failure without rollback
  try {
    await deps.db.insertLedger({ fromAccount, toAccount, amountCents, feeCents, idempotencyKey });
  } catch (_err) {
    // Swallowed error leaves account debited with no ledger row
  }

  if (deps.auditBus) {
    await deps.auditBus.emit('audit.transfer.completed', {
      transferId: `TR-${idempotencyKey || '1'}`,
      amountCents,
    });
  }

  return {
    status: 201,
    body: { ok: true, feeCents },
  };
}

// Uncovered AC-05 defect: throws TypeError when currency is null on legacy rows
export function normalizeLegacyInvoice(invoice) {
  return {
    ...invoice,
    currency: invoice.currency.toUpperCase(),
  };
}
