package com.staffora.controller;

import com.staffora.dto.ApiResponse;
import com.staffora.dto.DashboardDtos.NotificationResponse;
import com.staffora.security.StafforaUserDetails;
import com.staffora.service.NotificationService;
import java.util.List;
import java.util.Map;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    public ApiResponse<List<NotificationResponse>> list(@AuthenticationPrincipal StafforaUserDetails principal) {
        return ApiResponse.ok("Notifications loaded", notificationService.getMyNotifications(principal.getUserId()));
    }

    @GetMapping("/unread-count")
    public ApiResponse<Map<String, Long>> unreadCount(@AuthenticationPrincipal StafforaUserDetails principal) {
        return ApiResponse.ok("Unread notification count", Map.of("count", notificationService.getUnreadCount(principal.getUserId())));
    }

    @PatchMapping("/{id}/read")
    public ApiResponse<NotificationResponse> markRead(
        @AuthenticationPrincipal StafforaUserDetails principal,
        @PathVariable Long id
    ) {
        return ApiResponse.ok("Notification marked as read", notificationService.markRead(principal.getUserId(), id));
    }

    @PatchMapping("/read-all")
    public ApiResponse<Map<String, Long>> markAllRead(@AuthenticationPrincipal StafforaUserDetails principal) {
        long updated = notificationService.markAllRead(principal.getUserId());
        return ApiResponse.ok("All notifications marked as read", Map.of("updated", updated));
    }
}
