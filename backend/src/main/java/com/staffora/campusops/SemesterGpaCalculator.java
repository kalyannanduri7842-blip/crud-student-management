package com.staffora.campusops;

import java.util.List;

public final class SemesterGpaCalculator {
    public record CourseGrade(int credits, double gradePoints) {}
    public record GpaReport(double gpa, int totalCredits, String standing) {}

    public GpaReport compute(List<CourseGrade> grades) {
        if (grades == null || grades.isEmpty()) return new GpaReport(0.0, 0, "UNGRADED");
        int totalCredits = 0;
        double weighted = 0.0;
        for (CourseGrade g : grades) {
            if (g.credits() <= 0 || g.gradePoints() < 0 || g.gradePoints() > 10.0) {
                throw new IllegalArgumentException("Invalid course credit or grade point");
            }
            totalCredits += g.credits();
            weighted += g.credits() * g.gradePoints();
        }
        double gpa = Math.round((weighted / totalCredits) * 100.0) / 100.0;
        String standing = gpa >= 8.5 ? "DEANS_LIST" : gpa >= 6.0 ? "GOOD_STANDING" : "ACADEMIC_WARNING";
        return new GpaReport(gpa, totalCredits, standing);
    }
}
