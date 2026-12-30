package com.staffora.campusops;

import java.util.List;

public final class CourseEvaluationSummary {
    public record EvalMetrics(double avgRating, double responseRatePct) {}

    public EvalMetrics summarize(List<Integer> scores, int enrolledStudents) {
        if (enrolledStudents <= 0) return new EvalMetrics(0.0, 0.0);
        if (scores == null || scores.isEmpty()) return new EvalMetrics(0.0, 0.0);
        int sum = 0;
        for (int s : scores) {
            if (s < 1 || s > 5) throw new IllegalArgumentException("Rating must be 1..5");
            sum += s;
        }
        double avg = Math.round(((double) sum / scores.size()) * 100.0) / 100.0;
        double rate = Math.round(((double) scores.size() / enrolledStudents) * 10000.0) / 100.0;
        return new EvalMetrics(avg, Math.min(100.0, rate));
    }
}
