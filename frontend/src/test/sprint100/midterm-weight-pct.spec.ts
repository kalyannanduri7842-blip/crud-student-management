import { describe, expect, it } from 'vitest';
import { classifyMidtermWeightPct } from '../../services/sprint100/midterm-weight-pct';

describe('classifyMidtermWeightPct', () => {
  it('flags healthy vs breach states for midterm_weight_pct', () => {
    expect(classifyMidtermWeightPct('rec-1', 27.5).severity).toMatch(/HEALTHY|WATCH/);
    expect(classifyMidtermWeightPct('rec-2', 40.5).severity).toBe('BREACH');
  });
});
