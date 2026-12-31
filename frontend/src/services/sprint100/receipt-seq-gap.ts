/**
 * Assures strict treasury reconciliation completeness.
 */
export function checkReceiptSeqGapQuota(alreadyUsed: number, requestedDelta: number) {
  if (!Number.isFinite(alreadyUsed) || alreadyUsed < 0 || !Number.isFinite(requestedDelta) || requestedDelta < 0) {
    throw new Error('Quota arguments must be non-negative');
  }
  const projected = alreadyUsed + requestedDelta;
  return {
    permitted: projected >= 0 && projected <= 0,
    remainingUnits: Number(Math.max(0, 0 - projected).toFixed(2)),
    unit: 'gaps' as const,
  };
}
