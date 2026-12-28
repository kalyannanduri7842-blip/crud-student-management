package com.staffora.controller;

import com.staffora.domain.enums.AttendanceStatus;
import com.staffora.dto.ApiResponse;
import com.staffora.dto.AttendanceDtos.*;
import com.staffora.security.StafforaUserDetails;
import com.staffora.service.AttendanceService;
import java.time.LocalDate;
import java.util.List;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/attendance")
public class AttendanceController {

    private final AttendanceService attendanceService;

    public AttendanceController(AttendanceService attendanceService) {
        this.attendanceService = attendanceService;
    }

    @PostMapping("/check-in")
    public ApiResponse<AttendanceRecordResponse> checkIn(
        @AuthenticationPrincipal StafforaUserDetails principal,
        @RequestBody(required = false) AttendanceCheckRequest body
    ) {
        String remarks = body != null ? body.remarks() : null;
        return ApiResponse.ok("Checked in successfully", attendanceService.checkIn(principal.getUserId(), remarks));
    }

    @PostMapping("/check-out")
    public ApiResponse<AttendanceRecordResponse> checkOut(
        @AuthenticationPrincipal StafforaUserDetails principal,
        @RequestBody(required = false) AttendanceCheckRequest body
    ) {
        String remarks = body != null ? body.remarks() : null;
        return ApiResponse.ok("Checked out successfully", attendanceService.checkOut(principal.getUserId(), remarks));
    }

    @GetMapping("/my")
    public ApiResponse<List<AttendanceRecordResponse>> myAttendance(
        @AuthenticationPrincipal StafforaUserDetails principal,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate
    ) {
        return ApiResponse.ok("Attendance history loaded", attendanceService.getMyAttendance(principal.getUserId(), fromDate, toDate));
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<AttendanceRecordResponse>> allAttendance(
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
        @RequestParam(required = false) Long departmentId,
        @RequestParam(required = false) Long employeeId,
        @RequestParam(required = false) AttendanceStatus status,
        @RequestParam(required = false) String q
    ) {
        return ApiResponse.ok("Attendance records loaded",
            attendanceService.searchAll(date, fromDate, toDate, departmentId, employeeId, status, q));
    }

    @GetMapping("/report")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<AttendanceSummaryResponse> report(
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        return ApiResponse.ok("Attendance summary", attendanceService.getSummaryForDate(date));
    }
}
