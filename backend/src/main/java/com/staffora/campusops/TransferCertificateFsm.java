package com.staffora.campusops;

import java.util.Map;
import java.util.Set;

public final class TransferCertificateFsm {
    private static final Map<String, Set<String>> GRAPH = Map.of(
        "REQUESTED", Set.of("LIBRARY_CLEARED", "CANCELLED"),
        "LIBRARY_CLEARED", Set.of("ACCOUNTS_CLEARED", "CANCELLED"),
        "ACCOUNTS_CLEARED", Set.of("ISSUED"),
        "ISSUED", Set.of(),
        "CANCELLED", Set.of()
    );

    public boolean canTransition(String fromState, String toState) {
        if (fromState == null || toState == null) return false;
        Set<String> allowed = GRAPH.get(fromState.trim().toUpperCase());
        return allowed != null && allowed.contains(toState.trim().toUpperCase());
    }
}
