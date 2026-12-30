import { describe, expect, it } from 'vitest';
import { selectOpenLabBatch } from '../../services/campusops/lab-section-balancer';

describe('selectOpenLabBatch', () => {
  it('balances lab batches toward highest available seat count', () => {
    expect(
      selectOpenLabBatch([
        { batchId: 'L1', enrolled: 28, capacity: 30 },
        { batchId: 'L2', enrolled: 18, capacity: 30 },
      ])
    ).toBe('L2');
  });
});
