package com.staffora.controller;

import com.staffora.domain.enums.LeaveStatus;
import com.staffora.dto.ApiResponse;
import com.staffora.dto.LeaveDtos.*;
import com.staffora.security.StafforaUserDetails;
import com.staffora.service.LeaveService;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/leaves")
public class LeaveController {

    private final LeaveService leaveService;

    public LeaveController(LeaveService leaveService) {
        this.leaveService = leaveService;
    }

    @GetMapping("/types")
    public ApiResponse<List<LeaveTypeResponse>> types() {
        return ApiResponse.ok("Leave types loaded", leaveService.getLeaveTypes());
    }

    @GetMapping("/balances/my")
    public ApiResponse<List<LeaveBalanceResponse>> myBalances(@AuthenticationPrincipal StafforaUserDetails principal) {
        return ApiResponse.ok("Leave balances loaded", leaveService.getMyBalances(principal.getUserId()));
    }

    @GetMapping("/balances/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<LeaveBalanceResponse>> allBalances(@RequestParam(required = false) Integer year) {
        return ApiResponse.ok("All employee leave balances loaded", leaveService.getAllBalances(year));
    }

    @PostMapping
    public ApiResponse<LeaveRequestResponse> applyLeave(
        @AuthenticationPrincipal StafforaUserDetails principal,
        @Valid @RequestBody ApplyLeaveRequest request
    ) {
        return ApiResponse.ok("Leave request submitted", leaveService.applyLeave(principal.getUserId(), request));
    }

    @GetMapping("/my")
    public ApiResponse<List<LeaveRequestResponse>> myLeaves(@AuthenticationPrincipal StafforaUserDetails principal) {
        return ApiResponse.ok("Leave history loaded", leaveService.getMyLeaves(principal.getUserId()));
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<LeaveRequestResponse>> allLeaves(
        @RequestParam(required = false) LeaveStatus status,
        @RequestParam(required = false) Long departmentId,
        @RequestParam(required = false) Long employeeId,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate
    ) {
        return ApiResponse.ok("All leave requests loaded", leaveService.searchAll(status, departmentId, employeeId, fromDate, toDate));
    }

    @PutMapping("/{id}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<LeaveRequestResponse> approve(
        @AuthenticationPrincipal StafforaUserDetails principal,
        @PathVariable Long id,
        @RequestBody(required = false) LeaveDecisionRequest body
    ) {
        return ApiResponse.ok("Leave approved", leaveService.approve(principal.getUserId(), id, body != null ? body.reason() : null));
    }

    @PutMapping("/{id}/reject")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<LeaveRequestResponse> reject(
        @AuthenticationPrincipal StafforaUserDetails principal,
        @PathVariable Long id,
        @RequestBody LeaveDecisionRequest body
    ) {
        return ApiResponse.ok("Leave rejected", leaveService.reject(principal.getUserId(), id, body != null ? body.reason() : null));
    }

    @PutMapping("/{id}/cancel")
    public ApiResponse<LeaveRequestResponse> cancel(
        @AuthenticationPrincipal StafforaUserDetails principal,
        @PathVariable Long id
    ) {
        return ApiResponse.ok("Leave request cancelled", leaveService.cancel(principal.getUserId(), id));
    }
}
