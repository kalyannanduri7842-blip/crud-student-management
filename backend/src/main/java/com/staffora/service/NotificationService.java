package com.staffora.service;

import com.staffora.domain.entity.Notification;
import com.staffora.domain.entity.User;
import com.staffora.domain.enums.Role;
import com.staffora.dto.DashboardDtos.NotificationResponse;
import com.staffora.exception.ApiException;
import com.staffora.repository.NotificationRepository;
import com.staffora.repository.UserRepository;
import java.time.Instant;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationService(NotificationRepository notificationRepository, UserRepository userRepository) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public void notifyUser(User recipient, String title, String message, String category, String targetRoute) {
        Notification notification = new Notification();
        notification.setRecipient(recipient);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setCategory(category);
        notification.setTargetRoute(targetRoute);
        notificationRepository.save(notification);
    }

    @Transactional
    public void notifyAdmins(String title, String message, String category, String targetRoute) {
        List<User> admins = userRepository.findAllByRoleAndActiveTrue(Role.ADMIN);
        for (User admin : admins) {
            notifyUser(admin, title, message, category, targetRoute);
        }
    }

    @Transactional
    public int broadcastAnnouncement(String title, String message) {
        List<User> employees = userRepository.findAllByRoleAndActiveTrue(Role.EMPLOYEE);
        for (User employee : employees) {
            notifyUser(employee, title, message, "ANNOUNCEMENT", "/employee/notifications");
        }
        return employees.size();
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> getMyNotifications(Long userId) {
        return notificationRepository.findAllByRecipientIdOrderByCreatedAtDesc(userId).stream()
            .map(this::toDto)
            .toList();
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> getRecentNotifications(Long userId) {
        return notificationRepository.findTop5ByRecipientIdOrderByCreatedAtDesc(userId).stream()
            .map(this::toDto)
            .toList();
    }

    @Transactional(readOnly = true)
    public long getUnreadCount(Long userId) {
        return notificationRepository.countByRecipientIdAndReadFalse(userId);
    }

    @Transactional
    public NotificationResponse markRead(Long userId, Long notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Notification not found."));
        if (!notification.getRecipient().getId().equals(userId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Cannot modify another user's notification.");
        }
        if (!notification.isRead()) {
            notification.setRead(true);
            notification.setReadAt(Instant.now());
            notificationRepository.save(notification);
        }
        return toDto(notification);
    }

    @Transactional
    public long markAllRead(Long userId) {
        List<Notification> list = notificationRepository.findAllByRecipientIdOrderByCreatedAtDesc(userId);
        Instant now = Instant.now();
        long updated = 0;
        for (Notification n : list) {
            if (!n.isRead()) {
                n.setRead(true);
                n.setReadAt(now);
                updated++;
            }
        }
        if (updated > 0) {
            notificationRepository.saveAll(list);
        }
        return updated;
    }

    private NotificationResponse toDto(Notification n) {
        return new NotificationResponse(
            n.getId(), n.getTitle(), n.getMessage(),
            n.getCategory(), n.getTargetRoute(), n.isRead(),
            n.getReadAt(), n.getCreatedAt()
        );
    }
}
