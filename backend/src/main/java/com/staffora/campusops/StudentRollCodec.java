package com.staffora.campusops;

public final class StudentRollCodec {
    public String formatRoll(int admitYear, int seq) {
        if (admitYear < 2000 || admitYear > 2099 || seq < 1 || seq > 99999) {
            throw new IllegalArgumentException("Invalid admitYear or seq");
        }
        String digits = String.format("%04d%05d", admitYear, seq);
        return String.format("STU-%04d-%05d-%c", admitYear, seq, checkChar(digits));
    }

    public boolean verifyRoll(String roll) {
        if (roll == null) return false;
        String norm = roll.trim().toUpperCase();
        if (!norm.matches("^STU-\\d{4}-\\d{5}-[0-9X]$")) return false;
        return checkChar(norm.substring(4, 8) + norm.substring(9, 14)) == norm.charAt(15);
    }

    private char checkChar(String nineDigits) {
        int sum = 0;
        for (int i = 0; i < nineDigits.length(); i++) sum += (nineDigits.charAt(i) - '0') * (10 - i);
        int rem = sum % 11;
        return rem == 10 ? 'X' : (char) ('0' + rem);
    }
}
