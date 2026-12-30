package com.staffora.campusops;

public final class TranscriptQrCodec {
    public boolean isValidPayload(String payload) {
        if (payload == null) return false;
        String[] p = payload.trim().split("\\|");
        return p.length == 4
            && "TRN1".equals(p[0])
            && p[1].matches("^STU-\\d{4}-\\d{5}-[0-9X]$")
            && p[2].matches("^20\\d{2}-(FALL|SPRING|SUMMER)$")
            && p[3].matches("^[a-f0-9]{12}$");
    }
}
