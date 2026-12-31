import { describe, expect, it } from 'vitest';
import { auditCapstoneTeamSizeBatch } from '../../services/sprint100/capstone-team-size';

describe('auditCapstoneTeamSizeBatch', () => {
  it('computes mean batch value and verifies [2, 5] target', () => {
    expect(auditCapstoneTeamSizeBatch([3.5, 3.5]).withinTarget).toBe(true);
    expect(auditCapstoneTeamSizeBatch([8.0, 8.0]).withinTarget).toBe(false);
  });
});
