package com.staffora.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.Instant;

public class DepartmentDtos {

    public record DepartmentRequest(
        @NotBlank(message = "Department code is required") @Size(max = 20) String code,
        @NotBlank(message = "Department name is required") @Size(max = 120) String name,
        @Size(max = 500) String description,
        @Size(max = 120) String managerName,
        Boolean active
    ) {}

    public record DepartmentResponse(
        Long id,
        String code,
        String name,
        String description,
        String managerName,
        boolean active,
        long employeeCount,
        Instant createdAt
    ) {}
}
