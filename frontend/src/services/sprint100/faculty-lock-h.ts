/**
 * Preserves tamper-resistant attendance audit history.
 */
export function classifyFacultyLockH(recordId: string, observed: number) {
  if (!recordId.trim() || !Number.isFinite(observed) || observed < 0) {
    throw new Error('Invalid faculty_lock_h observation');
  }
  const pct = Number(((observed / Math.max(1, 72)) * 100).toFixed(2));
  const severity =
    observed > 72 ? 'BREACH' : observed < 1 ? 'BELOW_FLOOR' : observed >= 54.25 ? 'WATCH' : 'HEALTHY';
  return { recordId: recordId.trim(), utilizationPct: pct, severity };
}
