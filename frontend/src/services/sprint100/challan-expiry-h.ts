/**
 * Reclaims unconfirmed fee reconciliation slots.
 */
export function checkChallanExpiryHQuota(alreadyUsed: number, requestedDelta: number) {
  if (!Number.isFinite(alreadyUsed) || alreadyUsed < 0 || !Number.isFinite(requestedDelta) || requestedDelta < 0) {
    throw new Error('Quota arguments must be non-negative');
  }
  const projected = alreadyUsed + requestedDelta;
  return {
    permitted: projected >= 1 && projected <= 72,
    remainingUnits: Number(Math.max(0, 72 - projected).toFixed(2)),
    unit: 'hours' as const,
  };
}
