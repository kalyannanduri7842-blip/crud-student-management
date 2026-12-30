package com.staffora.campusops;

public final class ReevaluationRefundPolicy {
    public boolean isFeeRefundable(double originalMarks, double revisedMarks) {
        if (originalMarks < 0 || revisedMarks < 0) throw new IllegalArgumentException("Marks cannot be negative");
        return (revisedMarks - originalMarks) >= 5.0;
    }
}
