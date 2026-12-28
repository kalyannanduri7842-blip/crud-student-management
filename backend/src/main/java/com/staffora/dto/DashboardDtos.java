package com.staffora.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public class DashboardDtos {

    public record AttendanceTrendPoint(
        String date,
        long present,
        long late,
        long absent
    ) {}

    public record DepartmentCountPoint(
        Long departmentId,
        String departmentName,
        long employeeCount
    ) {}

    public record AdminDashboardResponse(
        long totalEmployees,
        long activeEmployees,
        long employeesOnLeave,
        long presentToday,
        long lateToday,
        long absentToday,
        long pendingLeaveRequests,
        List<AttendanceTrendPoint> attendanceTrend,
        List<DepartmentCountPoint> departmentCounts,
        List<EmployeeDtos.EmployeeResponse> recentEmployees,
        List<LeaveDtos.LeaveRequestResponse> recentLeaveRequests,
        List<AttendanceDtos.AttendanceRecordResponse> todayAttendance
    ) {}

    public record EmployeeDashboardResponse(
        EmployeeDtos.EmployeeResponse profile,
        AttendanceDtos.AttendanceRecordResponse todayAttendance,
        long monthPresentDays,
        long monthLateDays,
        BigDecimal monthWorkingHours,
        long pendingLeaveCount,
        List<LeaveDtos.LeaveBalanceResponse> leaveBalances,
        List<LeaveDtos.LeaveRequestResponse> recentLeaveRequests,
        List<NotificationResponse> recentNotifications
    ) {}

    public record NotificationResponse(
        Long id,
        String title,
        String message,
        String category,
        String targetRoute,
        boolean read,
        Instant readAt,
        Instant createdAt
    ) {}

    public record AnnouncementRequest(
        @NotBlank(message = "Title is required") @Size(max = 160) String title,
        @NotBlank(message = "Message is required") @Size(max = 500) String message
    ) {}

    public record AuditLogResponse(
        Long id,
        String actorEmail,
        String action,
        String entityType,
        String entityId,
        String details,
        Instant createdAt
    ) {}

    public record DepartmentReportRow(
        Long departmentId,
        String code,
        String name,
        String managerName,
        boolean active,
        long totalEmployees,
        long activeEmployees,
        BigDecimal averageSalary
    ) {}

    public record LeaveSummaryReportRow(
        String employeeCode,
        String employeeName,
        String departmentName,
        long totalRequests,
        long approvedRequests,
        long pendingRequests,
        long rejectedRequests,
        long approvedDays
    ) {}

    public record MonthlyAttendanceSummaryRow(
        String employeeCode,
        String employeeName,
        String departmentName,
        long presentDays,
        long lateDays,
        BigDecimal totalWorkingHours,
        LocalDate lastAttendanceDate
    ) {}
}
