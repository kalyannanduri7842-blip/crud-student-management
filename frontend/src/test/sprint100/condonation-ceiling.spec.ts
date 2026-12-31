import { describe, expect, it } from 'vitest';
import { checkCondonationCeilingQuota } from '../../services/sprint100/condonation-ceiling';

describe('checkCondonationCeilingQuota', () => {
  it('permits inside bounds and rejects quota exhaustion for condonation_ceiling', () => {
    expect(checkCondonationCeilingQuota(5.0, 0).permitted).toBe(true);
    expect(checkCondonationCeilingQuota(14.0, 1).permitted).toBe(false);
  });
});
