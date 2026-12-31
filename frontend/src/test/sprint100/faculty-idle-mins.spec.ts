import { describe, expect, it } from 'vitest';
import { checkFacultyIdleMinsQuota } from '../../services/sprint100/faculty-idle-mins';

describe('checkFacultyIdleMinsQuota', () => {
  it('permits inside bounds and rejects quota exhaustion for faculty_idle_mins', () => {
    expect(checkFacultyIdleMinsQuota(12.5, 0).permitted).toBe(true);
    expect(checkFacultyIdleMinsQuota(25.5, 1).permitted).toBe(false);
  });
});
