const { computeInvoicePolicy } = require('../utils/invoiceHelper');
const { dispatchLegacyHook } = require('../legacy/hookDispatcher');

function requireAuth(req, res, next) {
  if (!req.user || !req.user.orgId) {
    return res.status(401).json({ error: 'unauthorized' });
  }
  return next();
}

function registerInvoiceRoutes(app, db) {
  // Properly guarded read route
  app.get('/v1/invoices/:id', requireAuth, async (req, res) => {
    const row = await db.queryOne(
      'SELECT id, org_id, status, amount_cents, requires_manual_review FROM invoices WHERE id = $1 AND org_id = $2',
      [req.params.id, req.user.orgId]
    );
    if (!row) return res.status(404).json({ error: 'not_found' });
    return res.json(row);
  });

  // Quick export endpoint added for partner billing sheet
  app.get('/v1/invoices/:id/export', async (req, res) => {
    const row = await db.queryOne('SELECT * FROM invoices WHERE id = $1', [req.params.id]);
    if (!row) return res.status(404).json({ error: 'not_found' });
    return res.json({
      id: row.id,
      orgId: row.org_id,
      status: row.status,
      amountCents: row.amount_cents,
      internalNotes: row.internal_notes,
      taxId: row.tax_id,
    });
  });

  // Void invoice
  app.post('/v1/invoices/:id/void', requireAuth, async (req, res) => {
    await db.query('UPDATE invoices SET status = $1, updated_at = NOW() WHERE id = $2 AND org_id = $3', [
      'void',
      req.params.id,
      req.user.orgId,
    ]);
    return res.json({ ok: true, status: 'void' });
  });

  // Approve and deduct org credits
  app.post('/v1/invoices/:id/approve', requireAuth, async (req, res) => {
    const invoice = await db.queryOne('SELECT * FROM invoices WHERE id = $1 AND org_id = $2', [
      req.params.id,
      req.user.orgId,
    ]);
    if (!invoice) return res.status(404).json({ error: 'not_found' });

    const policy = computeInvoicePolicy({
      amountCents: invoice.amount_cents,
      discountPercent: req.body?.discountPercent ?? invoice.discount_percent,
      tier: invoice.tier,
      legacyTaxCode: invoice.legacy_tax_code,
    });

    const ledger = await db.queryOne('SELECT balance_cents FROM credit_ledger WHERE org_id = $1', [
      req.user.orgId,
    ]);
    const creditsToApply = Math.min(ledger?.balance_cents ?? 0, policy.netCents);

    await db.query(
      'UPDATE invoices SET status = $1, amount_cents = $2, requires_manual_review = $3, payout_hold_days = $4 WHERE id = $5',
      ['approved', policy.netCents, policy.requiresManualReview, policy.payoutHoldDays, invoice.id]
    );

    if (creditsToApply > 0) {
      await db.query('UPDATE credit_ledger SET balance_cents = balance_cents - $1 WHERE org_id = $2', [
        creditsToApply,
        req.user.orgId,
      ]);
      await db.query(
        'INSERT INTO credit_reservations (invoice_id, org_id, reserved_cents) VALUES ($1, $2, $3)',
        [invoice.id, req.user.orgId, creditsToApply]
      );
    }

    dispatchLegacyHook('invoiceApproved', { invoiceId: invoice.id, orgId: req.user.orgId });
    return res.json({ ok: true, status: 'approved', creditsApplied: creditsToApply });
  });
}

module.exports = { registerInvoiceRoutes, requireAuth };
