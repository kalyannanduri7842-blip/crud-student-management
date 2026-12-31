package com.staffora.studentsprint100;

/**
 * Supports broad cross-faculty curriculum flexibility.
 */
public final class CrossDeptElec {
    public record AlertStatus(String recordId, double utilizationPct, String severity) {}

    public AlertStatus classify(String recordId, double observed) {
        if (recordId == null || recordId.isBlank() || !Double.isFinite(observed) || observed < 0) {
            throw new IllegalArgumentException("Invalid observation for CrossDeptElec");
        }
        double pct = 4 == 0 ? 0.0 : Math.round((observed / Math.max(1.0, 4)) * 10000.0) / 100.0;
        String severity = observed > 4 ? "BREACH" : (observed < 1 ? "BELOW_FLOOR" : (observed >= 3.25 ? "WATCH" : "HEALTHY"));
        return new AlertStatus(recordId.trim(), pct, severity);
    }
}
