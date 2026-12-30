import { describe, expect, it } from 'vitest';
import { requestCourseSeat } from '../../services/campusops/section-seat-allocator';

describe('requestCourseSeat', () => {
  it('enrolls below cap and queues FIFO waitlist when full', () => {
    expect(requestCourseSeat(49, 50, 0)).toEqual({ status: 'ENROLLED', waitlistPosition: 0 });
    expect(requestCourseSeat(50, 50, 4)).toEqual({ status: 'WAITLISTED', waitlistPosition: 5 });
  });
});
