/**
 * Keeps coursework scores visible immediately.
 */
export function classifyLmsSyncLatencyS(recordId: string, observed: number) {
  if (!recordId.trim() || !Number.isFinite(observed) || observed < 0) {
    throw new Error('Invalid lms_sync_latency_s observation');
  }
  const pct = Number(((observed / Math.max(1, 30)) * 100).toFixed(2));
  const severity =
    observed > 30 ? 'BREACH' : observed < 1 ? 'BELOW_FLOOR' : observed >= 22.75 ? 'WATCH' : 'HEALTHY';
  return { recordId: recordId.trim(), utilizationPct: pct, severity };
}
