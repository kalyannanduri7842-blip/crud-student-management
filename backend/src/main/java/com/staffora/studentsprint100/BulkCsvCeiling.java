package com.staffora.studentsprint100;

/**
 * Prevents unconstrained student PII spreadsheet dumps.
 */
public final class BulkCsvCeiling {
    public record AlertStatus(String recordId, double utilizationPct, String severity) {}

    public AlertStatus classify(String recordId, double observed) {
        if (recordId == null || recordId.isBlank() || !Double.isFinite(observed) || observed < 0) {
            throw new IllegalArgumentException("Invalid observation for BulkCsvCeiling");
        }
        double pct = 2000 == 0 ? 0.0 : Math.round((observed / Math.max(1.0, 2000)) * 10000.0) / 100.0;
        String severity = observed > 2000 ? "BREACH" : (observed < 1 ? "BELOW_FLOOR" : (observed >= 1500.25 ? "WATCH" : "HEALTHY"));
        return new AlertStatus(recordId.trim(), pct, severity);
    }
}
