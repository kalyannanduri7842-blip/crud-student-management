import { describe, expect, it } from 'vitest';
import { assessLabSafetyQuiz } from '../../services/sprint100/lab-safety-quiz';

describe('assessLabSafetyQuiz', () => {
  it('verifies lab_safety_quiz compliance inside [90, 100] pct', () => {
    const ok = assessLabSafetyQuiz({ entityId: 'campus-01', measured: 95.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
    expect(assessLabSafetyQuiz({ entityId: 'campus-02', measured: 104.0 }).compliant).toBe(false);
  });
});
