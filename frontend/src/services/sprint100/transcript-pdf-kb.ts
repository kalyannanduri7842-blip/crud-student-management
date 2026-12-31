/**
 * Enables lightweight verification downloads.
 */
export function classifyTranscriptPdfKb(recordId: string, observed: number) {
  if (!recordId.trim() || !Number.isFinite(observed) || observed < 0) {
    throw new Error('Invalid transcript_pdf_kb observation');
  }
  const pct = Number(((observed / Math.max(1, 300)) * 100).toFixed(2));
  const severity =
    observed > 300 ? 'BREACH' : observed < 10 ? 'BELOW_FLOOR' : observed >= 227.5 ? 'WATCH' : 'HEALTHY';
  return { recordId: recordId.trim(), utilizationPct: pct, severity };
}
