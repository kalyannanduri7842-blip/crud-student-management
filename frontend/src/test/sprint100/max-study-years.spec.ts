import { describe, expect, it } from 'vitest';
import { assessMaxStudyYears } from '../../services/sprint100/max-study-years';

describe('assessMaxStudyYears', () => {
  it('verifies max_study_years compliance inside [1, 6] years', () => {
    const ok = assessMaxStudyYears({ entityId: 'students-01', measured: 3.5 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
    expect(assessMaxStudyYears({ entityId: 'students-02', measured: 9.0 }).compliant).toBe(false);
  });
});
