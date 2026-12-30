package com.staffora.campusops;

import java.util.List;

public final class TimetableClashDetector {
    public record ClassMeeting(String dayCode, int startMin, int endMin) {}

    public boolean hasClash(List<ClassMeeting> enrolled, ClassMeeting candidate) {
        if (candidate.endMin() <= candidate.startMin()) throw new IllegalArgumentException("Invalid slot");
        if (enrolled == null) return false;
        for (ClassMeeting m : enrolled) {
            if (m.dayCode().equalsIgnoreCase(candidate.dayCode())
                && candidate.startMin() < m.endMin() && m.startMin() < candidate.endMin()) {
                return true;
            }
        }
        return false;
    }
}
