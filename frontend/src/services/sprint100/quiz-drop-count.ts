/**
 * Handles minor quiz absence gracefully without retest.
 */
export function checkQuizDropCountQuota(alreadyUsed: number, requestedDelta: number) {
  if (!Number.isFinite(alreadyUsed) || alreadyUsed < 0 || !Number.isFinite(requestedDelta) || requestedDelta < 0) {
    throw new Error('Quota arguments must be non-negative');
  }
  const projected = alreadyUsed + requestedDelta;
  return {
    permitted: projected >= 1 && projected <= 2,
    remainingUnits: Number(Math.max(0, 2 - projected).toFixed(2)),
    unit: 'quizzes' as const,
  };
}
