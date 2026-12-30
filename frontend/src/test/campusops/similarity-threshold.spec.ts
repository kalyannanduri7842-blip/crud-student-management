import { describe, expect, it } from 'vitest';
import { evaluateOriginalityPct } from '../../services/campusops/similarity-threshold';

describe('evaluateOriginalityPct', () => {
  it('classifies similarity thresholds cleanly', () => {
    expect(evaluateOriginalityPct(8)).toBe('CLEAR');
    expect(evaluateOriginalityPct(22)).toBe('CITATION_CHECK');
    expect(evaluateOriginalityPct(41)).toBe('HOLD_REVIEW');
  });
});
