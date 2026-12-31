package com.staffora.studentsprint100;

/**
 * Credits verified away-from-campus meal days.
 */
public final class MessRebateDays {
    public record AlertStatus(String recordId, double utilizationPct, String severity) {}

    public AlertStatus classify(String recordId, double observed) {
        if (recordId == null || recordId.isBlank() || !Double.isFinite(observed) || observed < 0) {
            throw new IllegalArgumentException("Invalid observation for MessRebateDays");
        }
        double pct = 90 == 0 ? 0.0 : Math.round((observed / Math.max(1.0, 90)) * 10000.0) / 100.0;
        String severity = observed > 90 ? "BREACH" : (observed < 4 ? "BELOW_FLOOR" : (observed >= 68.5 ? "WATCH" : "HEALTHY"));
        return new AlertStatus(recordId.trim(), pct, severity);
    }
}
