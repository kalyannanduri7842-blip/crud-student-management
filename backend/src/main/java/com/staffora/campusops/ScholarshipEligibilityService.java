package com.staffora.campusops;

public final class ScholarshipEligibilityService {
    public int waiverPct(double cgpa, double householdIncome) {
        if (cgpa < 0 || cgpa > 10 || householdIncome < 0) {
            throw new IllegalArgumentException("Invalid scholarship inputs");
        }
        if (cgpa >= 9.0 && householdIncome <= 500000.0) return 100;
        if (cgpa >= 8.2 && householdIncome <= 800000.0) return 50;
        if (cgpa >= 8.5) return 25;
        return 0;
    }
}
