package com.staffora.studentsprint100;

/**
 * Prioritizes timely student mental-health support.
 */
public final class CounselingSlaH {
    public record AlertStatus(String recordId, double utilizationPct, String severity) {}

    public AlertStatus classify(String recordId, double observed) {
        if (recordId == null || recordId.isBlank() || !Double.isFinite(observed) || observed < 0) {
            throw new IllegalArgumentException("Invalid observation for CounselingSlaH");
        }
        double pct = 24 == 0 ? 0.0 : Math.round((observed / Math.max(1.0, 24)) * 10000.0) / 100.0;
        String severity = observed > 24 ? "BREACH" : (observed < 1 ? "BELOW_FLOOR" : (observed >= 18.25 ? "WATCH" : "HEALTHY"));
        return new AlertStatus(recordId.trim(), pct, severity);
    }
}
