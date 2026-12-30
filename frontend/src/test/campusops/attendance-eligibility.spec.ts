import { describe, expect, it } from 'vitest';
import { evaluateExamAttendance } from '../../services/campusops/attendance-eligibility';

describe('evaluateExamAttendance', () => {
  it('computes exact consecutive classes needed to reach 75%', () => {
    const res = evaluateExamAttendance(14, 20);
    expect(res.examEligible).toBe(false);
    expect(res.classesNeededToReach75).toBe(4);
  });
});
