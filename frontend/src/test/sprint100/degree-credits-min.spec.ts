import { describe, expect, it } from 'vitest';
import { assessDegreeCreditsMin } from '../../services/sprint100/degree-credits-min';

describe('assessDegreeCreditsMin', () => {
  it('verifies degree_credits_min compliance inside [120, 160] credits', () => {
    const ok = assessDegreeCreditsMin({ entityId: 'students-01', measured: 140.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
    expect(assessDegreeCreditsMin({ entityId: 'students-02', measured: 173.0 }).compliant).toBe(false);
  });
});
