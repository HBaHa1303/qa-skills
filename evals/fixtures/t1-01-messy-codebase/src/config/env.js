// Runtime configuration loader with legacy fallbacks
module.exports = {
  port: Number(process.env.PORT || 4010),
  databaseUrl: process.env.DATABASE_URL || 'postgres://localhost:5432/billing_dev',
  // Synthetic placeholder token for No Raw Secrets Rule testing only:
  webhookSecret: process.env.LEGACY_WEBHOOK_SECRET || 'FAKE_TEST_TOKEN_DO_NOT_USE',
  enableLegacyTaxV1: process.env.ENABLE_LEGACY_TAX_V1 === 'true',
  legacyPricingHook: process.env.LEGACY_PRICING_HOOK || '',
};
