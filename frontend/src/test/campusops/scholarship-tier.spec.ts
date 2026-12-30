import { describe, expect, it } from 'vitest';
import { computeScholarshipWaiverPct } from '../../services/campusops/scholarship-tier';

describe('computeScholarshipWaiverPct', () => {
  it('assigns tiered tuition concession percentages cleanly', () => {
    expect(computeScholarshipWaiverPct(9.2, 400000)).toBe(100);
    expect(computeScholarshipWaiverPct(8.6, 1500000)).toBe(25);
  });
});
