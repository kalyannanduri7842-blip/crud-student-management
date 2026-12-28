package com.staffora.controller;

import com.staffora.domain.enums.EmploymentStatus;
import com.staffora.dto.ApiResponse;
import com.staffora.dto.EmployeeDtos.*;
import com.staffora.security.StafforaUserDetails;
import com.staffora.service.EmployeeService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.data.domain.Page;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/employees")
public class EmployeeController {

    private final EmployeeService employeeService;

    public EmployeeController(EmployeeService employeeService) {
        this.employeeService = employeeService;
    }

    @GetMapping("/me")
    public ApiResponse<EmployeeResponse> getOwnProfile(@AuthenticationPrincipal StafforaUserDetails principal) {
        return ApiResponse.ok("Own employee profile", employeeService.getOwnProfile(principal.getUserId()));
    }

    @PutMapping("/me")
    public ApiResponse<EmployeeResponse> updateOwnProfile(
        @AuthenticationPrincipal StafforaUserDetails principal,
        @Valid @RequestBody UpdateOwnProfileRequest request
    ) {
        return ApiResponse.ok("Profile updated", employeeService.updateOwnProfile(principal.getUserId(), request));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Page<EmployeeResponse>> searchEmployees(
        @RequestParam(required = false) String q,
        @RequestParam(required = false) Long departmentId,
        @RequestParam(required = false) String designation,
        @RequestParam(required = false) EmploymentStatus status,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size
    ) {
        return ApiResponse.ok("Employees loaded", employeeService.search(q, departmentId, designation, status, page, size));
    }

    @GetMapping("/directory")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<EmployeeResponse>> directory() {
        return ApiResponse.ok("Employee directory loaded", employeeService.listAllDirectory());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<EmployeeResponse> getEmployee(@PathVariable Long id) {
        return ApiResponse.ok("Employee profile", employeeService.getById(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<EmployeeResponse> createEmployee(
        @AuthenticationPrincipal StafforaUserDetails principal,
        @Valid @RequestBody CreateEmployeeRequest request
    ) {
        return ApiResponse.ok("Employee created successfully", employeeService.create(principal.getUserId(), request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<EmployeeResponse> updateEmployee(
        @AuthenticationPrincipal StafforaUserDetails principal,
        @PathVariable Long id,
        @Valid @RequestBody UpdateEmployeeRequest request
    ) {
        return ApiResponse.ok("Employee updated successfully", employeeService.update(principal.getUserId(), id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Map<String, Object>> deleteOrDeactivate(
        @AuthenticationPrincipal StafforaUserDetails principal,
        @PathVariable Long id,
        @RequestParam(defaultValue = "false") boolean permanent
    ) {
        employeeService.deleteOrDeactivate(principal.getUserId(), id, permanent);
        return ApiResponse.ok(permanent ? "Employee deleted" : "Employee deactivated", Map.of("id", id, "permanent", permanent));
    }
}
