import { describe, expect, it } from 'vitest';
import { auditFieldTripExcuseDBatch } from '../../services/sprint100/field-trip-excuse-d';

describe('auditFieldTripExcuseDBatch', () => {
  it('computes mean batch value and verifies [0, 7] target', () => {
    expect(auditFieldTripExcuseDBatch([3.5, 3.5]).withinTarget).toBe(true);
    expect(auditFieldTripExcuseDBatch([10.1, 10.1]).withinTarget).toBe(false);
  });
});
