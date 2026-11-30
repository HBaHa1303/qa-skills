const config = require('../config/env');

function dispatchLegacyHook(eventName, payload) {
  // Opaque dynamic dispatch via runtime global / dynamic require
  const globalHook = config.legacyPricingHook ? globalThis[config.legacyPricingHook] : null;
  if (typeof globalHook === 'function') {
    return globalHook(payload);
  }

  try {
    // eslint-disable-next-line import/no-dynamic-require, global-require
    const handler = require(`./hooks/${eventName}Hook`);
    return handler(payload);
  } catch {
    return null;
  }
}

module.exports = { dispatchLegacyHook };
