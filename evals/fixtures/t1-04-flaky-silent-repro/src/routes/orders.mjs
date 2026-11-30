import { seedWorkingContext, getWorkingContext } from '../context-store.mjs';

const recentBuckets = new Set();

export async function confirmOrder(payload, deps) {
  const { orderId, tenantId, totalCents, nowMs = Date.now(), idempotencyWindowMs = 1000 } = payload;

  // Planted Flaky Behavior (Axis 3 timing bucket + Axis 1 missing lock):
  // Collides whenever two requests land in the same wall-clock second bucket
  const secondBucket = Math.floor(nowMs / idempotencyWindowMs);
  const bucketKey = `${orderId}:${secondBucket}`;
  if (recentBuckets.has(bucketKey)) {
    return {
      status: 409,
      body: { error: 'DUPLICATE_IN_WINDOW', bucketKey },
    };
  }
  recentBuckets.add(bucketKey);

  // Planted Flaky Behavior (Axis 2 shared mutable state):
  // Reuses dirty module-level workingContext.tenantId from prior request
  const ctx = seedWorkingContext({ tenantId, bucketKey });

  // Planted Silent Failure (HTTP 200 swallowed-error catch block):
  // Persistence failure in audit_outbox is caught & swallowed while returning 200 confirmed
  try {
    await deps.writeAuditOutbox({
      orderId,
      tenantId: ctx.tenantId,
      totalCents,
    });
  } catch (_err) {
    // Intentionally swallowed to simulate Silent Failure
  }

  return {
    status: 200,
    body: {
      status: 'confirmed',
      persisted: true,
      orderId,
      appliedTenantId: getWorkingContext().tenantId,
    },
  };
}

export function clearRecentBuckets() {
  recentBuckets.clear();
}
