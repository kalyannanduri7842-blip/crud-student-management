package com.staffora.campusops;

public final class HostelCurfewPolicy {
    public String assess(int minutesPastCurfew, int monthlyStrikes, boolean approvedPass) {
        if (approvedPass || minutesPastCurfew <= 10) return "EXCUSED";
        int updated = monthlyStrikes + 1;
        return updated >= 3 ? "WARDEN_GUARDIAN_ALERT" : "RECORDED_STRIKE";
    }
}
