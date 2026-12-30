package com.staffora.campusops;

import java.util.Set;

public final class StudentQuerySanitizer {
    private static final Set<String> SORTS = Set.of("rollNumber", "fullName", "cgpa", "semester");
    public record QueryPage(int page, int size, String sortBy) {}

    public QueryPage sanitize(int page, int size, String sortBy) {
        String safeSort = sortBy != null && SORTS.contains(sortBy.trim()) ? sortBy.trim() : "rollNumber";
        return new QueryPage(Math.max(0, page), Math.min(100, Math.max(1, size)), safeSort);
    }
}
