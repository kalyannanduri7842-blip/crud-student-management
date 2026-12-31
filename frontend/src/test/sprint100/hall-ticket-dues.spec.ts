import { describe, expect, it } from 'vitest';
import { assessHallTicketDues } from '../../services/sprint100/hall-ticket-dues';

describe('assessHallTicketDues', () => {
  it('verifies hall_ticket_dues compliance inside [0, 0] currency', () => {
    const ok = assessHallTicketDues({ entityId: 'exams-01', measured: 0.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
    expect(assessHallTicketDues({ entityId: 'exams-02', measured: 3.0 }).compliant).toBe(false);
  });
});
