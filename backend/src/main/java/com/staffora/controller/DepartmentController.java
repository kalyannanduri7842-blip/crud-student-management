package com.staffora.controller;

import com.staffora.dto.ApiResponse;
import com.staffora.dto.DepartmentDtos.*;
import com.staffora.security.StafforaUserDetails;
import com.staffora.service.DepartmentService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/departments")
public class DepartmentController {

    private final DepartmentService departmentService;

    public DepartmentController(DepartmentService departmentService) {
        this.departmentService = departmentService;
    }

    @GetMapping
    public ApiResponse<List<DepartmentResponse>> listAll() {
        return ApiResponse.ok("Departments loaded", departmentService.listAll());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<DepartmentResponse> create(
        @AuthenticationPrincipal StafforaUserDetails principal,
        @Valid @RequestBody DepartmentRequest request
    ) {
        return ApiResponse.ok("Department created", departmentService.create(principal.getUserId(), request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<DepartmentResponse> update(
        @AuthenticationPrincipal StafforaUserDetails principal,
        @PathVariable Long id,
        @Valid @RequestBody DepartmentRequest request
    ) {
        return ApiResponse.ok("Department updated", departmentService.update(principal.getUserId(), id, request));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<DepartmentResponse> toggleStatus(
        @AuthenticationPrincipal StafforaUserDetails principal,
        @PathVariable Long id,
        @RequestParam boolean active
    ) {
        return ApiResponse.ok("Department status updated", departmentService.toggleStatus(principal.getUserId(), id, active));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Map<String, Long>> delete(
        @AuthenticationPrincipal StafforaUserDetails principal,
        @PathVariable Long id
    ) {
        departmentService.delete(principal.getUserId(), id);
        return ApiResponse.ok("Department deleted", Map.of("id", id));
    }
}
