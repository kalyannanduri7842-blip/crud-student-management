import { describe, expect, it } from 'vitest';
import { classifyDropAddPeriod } from '../../services/campusops/drop-add-window';

describe('classifyDropAddPeriod', () => {
  it('gates course add/drop strictly within semester milestones', () => {
    expect(classifyDropAddPeriod(7)).toBe('OPEN_DROP_ADD');
    expect(classifyDropAddPeriod(25)).toBe('WITHDRAW_W_GRADE');
    expect(classifyDropAddPeriod(60)).toBe('LOCKED');
  });
});
