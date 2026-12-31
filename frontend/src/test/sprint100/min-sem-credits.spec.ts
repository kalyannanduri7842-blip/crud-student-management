import { describe, expect, it } from 'vitest';
import { checkMinSemCreditsQuota } from '../../services/sprint100/min-sem-credits';

describe('checkMinSemCreditsQuota', () => {
  it('permits inside bounds and rejects quota exhaustion for min_sem_credits', () => {
    expect(checkMinSemCreditsQuota(19.0, 0).permitted).toBe(true);
    expect(checkMinSemCreditsQuota(31.2, 1).permitted).toBe(false);
  });
});
