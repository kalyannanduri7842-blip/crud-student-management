package com.staffora.campusops;

public final class LateSubmissionScorer {
    public double applyPenalty(double rawScore, int daysLate) {
        if (rawScore < 0 || rawScore > 100 || daysLate < 0) {
            throw new IllegalArgumentException("Invalid score or daysLate");
        }
        if (daysLate == 0) return rawScore;
        if (daysLate > 5) return 0.0;
        double factor = 1.0 - (daysLate * 0.10);
        return Math.round(rawScore * factor * 100.0) / 100.0;
    }
}
