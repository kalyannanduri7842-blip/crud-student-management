package com.staffora.campusops;

public final class SectionSeatAllocator {
    public record SeatOutcome(String status, int waitlistPosition) {}

    public SeatOutcome requestSeat(int enrolledCount, int maxCapacity, int currentWaitlistSize) {
        if (maxCapacity <= 0 || enrolledCount < 0 || currentWaitlistSize < 0) {
            throw new IllegalArgumentException("Invalid section seat counts");
        }
        if (enrolledCount < maxCapacity) return new SeatOutcome("ENROLLED", 0);
        return new SeatOutcome("WAITLISTED", currentWaitlistSize + 1);
    }
}
