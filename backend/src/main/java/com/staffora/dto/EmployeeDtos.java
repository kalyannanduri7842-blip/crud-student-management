package com.staffora.dto;

import com.staffora.domain.enums.EmploymentStatus;
import com.staffora.domain.enums.EmploymentType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

public class EmployeeDtos {

    public record CreateEmployeeRequest(
        @NotBlank(message = "Full name is required") @Size(max = 120) String fullName,
        @NotBlank(message = "Email is required") @Email(message = "Valid email required") @Size(max = 150) String email,
        @NotBlank(message = "Phone number is required") @Size(max = 30) String phone,
        String gender,
        LocalDate dateOfBirth,
        @Size(max = 300) String address,
        @NotNull(message = "Department is required") Long departmentId,
        @NotBlank(message = "Designation is required") @Size(max = 120) String designation,
        @NotNull(message = "Joining date is required") LocalDate joiningDate,
        @NotNull(message = "Employment type is required") EmploymentType employmentType,
        @NotNull(message = "Salary is required") @DecimalMin(value = "0.0", message = "Salary cannot be negative") BigDecimal salary,
        EmploymentStatus employmentStatus,
        @Size(min = 6, max = 100, message = "Initial password must be at least 6 characters") String initialPassword
    ) {}

    public record UpdateEmployeeRequest(
        @NotBlank(message = "Full name is required") @Size(max = 120) String fullName,
        @NotBlank(message = "Email is required") @Email(message = "Valid email required") @Size(max = 150) String email,
        @NotBlank(message = "Phone number is required") @Size(max = 30) String phone,
        String gender,
        LocalDate dateOfBirth,
        @Size(max = 300) String address,
        @NotNull(message = "Department is required") Long departmentId,
        @NotBlank(message = "Designation is required") @Size(max = 120) String designation,
        @NotNull(message = "Joining date is required") LocalDate joiningDate,
        @NotNull(message = "Employment type is required") EmploymentType employmentType,
        @NotNull(message = "Salary is required") @DecimalMin(value = "0.0", message = "Salary cannot be negative") BigDecimal salary,
        @NotNull(message = "Employment status is required") EmploymentStatus employmentStatus
    ) {}

    public record UpdateOwnProfileRequest(
        @NotBlank(message = "Full name is required") @Size(max = 120) String fullName,
        @NotBlank(message = "Phone number is required") @Size(max = 30) String phone,
        @Size(max = 20) String gender,
        LocalDate dateOfBirth,
        @Size(max = 300) String address
    ) {}

    public record EmployeeResponse(
        Long id,
        Long userId,
        String employeeCode,
        String fullName,
        String email,
        String phone,
        String gender,
        LocalDate dateOfBirth,
        String address,
        Long departmentId,
        String departmentCode,
        String departmentName,
        String designation,
        LocalDate joiningDate,
        EmploymentType employmentType,
        BigDecimal salary,
        EmploymentStatus employmentStatus,
        boolean accountActive,
        Instant createdAt
    ) {}
}
