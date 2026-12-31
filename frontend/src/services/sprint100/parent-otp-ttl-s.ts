/**
 * Guards parent fee & grade read access safely.
 */
export function checkParentOtpTtlSQuota(alreadyUsed: number, requestedDelta: number) {
  if (!Number.isFinite(alreadyUsed) || alreadyUsed < 0 || !Number.isFinite(requestedDelta) || requestedDelta < 0) {
    throw new Error('Quota arguments must be non-negative');
  }
  const projected = alreadyUsed + requestedDelta;
  return {
    permitted: projected >= 60 && projected <= 300,
    remainingUnits: Number(Math.max(0, 300 - projected).toFixed(2)),
    unit: 'seconds' as const,
  };
}
