import { describe, expect, it } from 'vitest';
import { assessLabTaRatio } from '../../services/sprint100/lab-ta-ratio';

describe('assessLabTaRatio', () => {
  it('verifies lab_ta_ratio compliance inside [1, 20] students_ta', () => {
    const ok = assessLabTaRatio({ entityId: 'enrollment-01', measured: 10.5 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
    expect(assessLabTaRatio({ entityId: 'enrollment-02', measured: 26.7 }).compliant).toBe(false);
  });
});
