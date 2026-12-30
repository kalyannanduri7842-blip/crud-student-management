package com.staffora.campusops;

public final class CreditLoadGuard {
    public boolean isCreditLoadPermitted(int requestedCredits, double priorCgpa) {
        if (requestedCredits <= 0 || priorCgpa < 0 || priorCgpa > 10) return false;
        int cap = priorCgpa >= 8.0 ? 26 : (priorCgpa >= 6.0 ? 22 : 18);
        return requestedCredits <= cap;
    }
}
