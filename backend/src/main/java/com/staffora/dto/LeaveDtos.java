package com.staffora.dto;

import com.staffora.domain.enums.LeaveStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.time.LocalDate;

public class LeaveDtos {

    public record ApplyLeaveRequest(
        @NotNull(message = "Leave type is required") Long leaveTypeId,
        @NotNull(message = "Start date is required") LocalDate startDate,
        @NotNull(message = "End date is required") LocalDate endDate,
        @NotBlank(message = "Reason is required") @Size(max = 500) String reason
    ) {}

    public record LeaveDecisionRequest(
        String reason
    ) {}

    public record LeaveTypeResponse(
        Long id,
        String code,
        String name,
        int defaultAnnualDays,
        String description
    ) {}

    public record LeaveBalanceResponse(
        Long id,
        Long employeeId,
        String employeeCode,
        String employeeName,
        String departmentName,
        Long leaveTypeId,
        String leaveTypeCode,
        String leaveTypeName,
        int leaveYear,
        int allocatedDays,
        int usedDays,
        int remainingDays
    ) {}

    public record LeaveRequestResponse(
        Long id,
        Long employeeId,
        String employeeCode,
        String employeeName,
        String departmentName,
        String designation,
        Long leaveTypeId,
        String leaveTypeName,
        LocalDate startDate,
        LocalDate endDate,
        int totalDays,
        String reason,
        LeaveStatus status,
        String decisionReason,
        String reviewedByName,
        Instant reviewedAt,
        Instant createdAt
    ) {}
}
