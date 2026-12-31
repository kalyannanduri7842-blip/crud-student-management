import { describe, expect, it } from 'vitest';
import { classifyLmsSyncLatencyS } from '../../services/sprint100/lms-sync-latency-s';

describe('classifyLmsSyncLatencyS', () => {
  it('flags healthy vs breach states for lms_sync_latency_s', () => {
    expect(classifyLmsSyncLatencyS('rec-1', 15.5).severity).toMatch(/HEALTHY|WATCH/);
    expect(classifyLmsSyncLatencyS('rec-2', 39.7).severity).toBe('BREACH');
  });
});
