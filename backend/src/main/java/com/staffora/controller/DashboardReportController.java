package com.staffora.controller;

import com.staffora.domain.entity.User;
import com.staffora.dto.ApiResponse;
import com.staffora.dto.DashboardDtos.*;
import com.staffora.repository.UserRepository;
import com.staffora.security.StafforaUserDetails;
import com.staffora.service.AuditService;
import com.staffora.service.DashboardAndReportService;
import com.staffora.service.NotificationService;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class DashboardReportController {

    private final DashboardAndReportService dashboardAndReportService;
    private final NotificationService notificationService;
    private final AuditService auditService;
    private final UserRepository userRepository;

    public DashboardReportController(
        DashboardAndReportService dashboardAndReportService,
        NotificationService notificationService,
        AuditService auditService,
        UserRepository userRepository
    ) {
        this.dashboardAndReportService = dashboardAndReportService;
        this.notificationService = notificationService;
        this.auditService = auditService;
        this.userRepository = userRepository;
    }

    @GetMapping("/dashboard/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<AdminDashboardResponse> adminDashboard() {
        return ApiResponse.ok("Admin dashboard loaded", dashboardAndReportService.getAdminDashboard());
    }

    @GetMapping("/dashboard/employee")
    public ApiResponse<EmployeeDashboardResponse> employeeDashboard(@AuthenticationPrincipal StafforaUserDetails principal) {
        return ApiResponse.ok("Employee dashboard loaded", dashboardAndReportService.getEmployeeDashboard(principal.getUserId()));
    }

    @GetMapping("/reports/monthly-attendance")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<MonthlyAttendanceSummaryRow>> monthlyAttendanceReport(
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
        @RequestParam(required = false) Long departmentId,
        @RequestParam(required = false) Long employeeId
    ) {
        return ApiResponse.ok("Monthly attendance report",
            dashboardAndReportService.getMonthlyAttendanceReport(fromDate, toDate, departmentId, employeeId));
    }

    @GetMapping("/reports/departments")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<DepartmentReportRow>> departmentReport() {
        return ApiResponse.ok("Department report", dashboardAndReportService.getDepartmentReport());
    }

    @GetMapping("/reports/leave-summary")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<LeaveSummaryReportRow>> leaveSummaryReport(
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
        @RequestParam(required = false) Long departmentId,
        @RequestParam(required = false) Long employeeId
    ) {
        return ApiResponse.ok("Leave summary report",
            dashboardAndReportService.getLeaveSummaryReport(fromDate, toDate, departmentId, employeeId));
    }

    @PostMapping("/settings/announcement")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Map<String, Integer>> broadcastAnnouncement(
        @AuthenticationPrincipal StafforaUserDetails principal,
        @Valid @RequestBody AnnouncementRequest request
    ) {
        int recipients = notificationService.broadcastAnnouncement(request.title().trim(), request.message().trim());
        User actor = userRepository.findById(principal.getUserId()).orElse(null);
        auditService.log(actor, "BROADCAST_ANNOUNCEMENT", "NOTIFICATION", "ALL_EMPLOYEES",
            "Sent announcement \"" + request.title().trim() + "\" to " + recipients + " employees");
        return ApiResponse.ok("Announcement sent to " + recipients + " active employees", Map.of("recipients", recipients));
    }

    @GetMapping("/settings/audit-logs")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<AuditLogResponse>> auditLogs() {
        return ApiResponse.ok("Audit logs loaded", auditService.getRecentLogs());
    }
}
