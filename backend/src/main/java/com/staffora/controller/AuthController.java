package com.staffora.controller;

import com.staffora.dto.ApiResponse;
import com.staffora.dto.AuthDtos.*;
import com.staffora.security.StafforaUserDetails;
import com.staffora.service.AuthService;
import jakarta.validation.Valid;
import java.util.Map;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ApiResponse<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ApiResponse.ok("Login successful", authService.login(request));
    }

    @PostMapping("/logout")
    public ApiResponse<Map<String, String>> logout() {
        return ApiResponse.ok("Logged out successfully", Map.of("status", "LOGGED_OUT"));
    }

    @PostMapping("/refresh")
    public ApiResponse<AuthResponse> refresh(@Valid @RequestBody RefreshRequest request) {
        return ApiResponse.ok("Session refreshed", authService.refresh(request));
    }

    @PostMapping("/forgot-password")
    public ApiResponse<ForgotPasswordResponse> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        return ApiResponse.ok("Forgot password request processed", authService.forgotPassword(request));
    }

    @PostMapping("/reset-password")
    public ApiResponse<Map<String, String>> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        authService.resetPassword(request);
        return ApiResponse.ok("Password updated successfully", Map.of("status", "PASSWORD_RESET"));
    }

    @PostMapping("/change-password")
    public ApiResponse<Map<String, String>> changePassword(
        @AuthenticationPrincipal StafforaUserDetails principal,
        @Valid @RequestBody ChangePasswordRequest request
    ) {
        authService.changePassword(principal.getUserId(), request);
        return ApiResponse.ok("Password changed successfully", Map.of("status", "PASSWORD_CHANGED"));
    }

    @GetMapping("/me")
    public ApiResponse<AuthUserView> me(@AuthenticationPrincipal StafforaUserDetails principal) {
        return ApiResponse.ok("Authenticated user", authService.getCurrentUserView(principal.getUserId()));
    }
}
