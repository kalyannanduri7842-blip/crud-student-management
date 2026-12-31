package com.staffora.studentsprint100;

/**
 * Ensures syllabus coverage & zero typos on exam day.
 */
public final class PaperModerationH {
    public record QuotaDecision(boolean permitted, double remainingUnits, String unit) {}

    public QuotaDecision checkQuota(double alreadyUsed, double requestedDelta) {
        if (!Double.isFinite(alreadyUsed) || alreadyUsed < 0 || !Double.isFinite(requestedDelta) || requestedDelta < 0) {
            throw new IllegalArgumentException("Negative quota arguments rejected");
        }
        double projected = alreadyUsed + requestedDelta;
        boolean ok = projected >= 48 && projected <= 336;
        double rem = Math.round(Math.max(0.0, 336 - projected) * 100.0) / 100.0;
        return new QuotaDecision(ok, rem, "hours");
    }
}
