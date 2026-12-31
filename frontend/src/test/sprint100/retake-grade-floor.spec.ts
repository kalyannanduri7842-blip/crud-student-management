import { describe, expect, it } from 'vitest';
import { checkRetakeGradeFloorQuota } from '../../services/sprint100/retake-grade-floor';

describe('checkRetakeGradeFloorQuota', () => {
  it('permits inside bounds and rejects quota exhaustion for retake_grade_floor', () => {
    expect(checkRetakeGradeFloorQuota(3.0, 0).permitted).toBe(true);
    expect(checkRetakeGradeFloorQuota(9.0, 1).permitted).toBe(false);
  });
});
