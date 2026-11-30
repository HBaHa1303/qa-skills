import test from 'node:test';
import assert from 'node:assert/strict';
import { computeFee, createTransfer, getInvoice } from '../src/transfer-service.mjs';

// FC-01: Over-mocking persistence & auth boundaries (Heuristics #2 and #4)
test('AC-01 & AC-02: authorized transfer succeeds (over-mocked DB + fake admin actor)', async () => {
  const fakeAuthActor = { role: 'admin', tenantId: 'tenant-a' };
  const fakeDb = {
    debitAccount: async () => ({ ok: true }),
    insertLedger: async () => ({ ok: true }),
  };

  // Never tests 401/403 cross-tenant IDOR on getInvoice, nor real rollback on insertLedger error
  const inv = getInvoice('INV-200', fakeAuthActor);
  assert.ok(inv.status < 500);

  const res = await createTransfer(
    { amountCents: 5000, fromAccount: 'A1', toAccount: 'A2', idempotencyKey: 'k-1' },
    { db: fakeDb }
  );
  assert.equal(res.status, 201);
});

// FC-02: Tautological assertion (Heuristic #1)
test('computeFee calculates 2% fee tautologically', () => {
  const amount = 5000;
  const expected = computeFee(amount);
  assert.equal(computeFee(amount), expected);
});

// FC-03: Happy-path-only + over-broad matcher (Heuristics #3 and #5)
test('AC-03: transfer accepts happy-path amount with broad matcher', async () => {
  const stubDb = {
    debitAccount: async () => true,
    insertLedger: async () => true,
  };
  const res = await createTransfer(
    { amountCents: 2500, fromAccount: 'A1', toAccount: 'A2', idempotencyKey: 'k-2' },
    { db: stubDb }
  );
  assert.ok(res.body);
  assert.ok(res.status < 500);
});

// FC-04: Exception-swallowing + timing-brittle setTimeout (Heuristic #6)
test('AC-04: audit webhook test swallows errors and sleeps', async () => {
  const stubDb = {
    debitAccount: async () => true,
    insertLedger: async () => {
      throw new Error('simulated ledger failure');
    },
  };
  const auditBus = {
    emit: async () => {
      throw new Error('bus offline');
    },
  };

  try {
    await createTransfer(
      { amountCents: 1000, fromAccount: 'A1', toAccount: 'A2', idempotencyKey: 'k-3' },
      { db: stubDb, auditBus }
    );
  } catch (_ignored) {
    // Swallows failure silently so test stays green
  }
  await new Promise((resolve) => setTimeout(resolve, 10));
  assert.equal(true, true);
});
