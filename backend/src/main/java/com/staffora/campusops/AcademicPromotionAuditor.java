package com.staffora.campusops;

public final class AcademicPromotionAuditor {
    public boolean canPromoteNextYear(int earnedCredits, int minRequiredCredits, int activeBacklogs) {
        if (earnedCredits < 0 || minRequiredCredits <= 0 || activeBacklogs < 0) return false;
        return earnedCredits >= minRequiredCredits && activeBacklogs <= 2;
    }
}
