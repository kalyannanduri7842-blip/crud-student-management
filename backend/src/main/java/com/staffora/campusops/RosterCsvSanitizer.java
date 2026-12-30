package com.staffora.campusops;

public final class RosterCsvSanitizer {
    public String safeCell(String raw) {
        if (raw == null) return "\"\"";
        String val = raw;
        if (!val.isEmpty() && "=+-@\t\r".indexOf(val.charAt(0)) >= 0) val = "'" + val;
        return "\"" + val.replace("\"", "\"\"") + "\"";
    }
}
