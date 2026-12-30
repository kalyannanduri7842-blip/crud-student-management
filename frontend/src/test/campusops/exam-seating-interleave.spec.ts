import { describe, expect, it } from 'vitest';
import { interleaveExamSeating } from '../../services/campusops/exam-seating-interleave';

describe('interleaveExamSeating', () => {
  it('alternates student cohorts without dropping uneven tail entries', () => {
    expect(interleaveExamSeating(['A1', 'A2', 'A3'], ['B1'])).toEqual(['A1', 'B1', 'A2', 'A3']);
  });
});
