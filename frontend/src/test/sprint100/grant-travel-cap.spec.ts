import { describe, expect, it } from 'vitest';
import { classifyGrantTravelCap } from '../../services/sprint100/grant-travel-cap';

describe('classifyGrantTravelCap', () => {
  it('flags healthy vs breach states for grant_travel_cap', () => {
    expect(classifyGrantTravelCap('rec-1', 15000.0).severity).toMatch(/HEALTHY|WATCH/);
    expect(classifyGrantTravelCap('rec-2', 39001.0).severity).toBe('BREACH');
  });
});
