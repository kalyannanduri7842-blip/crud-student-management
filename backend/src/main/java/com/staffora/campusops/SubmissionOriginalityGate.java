package com.staffora.campusops;

public final class SubmissionOriginalityGate {
    public String evaluateSimilarity(double similarityPct) {
        if (similarityPct < 0 || similarityPct > 100) throw new IllegalArgumentException("similarityPct must be 0..100");
        if (similarityPct > 30.0) return "HOLD_REVIEW";
        if (similarityPct >= 15.0) return "CITATION_CHECK";
        return "CLEAR";
    }
}
