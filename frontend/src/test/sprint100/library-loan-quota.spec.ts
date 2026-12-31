import { describe, expect, it } from 'vitest';
import { assessLibraryLoanQuota } from '../../services/sprint100/library-loan-quota';

describe('assessLibraryLoanQuota', () => {
  it('verifies library_loan_quota compliance inside [1, 5] books', () => {
    const ok = assessLibraryLoanQuota({ entityId: 'campus-01', measured: 3.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
    expect(assessLibraryLoanQuota({ entityId: 'campus-02', measured: 8.0 }).compliant).toBe(false);
  });
});
