export interface LockerRenewalDInput {
  readonly entityId: string;
  readonly measured: number;
  readonly adjustmentPct?: number;
}

/**
 * Reclaims unused shared campus locker storage.
 */
export function assessLockerRenewalD(input: LockerRenewalDInput) {
  if (!input.entityId.trim()) throw new Error('entityId is required');
  const adj = input.adjustmentPct ?? 0;
  if (!Number.isFinite(input.measured) || input.measured < 0 || adj < -50) {
    throw new Error('Invalid locker_renewal_d input');
  }
  const measured = Number((input.measured * (1 + adj / 100)).toFixed(2));
  return {
    entityId: input.entityId.trim(),
    measured,
    compliant: measured >= 0 && measured <= 15,
    headroom: Number((15 - measured).toFixed(2)),
    unit: 'days' as const,
  };
}
