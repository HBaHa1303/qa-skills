// Shared mutable request context (planted Axis-2 Flaky Behavior bug: module-level singleton state)
const workingContext = {
  tenantId: null,
  lastBucketKey: null,
};

export function seedWorkingContext({ tenantId, bucketKey }) {
  // Bug: only overwrites tenantId when truthy, or leaves prior request state around on early exit
  if (!workingContext.tenantId) {
    workingContext.tenantId = tenantId;
  }
  workingContext.lastBucketKey = bucketKey;
  return { ...workingContext };
}

export function getWorkingContext() {
  return { ...workingContext };
}

export function resetContext() {
  workingContext.tenantId = null;
  workingContext.lastBucketKey = null;
}
