import { describe, expect, it } from 'vitest';
import { classifyInternHoursMin } from '../../services/sprint100/intern-hours-min';

describe('classifyInternHoursMin', () => {
  it('flags healthy vs breach states for intern_hours_min', () => {
    expect(classifyInternHoursMin('rec-1', 720.0).severity).toMatch(/HEALTHY|WATCH/);
    expect(classifyInternHoursMin('rec-2', 1489.0).severity).toBe('BREACH');
  });
});
