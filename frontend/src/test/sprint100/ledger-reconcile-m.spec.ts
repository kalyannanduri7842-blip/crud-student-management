import { describe, expect, it } from 'vitest';
import { auditLedgerReconcileMBatch } from '../../services/sprint100/ledger-reconcile-m';

describe('auditLedgerReconcileMBatch', () => {
  it('computes mean batch value and verifies [1, 15] target', () => {
    expect(auditLedgerReconcileMBatch([8.0, 8.0]).withinTarget).toBe(true);
    expect(auditLedgerReconcileMBatch([20.2, 20.2]).withinTarget).toBe(false);
  });
});
