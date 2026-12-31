package com.staffora.studentsprint100;

/**
 * Verifies accredited industry practicum duration.
 */
public final class InternHoursMin {
    public record AlertStatus(String recordId, double utilizationPct, String severity) {}

    public AlertStatus classify(String recordId, double observed) {
        if (recordId == null || recordId.isBlank() || !Double.isFinite(observed) || observed < 0) {
            throw new IllegalArgumentException("Invalid observation for InternHoursMin");
        }
        double pct = 1200 == 0 ? 0.0 : Math.round((observed / Math.max(1.0, 1200)) * 10000.0) / 100.0;
        String severity = observed > 1200 ? "BREACH" : (observed < 240 ? "BELOW_FLOOR" : (observed >= 960.0 ? "WATCH" : "HEALTHY"));
        return new AlertStatus(recordId.trim(), pct, severity);
    }
}
