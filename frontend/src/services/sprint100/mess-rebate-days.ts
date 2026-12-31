/**
 * Credits verified away-from-campus meal days.
 */
export function classifyMessRebateDays(recordId: string, observed: number) {
  if (!recordId.trim() || !Number.isFinite(observed) || observed < 0) {
    throw new Error('Invalid mess_rebate_days observation');
  }
  const pct = Number(((observed / Math.max(1, 90)) * 100).toFixed(2));
  const severity =
    observed > 90 ? 'BREACH' : observed < 4 ? 'BELOW_FLOOR' : observed >= 68.5 ? 'WATCH' : 'HEALTHY';
  return { recordId: recordId.trim(), utilizationPct: pct, severity };
}
