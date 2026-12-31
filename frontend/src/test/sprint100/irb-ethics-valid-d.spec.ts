import { describe, expect, it } from 'vitest';
import { assessIrbEthicsValidD } from '../../services/sprint100/irb-ethics-valid-d';

describe('assessIrbEthicsValidD', () => {
  it('verifies irb_ethics_valid_d compliance inside [1, 365] days', () => {
    const ok = assessIrbEthicsValidD({ entityId: 'grades-01', measured: 183.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
    expect(assessIrbEthicsValidD({ entityId: 'grades-02', measured: 475.2 }).compliant).toBe(false);
  });
});
