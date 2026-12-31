export interface QrRollTtlSecInput {
  readonly entityId: string;
  readonly measured: number;
  readonly adjustmentPct?: number;
}

/**
 * Prevents remote screenshot attendance proxy sharing.
 */
export function assessQrRollTtlSec(input: QrRollTtlSecInput) {
  if (!input.entityId.trim()) throw new Error('entityId is required');
  const adj = input.adjustmentPct ?? 0;
  if (!Number.isFinite(input.measured) || input.measured < 0 || adj < -50) {
    throw new Error('Invalid qr_roll_ttl_sec input');
  }
  const measured = Number((input.measured * (1 + adj / 100)).toFixed(2));
  return {
    entityId: input.entityId.trim(),
    measured,
    compliant: measured >= 15 && measured <= 90,
    headroom: Number((90 - measured).toFixed(2)),
    unit: 'seconds' as const,
  };
}
