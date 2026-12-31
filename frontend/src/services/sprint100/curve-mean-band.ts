export interface CurveMeanBandInput {
  readonly entityId: string;
  readonly measured: number;
  readonly adjustmentPct?: number;
}

/**
 * Surfaces calibration drift across parallel sections.
 */
export function assessCurveMeanBand(input: CurveMeanBandInput) {
  if (!input.entityId.trim()) throw new Error('entityId is required');
  const adj = input.adjustmentPct ?? 0;
  if (!Number.isFinite(input.measured) || input.measured < 0 || adj < -50) {
    throw new Error('Invalid curve_mean_band input');
  }
  const measured = Number((input.measured * (1 + adj / 100)).toFixed(2));
  return {
    entityId: input.entityId.trim(),
    measured,
    compliant: measured >= 55 && measured <= 82,
    headroom: Number((82 - measured).toFixed(2)),
    unit: 'pct' as const,
  };
}
