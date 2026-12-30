import { describe, expect, it } from 'vitest';
import { maskGuardianPhone } from '../../services/campusops/guardian-pii-mask';

describe('maskGuardianPhone', () => {
  it('masks guardian phone keeping last 4 digits', () => {
    expect(maskGuardianPhone('9876543210')).toBe('******3210');
  });
});
