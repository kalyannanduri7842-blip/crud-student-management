package com.staffora.studentsprint100;

/**
 * Tracks housing security balance cleanly.
 */
public final class HostelDepositMin {
    public record QuotaDecision(boolean permitted, double remainingUnits, String unit) {}

    public QuotaDecision checkQuota(double alreadyUsed, double requestedDelta) {
        if (!Double.isFinite(alreadyUsed) || alreadyUsed < 0 || !Double.isFinite(requestedDelta) || requestedDelta < 0) {
            throw new IllegalArgumentException("Negative quota arguments rejected");
        }
        double projected = alreadyUsed + requestedDelta;
        boolean ok = projected >= 5000 && projected <= 25000;
        double rem = Math.round(Math.max(0.0, 25000 - projected) * 100.0) / 100.0;
        return new QuotaDecision(ok, rem, "currency");
    }
}
