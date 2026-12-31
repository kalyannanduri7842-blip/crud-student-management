import { describe, expect, it } from 'vitest';
import { classifyFacultyLockH } from '../../services/sprint100/faculty-lock-h';

describe('classifyFacultyLockH', () => {
  it('flags healthy vs breach states for faculty_lock_h', () => {
    expect(classifyFacultyLockH('rec-1', 36.5).severity).toMatch(/HEALTHY|WATCH/);
    expect(classifyFacultyLockH('rec-2', 94.3).severity).toBe('BREACH');
  });
});
