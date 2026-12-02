package com.freshfarm.orbit.repository;

import com.freshfarm.orbit.entity.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {
    List<ChatMessage> findByConversationIdOrderByCreatedAtAsc(Long conversationId);
    long countByConversationIdAndIsReadFalse(Long conversationId);

    java.util.Optional<ChatMessage> findFirstByConversationIdOrderByCreatedAtDesc(Long conversationId);

    @org.springframework.data.jpa.repository.Query("SELECT COUNT(m) FROM ChatMessage m WHERE m.conversation.id = :conversationId AND m.isRead = false AND m.sender.id <> :userId")
    long countUnreadForUser(@org.springframework.data.repository.query.Param("conversationId") Long conversationId,
                            @org.springframework.data.repository.query.Param("userId") Long userId);

    @org.springframework.data.jpa.repository.Query("SELECT COUNT(m) FROM ChatMessage m WHERE m.isRead = false AND m.sender.id <> :userId " +
            "AND (m.conversation.customer.user.id = :userId OR m.conversation.farmer.user.id = :userId)")
    long countAllUnreadForUser(@org.springframework.data.repository.query.Param("userId") Long userId);
}
