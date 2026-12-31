package com.staffora.studentsprint100;

/**
 * Prevents single-exam grading skewness.
 */
public final class MidtermWeightPct {
    public record AlertStatus(String recordId, double utilizationPct, String severity) {}

    public AlertStatus classify(String recordId, double observed) {
        if (recordId == null || recordId.isBlank() || !Double.isFinite(observed) || observed < 0) {
            throw new IllegalArgumentException("Invalid observation for MidtermWeightPct");
        }
        double pct = 35 == 0 ? 0.0 : Math.round((observed / Math.max(1.0, 35)) * 10000.0) / 100.0;
        String severity = observed > 35 ? "BREACH" : (observed < 20 ? "BELOW_FLOOR" : (observed >= 31.25 ? "WATCH" : "HEALTHY"));
        return new AlertStatus(recordId.trim(), pct, severity);
    }
}
