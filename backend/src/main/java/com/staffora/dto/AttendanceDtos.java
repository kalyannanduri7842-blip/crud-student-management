package com.staffora.dto;

import com.staffora.domain.enums.AttendanceStatus;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

public class AttendanceDtos {

    public record AttendanceRecordResponse(
        Long id,
        Long employeeId,
        String employeeCode,
        String employeeName,
        String departmentName,
        String designation,
        LocalDate attendanceDate,
        Instant checkInTime,
        Instant checkOutTime,
        BigDecimal workingHours,
        AttendanceStatus status,
        String remarks
    ) {}

    public record AttendanceSummaryResponse(
        LocalDate date,
        long totalEmployees,
        long presentCount,
        long lateCount,
        long absentCount,
        BigDecimal averageWorkingHours
    ) {}

    public record AttendanceCheckRequest(String remarks) {}
}
