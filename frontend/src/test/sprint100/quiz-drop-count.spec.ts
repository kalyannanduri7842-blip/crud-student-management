import { describe, expect, it } from 'vitest';
import { checkQuizDropCountQuota } from '../../services/sprint100/quiz-drop-count';

describe('checkQuizDropCountQuota', () => {
  it('permits inside bounds and rejects quota exhaustion for quiz_drop_count', () => {
    expect(checkQuizDropCountQuota(1.5, 0).permitted).toBe(true);
    expect(checkQuizDropCountQuota(5.0, 1).permitted).toBe(false);
  });
});
