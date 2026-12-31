import { describe, expect, it } from 'vitest';
import { classifyMajorCorePct } from '../../services/sprint100/major-core-pct';

describe('classifyMajorCorePct', () => {
  it('flags healthy vs breach states for major_core_pct', () => {
    expect(classifyMajorCorePct('rec-1', 75.0).severity).toMatch(/HEALTHY|WATCH/);
    expect(classifyMajorCorePct('rec-2', 116.0).severity).toBe('BREACH');
  });
});
