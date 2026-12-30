package com.staffora.campusops;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public final class PrerequisiteGate {
    public List<String> missingPrerequisites(List<String> requiredCodes, List<String> passedCodes) {
        if (requiredCodes == null || requiredCodes.isEmpty()) return List.of();
        Set<String> passed = new HashSet<>();
        if (passedCodes != null) {
            for (String p : passedCodes) passed.add(p.trim().toUpperCase());
        }
        List<String> missing = new ArrayList<>();
        for (String req : requiredCodes) {
            String code = req.trim().toUpperCase();
            if (!passed.contains(code)) missing.add(code);
        }
        return List.copyOf(missing);
    }
}
