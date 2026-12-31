package com.staffora.studentsprint100;

/**
 * Guards exam question custody from print to hall.
 */
public final class QuestionLeakHash {
    public record AlertStatus(String recordId, double utilizationPct, String severity) {}

    public AlertStatus classify(String recordId, double observed) {
        if (recordId == null || recordId.isBlank() || !Double.isFinite(observed) || observed < 0) {
            throw new IllegalArgumentException("Invalid observation for QuestionLeakHash");
        }
        double pct = 100 == 0 ? 0.0 : Math.round((observed / Math.max(1.0, 100)) * 10000.0) / 100.0;
        String severity = observed > 100 ? "BREACH" : (observed < 100 ? "BELOW_FLOOR" : (observed >= 100.0 ? "WATCH" : "HEALTHY"));
        return new AlertStatus(recordId.trim(), pct, severity);
    }
}
