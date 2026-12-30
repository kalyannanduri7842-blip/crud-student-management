import { describe, expect, it } from 'vitest';
import { summarizeCourseEval } from '../../services/campusops/course-eval-summary';

describe('summarizeCourseEval', () => {
  it('calculates mean score and response participation rate', () => {
    expect(summarizeCourseEval([5, 4, 4, 5], 10)).toEqual({ avgRating: 4.5, responseRatePct: 40 });
  });
});
