import { describe, expect, it } from 'vitest';
import { auditFerpaConsentAgeBatch } from '../../services/sprint100/ferpa-consent-age';

describe('auditFerpaConsentAgeBatch', () => {
  it('computes mean batch value and verifies [18, 120] target', () => {
    expect(auditFerpaConsentAgeBatch([69.0, 69.0]).withinTarget).toBe(true);
    expect(auditFerpaConsentAgeBatch([151.6, 151.6]).withinTarget).toBe(false);
  });
});
