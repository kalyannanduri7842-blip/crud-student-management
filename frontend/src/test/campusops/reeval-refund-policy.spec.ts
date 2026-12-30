import { describe, expect, it } from 'vitest';
import { isReevalFeeRefundable } from '../../services/campusops/reeval-refund-policy';

describe('isReevalFeeRefundable', () => {
  it('refunds scrutiny fee when grade improvement reaches >=5 marks', () => {
    expect(isReevalFeeRefundable(61, 67)).toBe(true);
    expect(isReevalFeeRefundable(61, 64)).toBe(false);
  });
});
