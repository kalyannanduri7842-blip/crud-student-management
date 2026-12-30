export function requestCourseSeat(enrolledCount: number, maxCapacity: number, currentWaitlistSize: number) {
  if (maxCapacity <= 0 || enrolledCount < 0 || currentWaitlistSize < 0) throw new Error('Invalid section capacity counters');
  return enrolledCount < maxCapacity
    ? { status: 'ENROLLED' as const, waitlistPosition: 0 }
    : { status: 'WAITLISTED' as const, waitlistPosition: currentWaitlistSize + 1 };
}
