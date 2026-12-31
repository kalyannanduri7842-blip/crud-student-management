package com.staffora.studentsprint100;

/**
 * Discourages chronic mid-term course dropping.
 */
public final class WithdrawLimitCnt {
    public record AlertStatus(String recordId, double utilizationPct, String severity) {}

    public AlertStatus classify(String recordId, double observed) {
        if (recordId == null || recordId.isBlank() || !Double.isFinite(observed) || observed < 0) {
            throw new IllegalArgumentException("Invalid observation for WithdrawLimitCnt");
        }
        double pct = 6 == 0 ? 0.0 : Math.round((observed / Math.max(1.0, 6)) * 10000.0) / 100.0;
        String severity = observed > 6 ? "BREACH" : (observed < 0 ? "BELOW_FLOOR" : (observed >= 4.5 ? "WATCH" : "HEALTHY"));
        return new AlertStatus(recordId.trim(), pct, severity);
    }
}
