package com.staffora.campusops;

import java.util.Arrays;

public final class TuitionInstallmentSplitter {
    public int[] splitCents(int totalCents, int parts) {
        if (totalCents < 0 || parts <= 0 || parts > 12) throw new IllegalArgumentException("Invalid split args");
        int base = totalCents / parts;
        int rem = totalCents % parts;
        int[] plan = new int[parts];
        Arrays.fill(plan, base);
        for (int i = 0; i < rem; i++) plan[i] += 1;
        return plan;
    }
}
