// Stale unit test (False-Confidence Test clue: mocks db.query completely)
const assert = require('node:assert');
const { computeInvoicePolicy } = require('../src/utils/invoiceHelper');

function runStaleSmoke() {
  const out = computeInvoicePolicy({ amountCents: 10000, discountPercent: 10, tier: 'standard' });
  assert.strictEqual(out.netCents, 9000);
}

module.exports = { runStaleSmoke };
