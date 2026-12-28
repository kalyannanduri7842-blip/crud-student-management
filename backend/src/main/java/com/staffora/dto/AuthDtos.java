package com.staffora.dto;

import com.staffora.domain.enums.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.Instant;

public class AuthDtos {

    public record LoginRequest(
        @NotBlank(message = "Email is required") @Email(message = "Enter a valid email address") String email,
        @NotBlank(message = "Password is required") String password,
        boolean rememberMe
    ) {}

    public record RefreshRequest(
        @NotBlank(message = "Refresh token is required") String refreshToken
    ) {}

    public record ForgotPasswordRequest(
        @NotBlank(message = "Email is required") @Email(message = "Enter a valid email address") String email
    ) {}

    public record ResetPasswordRequest(
        @NotBlank(message = "Reset token is required") String token,
        @NotBlank(message = "New password is required") @Size(min = 6, max = 100, message = "Password must be 6-100 characters") String newPassword
    ) {}

    public record ChangePasswordRequest(
        @NotBlank(message = "Current password is required") String currentPassword,
        @NotBlank(message = "New password is required") @Size(min = 6, max = 100, message = "Password must be 6-100 characters") String newPassword
    ) {}

    public record AuthUserView(
        Long userId,
        Long employeeId,
        String employeeCode,
        String fullName,
        String email,
        Role role,
        String departmentName,
        String designation
    ) {}

    public record AuthResponse(
        String accessToken,
        String refreshToken,
        long expiresInSeconds,
        AuthUserView user
    ) {}

    public record ForgotPasswordResponse(
        String message,
        String resetToken,
        Instant expiresAt
    ) {}
}
