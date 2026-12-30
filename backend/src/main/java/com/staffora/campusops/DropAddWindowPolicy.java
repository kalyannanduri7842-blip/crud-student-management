package com.staffora.campusops;

public final class DropAddWindowPolicy {
    public String classifyPeriod(int daysSinceTermStart) {
        if (daysSinceTermStart < 0) return "PRE_ENROLLMENT";
        if (daysSinceTermStart <= 14) return "OPEN_DROP_ADD";
        if (daysSinceTermStart <= 45) return "WITHDRAW_W_GRADE";
        return "LOCKED";
    }
}
