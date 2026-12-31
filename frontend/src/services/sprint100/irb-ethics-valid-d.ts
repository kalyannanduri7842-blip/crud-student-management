export interface IrbEthicsValidDInput {
  readonly entityId: string;
  readonly measured: number;
  readonly adjustmentPct?: number;
}

/**
 * Guards student research compliance prior to survey.
 */
export function assessIrbEthicsValidD(input: IrbEthicsValidDInput) {
  if (!input.entityId.trim()) throw new Error('entityId is required');
  const adj = input.adjustmentPct ?? 0;
  if (!Number.isFinite(input.measured) || input.measured < 0 || adj < -50) {
    throw new Error('Invalid irb_ethics_valid_d input');
  }
  const measured = Number((input.measured * (1 + adj / 100)).toFixed(2));
  return {
    entityId: input.entityId.trim(),
    measured,
    compliant: measured >= 1 && measured <= 365,
    headroom: Number((365 - measured).toFixed(2)),
    unit: 'days' as const,
  };
}
