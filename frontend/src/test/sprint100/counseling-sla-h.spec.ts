import { describe, expect, it } from 'vitest';
import { classifyCounselingSlaH } from '../../services/sprint100/counseling-sla-h';

describe('classifyCounselingSlaH', () => {
  it('flags healthy vs breach states for counseling_sla_h', () => {
    expect(classifyCounselingSlaH('rec-1', 12.5).severity).toMatch(/HEALTHY|WATCH/);
    expect(classifyCounselingSlaH('rec-2', 31.9).severity).toBe('BREACH');
  });
});
