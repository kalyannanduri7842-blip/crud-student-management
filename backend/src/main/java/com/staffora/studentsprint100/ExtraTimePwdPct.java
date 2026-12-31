package com.staffora.studentsprint100;

/**
 * Enforces inclusive accessible exam accommodations.
 */
public final class ExtraTimePwdPct {
    public record AlertStatus(String recordId, double utilizationPct, String severity) {}

    public AlertStatus classify(String recordId, double observed) {
        if (recordId == null || recordId.isBlank() || !Double.isFinite(observed) || observed < 0) {
            throw new IllegalArgumentException("Invalid observation for ExtraTimePwdPct");
        }
        double pct = 50 == 0 ? 0.0 : Math.round((observed / Math.max(1.0, 50)) * 10000.0) / 100.0;
        String severity = observed > 50 ? "BREACH" : (observed < 33 ? "BELOW_FLOOR" : (observed >= 45.75 ? "WATCH" : "HEALTHY"));
        return new AlertStatus(recordId.trim(), pct, severity);
    }
}
