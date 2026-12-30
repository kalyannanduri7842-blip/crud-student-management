import { describe, expect, it } from 'vitest';
import { isCreditLoadPermitted } from '../../services/campusops/credit-overload-guard';

describe('isCreditLoadPermitted', () => {
  it('enforces tier credit caps by academic standing', () => {
    expect(isCreditLoadPermitted(25, 8.4)).toBe(true);
    expect(isCreditLoadPermitted(25, 7.1)).toBe(false);
    expect(isCreditLoadPermitted(20, 5.2)).toBe(false);
  });
});
