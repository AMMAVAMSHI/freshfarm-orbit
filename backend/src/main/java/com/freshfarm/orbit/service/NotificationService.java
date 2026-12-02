package com.freshfarm.orbit.service;

import com.freshfarm.orbit.dto.response.NotificationDTO;
import com.freshfarm.orbit.entity.enums.NotificationType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface NotificationService {
    void notify(Long userId, NotificationType type, String message, Long referenceId);
    Page<NotificationDTO> getForUser(Long userId, Pageable pageable);
    void markAsRead(Long notificationId);
    void markAsRead(Long notificationId, Long userId);
    int markAllRead(Long userId);
    long unreadCount(Long userId);
}
