package com.staffora.campusops;

import java.util.ArrayList;
import java.util.List;

public final class ExamSeatingInterleaver {
    public List<String> interleave(List<String> cohortA, List<String> cohortB) {
        int aLen = cohortA == null ? 0 : cohortA.size();
        int bLen = cohortB == null ? 0 : cohortB.size();
        List<String> arranged = new ArrayList<>(aLen + bLen);
        int max = Math.max(aLen, bLen);
        for (int i = 0; i < max; i++) {
            if (i < aLen) arranged.add(cohortA.get(i));
            if (i < bLen) arranged.add(cohortB.get(i));
        }
        return arranged;
    }
}
