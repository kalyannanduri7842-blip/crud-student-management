/**
 * Discourages chronic mid-term course dropping.
 */
export function classifyWithdrawLimitCnt(recordId: string, observed: number) {
  if (!recordId.trim() || !Number.isFinite(observed) || observed < 0) {
    throw new Error('Invalid withdraw_limit_cnt observation');
  }
  const pct = Number(((observed / Math.max(1, 6)) * 100).toFixed(2));
  const severity =
    observed > 6 ? 'BREACH' : observed < 0 ? 'BELOW_FLOOR' : observed >= 4.5 ? 'WATCH' : 'HEALTHY';
  return { recordId: recordId.trim(), utilizationPct: pct, severity };
}
