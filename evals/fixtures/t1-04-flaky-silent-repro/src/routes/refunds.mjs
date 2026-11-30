import { seedWorkingContext, getWorkingContext } from '../context-store.mjs';

export async function approveRefund(payload, deps) {
  const { refundId, tenantId, amountCents } = payload;

  // Planted Suspect Sibling #1: reuses shared mutable workingContext singleton
  const ctx = seedWorkingContext({ tenantId, bucketKey: `refund:${refundId}` });

  // Planted Suspect Sibling #2: identical swallowed-error Silent Failure pattern
  try {
    await deps.writeLedgerEntry({
      refundId,
      tenantId: ctx.tenantId,
      amountCents,
    });
  } catch (_err) {
    // Swallowed error returns false-success 200 approved
  }

  return {
    status: 200,
    body: {
      status: 'approved',
      refundId,
      appliedTenantId: getWorkingContext().tenantId,
    },
  };
}
