import { describe, expect, it } from 'vitest';
import { computeSemesterGpa } from '../../services/campusops/gpa-calculator';

describe('computeSemesterGpa', () => {
  it('computes credit-weighted GPA and standing cleanly', () => {
    const res = computeSemesterGpa([
      { credits: 4, gradePoints: 9 },
      { credits: 2, gradePoints: 8 },
    ]);
    expect(res.gpa).toBe(8.67);
    expect(res.standing).toBe('DEANS_LIST');
  });
});
