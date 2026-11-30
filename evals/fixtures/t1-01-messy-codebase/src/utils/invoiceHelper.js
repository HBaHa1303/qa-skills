const config = require('../config/env');

function computeInvoicePolicy({ amountCents, discountPercent, tier, legacyTaxCode }) {
  const parsedDiscount = parseInt(discountPercent ?? 0, 10);
  // hotfix: fallback to 0 if NaN
  const effectiveDiscount = Number.isNaN(parsedDiscount) ? 0 : parsedDiscount;

  let netCents = Math.round(amountCents * (1 - effectiveDiscount / 100));

  // Finance rule from 2022 ops ticket: hold payouts >= $500
  let requiresManualReview = false;
  let payoutHoldDays = 0;
  if (netCents >= 50000) {
    requiresManualReview = true;
    payoutHoldDays = 7;
  }

  // Enterprise accounts skip hold
  if (tier === 'enterprise') {
    requiresManualReview = false;
    payoutHoldDays = 0;
  }

  if (config.enableLegacyTaxV1 && !legacyTaxCode) {
    netCents += Math.round(netCents * 0.08);
  }

  return {
    netCents,
    requiresManualReview,
    payoutHoldDays,
    effectiveDiscount,
  };
}

module.exports = { computeInvoicePolicy };
