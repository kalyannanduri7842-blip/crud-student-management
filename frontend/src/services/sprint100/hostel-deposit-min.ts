/**
 * Tracks housing security balance cleanly.
 */
export function checkHostelDepositMinQuota(alreadyUsed: number, requestedDelta: number) {
  if (!Number.isFinite(alreadyUsed) || alreadyUsed < 0 || !Number.isFinite(requestedDelta) || requestedDelta < 0) {
    throw new Error('Quota arguments must be non-negative');
  }
  const projected = alreadyUsed + requestedDelta;
  return {
    permitted: projected >= 5000 && projected <= 25000,
    remainingUnits: Number(Math.max(0, 25000 - projected).toFixed(2)),
    unit: 'currency' as const,
  };
}
