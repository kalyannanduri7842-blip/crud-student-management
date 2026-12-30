import { describe, expect, it } from 'vitest';
import { canPromoteStudentYear } from '../../services/campusops/year-promotion-audit';

describe('canPromoteStudentYear', () => {
  it('requires minimum credits and at most 2 active backlogs', () => {
    expect(canPromoteStudentYear(40, 36, 1)).toBe(true);
    expect(canPromoteStudentYear(40, 36, 3)).toBe(false);
  });
});
