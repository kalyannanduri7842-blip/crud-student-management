import { describe, expect, it } from 'vitest';
import { assessPassMarksFloor } from '../../services/sprint100/pass-marks-floor';

describe('assessPassMarksFloor', () => {
  it('verifies pass_marks_floor compliance inside [40, 100] pct', () => {
    const ok = assessPassMarksFloor({ entityId: 'grades-01', measured: 70.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
    expect(assessPassMarksFloor({ entityId: 'grades-02', measured: 119.0 }).compliant).toBe(false);
  });
});
