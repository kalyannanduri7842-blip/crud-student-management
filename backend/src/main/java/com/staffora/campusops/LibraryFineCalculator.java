package com.staffora.campusops;

public final class LibraryFineCalculator {
    public double calculateFine(int daysOverdue) {
        if (daysOverdue < 0) throw new IllegalArgumentException("daysOverdue cannot be negative");
        if (daysOverdue <= 3) return 0.0;
        int billable = daysOverdue - 3;
        int tier1 = Math.min(11, billable);
        int tier2 = Math.max(0, billable - 11);
        return tier1 * 5.0 + tier2 * 15.0;
    }
}
