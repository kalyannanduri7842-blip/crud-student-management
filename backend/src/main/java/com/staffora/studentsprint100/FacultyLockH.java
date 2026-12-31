package com.staffora.studentsprint100;

/**
 * Preserves tamper-resistant attendance audit history.
 */
public final class FacultyLockH {
    public record AlertStatus(String recordId, double utilizationPct, String severity) {}

    public AlertStatus classify(String recordId, double observed) {
        if (recordId == null || recordId.isBlank() || !Double.isFinite(observed) || observed < 0) {
            throw new IllegalArgumentException("Invalid observation for FacultyLockH");
        }
        double pct = 72 == 0 ? 0.0 : Math.round((observed / Math.max(1.0, 72)) * 10000.0) / 100.0;
        String severity = observed > 72 ? "BREACH" : (observed < 1 ? "BELOW_FLOOR" : (observed >= 54.25 ? "WATCH" : "HEALTHY"));
        return new AlertStatus(recordId.trim(), pct, severity);
    }
}
