export interface StipendTaHoursInput {
  readonly entityId: string;
  readonly measured: number;
  readonly adjustmentPct?: number;
}

/**
 * Balances teaching assistant duties with research.
 */
export function assessStipendTaHours(input: StipendTaHoursInput) {
  if (!input.entityId.trim()) throw new Error('entityId is required');
  const adj = input.adjustmentPct ?? 0;
  if (!Number.isFinite(input.measured) || input.measured < 0 || adj < -50) {
    throw new Error('Invalid stipend_ta_hours input');
  }
  const measured = Number((input.measured * (1 + adj / 100)).toFixed(2));
  return {
    entityId: input.entityId.trim(),
    measured,
    compliant: measured >= 1 && measured <= 20,
    headroom: Number((20 - measured).toFixed(2)),
    unit: 'hours' as const,
  };
}
