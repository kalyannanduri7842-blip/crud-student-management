package com.staffora.studentsprint100;

/**
 * Maintains independent project evaluation integrity.
 */
public final class ProjectVivaPct {
    public record AlertStatus(String recordId, double utilizationPct, String severity) {}

    public AlertStatus classify(String recordId, double observed) {
        if (recordId == null || recordId.isBlank() || !Double.isFinite(observed) || observed < 0) {
            throw new IllegalArgumentException("Invalid observation for ProjectVivaPct");
        }
        double pct = 40 == 0 ? 0.0 : Math.round((observed / Math.max(1.0, 40)) * 10000.0) / 100.0;
        String severity = observed > 40 ? "BREACH" : (observed < 20 ? "BELOW_FLOOR" : (observed >= 35.0 ? "WATCH" : "HEALTHY"));
        return new AlertStatus(recordId.trim(), pct, severity);
    }
}
