package com.staffora.campusops;

public final class ExamAttendanceChecker {
    public record AttendanceCheck(double pct, boolean examEligible, int classesNeededToReach75) {}

    public AttendanceCheck evaluate(int attended, int conducted) {
        if (attended < 0 || conducted <= 0 || attended > conducted) {
            throw new IllegalArgumentException("Invalid lecture counters");
        }
        double pct = Math.round(((double) attended / conducted) * 10000.0) / 100.0;
        if (pct >= 75.0) return new AttendanceCheck(pct, true, 0);
        // (attended + x) / (conducted + x) >= 0.75 => x >= 3*conducted - 4*attended
        int needed = Math.max(0, 3 * conducted - 4 * attended);
        return new AttendanceCheck(pct, false, needed);
    }
}
