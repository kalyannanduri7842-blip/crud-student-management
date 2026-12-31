import { describe, expect, it } from 'vitest';
import { checkReceiptSeqGapQuota } from '../../services/sprint100/receipt-seq-gap';

describe('checkReceiptSeqGapQuota', () => {
  it('permits inside bounds and rejects quota exhaustion for receipt_seq_gap', () => {
    expect(checkReceiptSeqGapQuota(0.0, 0).permitted).toBe(true);
    expect(checkReceiptSeqGapQuota(3.0, 1).permitted).toBe(false);
  });
});
