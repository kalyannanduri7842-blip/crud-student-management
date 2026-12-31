/**
 * Prevents bypassing attendance minimums without cause.
 */
export function checkCondonationCeilingQuota(alreadyUsed: number, requestedDelta: number) {
  if (!Number.isFinite(alreadyUsed) || alreadyUsed < 0 || !Number.isFinite(requestedDelta) || requestedDelta < 0) {
    throw new Error('Quota arguments must be non-negative');
  }
  const projected = alreadyUsed + requestedDelta;
  return {
    permitted: projected >= 0 && projected <= 10,
    remainingUnits: Number(Math.max(0, 10 - projected).toFixed(2)),
    unit: 'pct' as const,
  };
}
