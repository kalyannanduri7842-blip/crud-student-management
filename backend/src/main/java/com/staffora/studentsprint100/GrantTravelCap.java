package com.staffora.studentsprint100;

/**
 * Distributes departmental research funds equitably.
 */
public final class GrantTravelCap {
    public record AlertStatus(String recordId, double utilizationPct, String severity) {}

    public AlertStatus classify(String recordId, double observed) {
        if (recordId == null || recordId.isBlank() || !Double.isFinite(observed) || observed < 0) {
            throw new IllegalArgumentException("Invalid observation for GrantTravelCap");
        }
        double pct = 30000 == 0 ? 0.0 : Math.round((observed / Math.max(1.0, 30000)) * 10000.0) / 100.0;
        String severity = observed > 30000 ? "BREACH" : (observed < 0 ? "BELOW_FLOOR" : (observed >= 22500.0 ? "WATCH" : "HEALTHY"));
        return new AlertStatus(recordId.trim(), pct, severity);
    }
}
