/**
 * Maintains independent project evaluation integrity.
 */
export function classifyProjectVivaPct(recordId: string, observed: number) {
  if (!recordId.trim() || !Number.isFinite(observed) || observed < 0) {
    throw new Error('Invalid project_viva_pct observation');
  }
  const pct = Number(((observed / Math.max(1, 40)) * 100).toFixed(2));
  const severity =
    observed > 40 ? 'BREACH' : observed < 20 ? 'BELOW_FLOOR' : observed >= 35.0 ? 'WATCH' : 'HEALTHY';
  return { recordId: recordId.trim(), utilizationPct: pct, severity };
}
