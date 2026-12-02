package com.freshfarm.orbit.service;

import com.freshfarm.orbit.dto.response.ChatMessageDTO;
import com.freshfarm.orbit.dto.response.ConversationDTO;

import java.util.List;

public interface ChatService {
    ConversationDTO getOrCreateConversation(Long customerId, Long farmerId, Long productId);
    List<ConversationDTO> getConversationsForCustomer(Long customerId);
    List<ConversationDTO> getConversationsForFarmer(Long farmerId);
    ChatMessageDTO sendMessage(Long senderId, Long conversationId, String content);
    List<ChatMessageDTO> getMessages(Long conversationId);
    List<ChatMessageDTO> getMessagesForUser(Long conversationId, Long userId);
    long totalUnread(Long userId);
    void markRead(Long conversationId, Long readerId);
}
