import { describe, expect, it } from 'vitest';
import { sanitizeStudentQueryPage } from '../../services/campusops/student-query-clamp';

describe('sanitizeStudentQueryPage', () => {
  it('clamps bounds and strips unsafe sort parameters', () => {
    expect(sanitizeStudentQueryPage(-1, 500, '1=1')).toEqual({ page: 0, size: 100, sortBy: 'rollNumber' });
    expect(sanitizeStudentQueryPage(2, 30, 'cgpa')).toEqual({ page: 2, size: 30, sortBy: 'cgpa' });
  });
});
