package com.freshfarm.orbit.controller;

import com.freshfarm.orbit.security.UserPrincipal;
import com.freshfarm.orbit.service.ChatService;
import com.freshfarm.orbit.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * Role-independent notification centre (farmer, customer and admin all use the same endpoints)
 * plus the unread-chat counter used for the navbar badges.
 */
@RestController
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;
    private final ChatService chatService;

    @GetMapping("/notifications")
    public ResponseEntity<?> list(@AuthenticationPrincipal UserPrincipal principal,
                                  @RequestParam(defaultValue = "0") int page,
                                  @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(notificationService.getForUser(principal.getId(), PageRequest.of(page, size)));
    }

    @GetMapping("/notifications/unread-count")
    public ResponseEntity<Map<String, Long>> unread(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(Map.of(
                "notifications", notificationService.unreadCount(principal.getId()),
                "messages", chatService.totalUnread(principal.getId())));
    }

    @PutMapping("/notifications/{id}/read")
    public ResponseEntity<Void> markRead(@AuthenticationPrincipal UserPrincipal principal, @PathVariable Long id) {
        notificationService.markAsRead(id, principal.getId());
        return ResponseEntity.ok().build();
    }

    @PutMapping("/notifications/read-all")
    public ResponseEntity<Map<String, Integer>> markAllRead(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(Map.of("updated", notificationService.markAllRead(principal.getId())));
    }
}
