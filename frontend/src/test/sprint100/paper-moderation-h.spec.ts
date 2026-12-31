import { describe, expect, it } from 'vitest';
import { checkPaperModerationHQuota } from '../../services/sprint100/paper-moderation-h';

describe('checkPaperModerationHQuota', () => {
  it('permits inside bounds and rejects quota exhaustion for paper_moderation_h', () => {
    expect(checkPaperModerationHQuota(192.0, 0).permitted).toBe(true);
    expect(checkPaperModerationHQuota(423.4, 1).permitted).toBe(false);
  });
});
