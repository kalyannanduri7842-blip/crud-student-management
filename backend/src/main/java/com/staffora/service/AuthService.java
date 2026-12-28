package com.staffora.service;

import com.staffora.domain.entity.Employee;
import com.staffora.domain.entity.PasswordResetToken;
import com.staffora.domain.entity.User;
import com.staffora.dto.AuthDtos.*;
import com.staffora.exception.ApiException;
import com.staffora.repository.EmployeeRepository;
import com.staffora.repository.PasswordResetTokenRepository;
import com.staffora.repository.UserRepository;
import com.staffora.security.JwtService;
import io.jsonwebtoken.Claims;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final EmployeeRepository employeeRepository;
    private final PasswordResetTokenRepository resetTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuditService auditService;

    public AuthService(
        UserRepository userRepository,
        EmployeeRepository employeeRepository,
        PasswordResetTokenRepository resetTokenRepository,
        PasswordEncoder passwordEncoder,
        JwtService jwtService,
        AuditService auditService
    ) {
        this.userRepository = userRepository;
        this.employeeRepository = employeeRepository;
        this.resetTokenRepository = resetTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.auditService = auditService;
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmailIgnoreCase(request.email().trim())
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password."));

        if (!user.isActive()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Your account has been deactivated. Contact HR Administrator.");
        }
        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password.");
        }

        user.setLastLoginAt(Instant.now());
        userRepository.save(user);
        auditService.log(user, "LOGIN", "USER", String.valueOf(user.getId()), "Successful sign-in");
        return buildAuthResponse(user);
    }

    @Transactional(readOnly = true)
    public AuthResponse refresh(RefreshRequest request) {
        Claims claims;
        try {
            claims = jwtService.parseClaims(request.refreshToken());
        } catch (Exception ex) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Refresh token is invalid or expired.");
        }
        if (!"REFRESH".equals(claims.get("type", String.class))) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid token type.");
        }
        User user = userRepository.findByEmailIgnoreCase(claims.getSubject())
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Account no longer exists."));
        if (!user.isActive()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Account is inactive.");
        }
        return buildAuthResponse(user);
    }

    @Transactional
    public ForgotPasswordResponse forgotPassword(ForgotPasswordRequest request) {
        User user = userRepository.findByEmailIgnoreCase(request.email().trim()).orElse(null);
        if (user == null) {
            return new ForgotPasswordResponse(
                "If that email is registered, a password reset token has been generated.",
                null,
                null
            );
        }
        PasswordResetToken resetToken = new PasswordResetToken();
        resetToken.setUser(user);
        resetToken.setToken(UUID.randomUUID().toString());
        resetToken.setExpiresAt(Instant.now().plus(30, ChronoUnit.MINUTES));
        resetTokenRepository.save(resetToken);
        auditService.log(user, "FORGOT_PASSWORD", "USER", String.valueOf(user.getId()), "Generated password reset token");
        return new ForgotPasswordResponse(
            "Password reset token generated successfully (valid for 30 minutes).",
            resetToken.getToken(),
            resetToken.getExpiresAt()
        );
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        PasswordResetToken resetToken = resetTokenRepository.findByToken(request.token().trim())
            .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Invalid password reset token."));
        if (resetToken.isUsed() || resetToken.getExpiresAt().isBefore(Instant.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Password reset token has expired or already been used.");
        }
        User user = resetToken.getUser();
        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
        resetToken.setUsed(true);
        resetTokenRepository.save(resetToken);
        auditService.log(user, "RESET_PASSWORD", "USER", String.valueOf(user.getId()), "Completed password reset");
    }

    @Transactional
    public void changePassword(Long userId, ChangePasswordRequest request) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User account not found."));
        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Current password is incorrect.");
        }
        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
        auditService.log(user, "CHANGE_PASSWORD", "USER", String.valueOf(user.getId()), "Password changed by user");
    }

    @Transactional(readOnly = true)
    public AuthUserView getCurrentUserView(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User account not found."));
        return toUserView(user);
    }

    private AuthResponse buildAuthResponse(User user) {
        String access = jwtService.generateAccessToken(user);
        String refresh = jwtService.generateRefreshToken(user);
        return new AuthResponse(access, refresh, jwtService.getAccessExpirationSeconds(), toUserView(user));
    }

    private AuthUserView toUserView(User user) {
        Employee emp = employeeRepository.findByUserId(user.getId()).orElse(null);
        return new AuthUserView(
            user.getId(),
            emp != null ? emp.getId() : null,
            emp != null ? emp.getEmployeeCode() : null,
            emp != null ? emp.getFullName() : user.getFullName(),
            user.getEmail(),
            user.getRole(),
            emp != null ? emp.getDepartment().getName() : "Administration",
            emp != null ? emp.getDesignation() : "System Administrator"
        );
    }
}
