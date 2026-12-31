import { describe, expect, it } from 'vitest';
import { classifySeatingBufferPct } from '../../services/sprint100/seating-buffer-pct';

describe('classifySeatingBufferPct', () => {
  it('flags healthy vs breach states for seating_buffer_pct', () => {
    expect(classifySeatingBufferPct('rec-1', 15.0).severity).toMatch(/HEALTHY|WATCH/);
    expect(classifySeatingBufferPct('rec-2', 32.0).severity).toBe('BREACH');
  });
});
