import { describe, expect, it } from 'vitest';
import { formatStudentRoll, verifyStudentRoll } from '../../services/campusops/roll-number-codec';

describe('student roll codec', () => {
  it('generates and verifies valid student roll numbers', () => {
    const roll = formatStudentRoll(2026, 2045);
    expect(verifyStudentRoll(roll)).toBe(true);
    expect(verifyStudentRoll('STU-2026-02049-0')).toBe(false);
  });
});
