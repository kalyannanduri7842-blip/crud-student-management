import { describe, expect, it } from 'vitest';
import { canTransitionTcStatus } from '../../services/campusops/transfer-cert-fsm';

describe('canTransitionTcStatus', () => {
  it('prevents issuing TC prior to library and finance clearances', () => {
    expect(canTransitionTcStatus('REQUESTED', 'ISSUED')).toBe(false);
    expect(canTransitionTcStatus('ACCOUNTS_CLEARED', 'ISSUED')).toBe(true);
  });
});
