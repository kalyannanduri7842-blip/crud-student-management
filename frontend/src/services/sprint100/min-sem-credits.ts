/**
 * Preserves hostel, visa, and aid eligibility status.
 */
export function checkMinSemCreditsQuota(alreadyUsed: number, requestedDelta: number) {
  if (!Number.isFinite(alreadyUsed) || alreadyUsed < 0 || !Number.isFinite(requestedDelta) || requestedDelta < 0) {
    throw new Error('Quota arguments must be non-negative');
  }
  const projected = alreadyUsed + requestedDelta;
  return {
    permitted: projected >= 12 && projected <= 26,
    remainingUnits: Number(Math.max(0, 26 - projected).toFixed(2)),
    unit: 'credits' as const,
  };
}
