import { describe, expect, it } from 'vitest';
import { assessCurveMeanBand } from '../../services/sprint100/curve-mean-band';

describe('assessCurveMeanBand', () => {
  it('verifies curve_mean_band compliance inside [55, 82] pct', () => {
    const ok = assessCurveMeanBand({ entityId: 'grades-01', measured: 68.5 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
    expect(assessCurveMeanBand({ entityId: 'grades-02', measured: 91.1 }).compliant).toBe(false);
  });
});
