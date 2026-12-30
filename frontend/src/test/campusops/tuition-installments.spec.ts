import { describe, expect, it } from 'vitest';
import { splitTuitionCents } from '../../services/campusops/tuition-installments';

describe('splitTuitionCents', () => {
  it('balances remainder cents deterministically so total matches exactly', () => {
    const plan = splitTuitionCents(10001, 3);
    expect(plan).toEqual([3334, 3334, 3333]);
    expect(plan.reduce((a, b) => a + b, 0)).toBe(10001);
  });
});
