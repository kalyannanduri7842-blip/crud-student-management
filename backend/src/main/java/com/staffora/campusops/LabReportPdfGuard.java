package com.staffora.campusops;

public final class LabReportPdfGuard {
    public boolean isValidPdf(byte[] header, long sizeBytes) {
        if (header == null || header.length < 5 || sizeBytes <= 0 || sizeBytes > 5L * 1024L * 1024L) {
            return false;
        }
        return header[0] == '%' && header[1] == 'P' && header[2] == 'D' && header[3] == 'F' && header[4] == '-';
    }
}
