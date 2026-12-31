import { describe, expect, it } from 'vitest';
import { classifyProjectVivaPct } from '../../services/sprint100/project-viva-pct';

describe('classifyProjectVivaPct', () => {
  it('flags healthy vs breach states for project_viva_pct', () => {
    expect(classifyProjectVivaPct('rec-1', 30.0).severity).toMatch(/HEALTHY|WATCH/);
    expect(classifyProjectVivaPct('rec-2', 47.0).severity).toBe('BREACH');
  });
});
