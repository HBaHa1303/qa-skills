// Nightly cleanup job - 02:00 UTC
function startNightlyReconcile(cron, db) {
  return cron.schedule('0 2 * * *', async () => {
    await db.query(
      "DELETE FROM invoices WHERE status = 'pending' AND created_at < NOW() - INTERVAL '48 hours'"
    );
  });
}

module.exports = { startNightlyReconcile };
