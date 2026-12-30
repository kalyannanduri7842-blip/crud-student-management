import { describe, expect, it } from 'vitest';
import { assessCurfewEntry } from '../../services/campusops/hostel-curfew-strikes';

describe('assessCurfewEntry', () => {
  it('allows approved passes and escalates 3rd unexcused strike', () => {
    expect(assessCurfewEntry(45, 2, true)).toBe('EXCUSED');
    expect(assessCurfewEntry(45, 2, false)).toBe('WARDEN_GUARDIAN_ALERT');
  });
});
