import { describe, expect, it } from 'vitest';
import { assessThesisCommittee } from '../../services/sprint100/thesis-committee';

describe('assessThesisCommittee', () => {
  it('verifies thesis_committee compliance inside [3, 5] examiners', () => {
    const ok = assessThesisCommittee({ entityId: 'enrollment-01', measured: 4.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
    expect(assessThesisCommittee({ entityId: 'enrollment-02', measured: 8.0 }).compliant).toBe(false);
  });
});
