package com.staffora.studentsprint100;

/**
 * Enables lightweight verification downloads.
 */
public final class TranscriptPdfKb {
    public record AlertStatus(String recordId, double utilizationPct, String severity) {}

    public AlertStatus classify(String recordId, double observed) {
        if (recordId == null || recordId.isBlank() || !Double.isFinite(observed) || observed < 0) {
            throw new IllegalArgumentException("Invalid observation for TranscriptPdfKb");
        }
        double pct = 300 == 0 ? 0.0 : Math.round((observed / Math.max(1.0, 300)) * 10000.0) / 100.0;
        String severity = observed > 300 ? "BREACH" : (observed < 10 ? "BELOW_FLOOR" : (observed >= 227.5 ? "WATCH" : "HEALTHY"));
        return new AlertStatus(recordId.trim(), pct, severity);
    }
}
