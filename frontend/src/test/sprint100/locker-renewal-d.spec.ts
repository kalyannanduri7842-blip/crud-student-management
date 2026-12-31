import { describe, expect, it } from 'vitest';
import { assessLockerRenewalD } from '../../services/sprint100/locker-renewal-d';

describe('assessLockerRenewalD', () => {
  it('verifies locker_renewal_d compliance inside [0, 15] days', () => {
    const ok = assessLockerRenewalD({ entityId: 'campus-01', measured: 7.5 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
    expect(assessLockerRenewalD({ entityId: 'campus-02', measured: 20.5 }).compliant).toBe(false);
  });
});
