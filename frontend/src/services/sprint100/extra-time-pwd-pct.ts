/**
 * Enforces inclusive accessible exam accommodations.
 */
export function classifyExtraTimePwdPct(recordId: string, observed: number) {
  if (!recordId.trim() || !Number.isFinite(observed) || observed < 0) {
    throw new Error('Invalid extra_time_pwd_pct observation');
  }
  const pct = Number(((observed / Math.max(1, 50)) * 100).toFixed(2));
  const severity =
    observed > 50 ? 'BREACH' : observed < 33 ? 'BELOW_FLOOR' : observed >= 45.75 ? 'WATCH' : 'HEALTHY';
  return { recordId: recordId.trim(), utilizationPct: pct, severity };
}
