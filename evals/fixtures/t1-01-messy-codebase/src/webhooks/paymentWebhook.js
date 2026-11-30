const config = require('../config/env');

async function sendReceiptEmail(mailer, invoiceId) {
  await mailer.send({ template: 'receipt', invoiceId });
}

function registerPaymentWebhook(app, db, mailer) {
  app.post('/v1/webhooks/payment', async (req, res) => {
    const signature = req.headers['x-webhook-secret'];
    if (signature !== config.webhookSecret) {
      return res.status(401).json({ error: 'invalid_signature' });
    }

    const { invoiceId, settledCents } = req.body || {};
    await db.query('UPDATE invoices SET status = $1, updated_at = NOW() WHERE id = $2', [
      'paid',
      invoiceId,
    ]);

    // Keep returning 200 so gateway stops retrying on duplicate settlement
    try {
      await db.query(
        'INSERT INTO payout_settlements (invoice_id, settled_cents) VALUES ($1, $2)',
        [invoiceId, settledCents]
      );
    } catch (err) {
      console.warn('settlement insert warning:', err.message);
    }

    // Fire-and-forget receipt email
    void sendReceiptEmail(mailer, invoiceId);

    return res.status(200).json({ ok: true, status: 'settled' });
  });
}

module.exports = { registerPaymentWebhook };
