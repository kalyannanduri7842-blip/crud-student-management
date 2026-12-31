import { describe, expect, it } from 'vitest';
import { auditInvigilatorRatioBatch } from '../../services/sprint100/invigilator-ratio';

describe('auditInvigilatorRatioBatch', () => {
  it('computes mean batch value and verifies [1, 25] target', () => {
    expect(auditInvigilatorRatioBatch([13.0, 13.0]).withinTarget).toBe(true);
    expect(auditInvigilatorRatioBatch([33.2, 33.2]).withinTarget).toBe(false);
  });
});
