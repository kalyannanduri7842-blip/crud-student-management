/**
 * Protects academic residency degree standards.
 */
export function classifyTransferCreditCap(recordId: string, observed: number) {
  if (!recordId.trim() || !Number.isFinite(observed) || observed < 0) {
    throw new Error('Invalid transfer_credit_cap observation');
  }
  const pct = Number(((observed / Math.max(1, 50)) * 100).toFixed(2));
  const severity =
    observed > 50 ? 'BREACH' : observed < 0 ? 'BELOW_FLOOR' : observed >= 37.5 ? 'WATCH' : 'HEALTHY';
  return { recordId: recordId.trim(), utilizationPct: pct, severity };
}
