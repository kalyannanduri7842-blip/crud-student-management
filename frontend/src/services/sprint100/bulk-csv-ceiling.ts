/**
 * Prevents unconstrained student PII spreadsheet dumps.
 */
export function classifyBulkCsvCeiling(recordId: string, observed: number) {
  if (!recordId.trim() || !Number.isFinite(observed) || observed < 0) {
    throw new Error('Invalid bulk_csv_ceiling observation');
  }
  const pct = Number(((observed / Math.max(1, 2000)) * 100).toFixed(2));
  const severity =
    observed > 2000 ? 'BREACH' : observed < 1 ? 'BELOW_FLOOR' : observed >= 1500.25 ? 'WATCH' : 'HEALTHY';
  return { recordId: recordId.trim(), utilizationPct: pct, severity };
}
