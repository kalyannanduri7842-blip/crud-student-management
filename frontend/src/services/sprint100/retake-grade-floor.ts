/**
 * Focuses repeat seats on genuinely struggling students.
 */
export function checkRetakeGradeFloorQuota(alreadyUsed: number, requestedDelta: number) {
  if (!Number.isFinite(alreadyUsed) || alreadyUsed < 0 || !Number.isFinite(requestedDelta) || requestedDelta < 0) {
    throw new Error('Quota arguments must be non-negative');
  }
  const projected = alreadyUsed + requestedDelta;
  return {
    permitted: projected >= 0 && projected <= 6.0,
    remainingUnits: Number(Math.max(0, 6.0 - projected).toFixed(2)),
    unit: 'grade_pt' as const,
  };
}
