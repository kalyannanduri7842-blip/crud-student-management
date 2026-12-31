/**
 * Ensures syllabus coverage & zero typos on exam day.
 */
export function checkPaperModerationHQuota(alreadyUsed: number, requestedDelta: number) {
  if (!Number.isFinite(alreadyUsed) || alreadyUsed < 0 || !Number.isFinite(requestedDelta) || requestedDelta < 0) {
    throw new Error('Quota arguments must be non-negative');
  }
  const projected = alreadyUsed + requestedDelta;
  return {
    permitted: projected >= 48 && projected <= 336,
    remainingUnits: Number(Math.max(0, 336 - projected).toFixed(2)),
    unit: 'hours' as const,
  };
}
