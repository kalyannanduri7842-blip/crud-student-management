package com.staffora.studentsprint100;

/**
 * Supports scribe/medical seating accommodations.
 */
public final class SeatingBufferPct {
    public record AlertStatus(String recordId, double utilizationPct, String severity) {}

    public AlertStatus classify(String recordId, double observed) {
        if (recordId == null || recordId.isBlank() || !Double.isFinite(observed) || observed < 0) {
            throw new IllegalArgumentException("Invalid observation for SeatingBufferPct");
        }
        double pct = 25 == 0 ? 0.0 : Math.round((observed / Math.max(1.0, 25)) * 10000.0) / 100.0;
        String severity = observed > 25 ? "BREACH" : (observed < 5 ? "BELOW_FLOOR" : (observed >= 20.0 ? "WATCH" : "HEALTHY"));
        return new AlertStatus(recordId.trim(), pct, severity);
    }
}
