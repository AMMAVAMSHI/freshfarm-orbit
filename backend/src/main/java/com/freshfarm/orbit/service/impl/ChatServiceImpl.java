package com.freshfarm.orbit.service.impl;

import com.freshfarm.orbit.dto.response.ChatMessageDTO;
import com.freshfarm.orbit.dto.response.ConversationDTO;
import com.freshfarm.orbit.entity.*;
import com.freshfarm.orbit.entity.enums.NotificationType;
import com.freshfarm.orbit.exception.ResourceNotFoundException;
import com.freshfarm.orbit.repository.*;
import com.freshfarm.orbit.service.ChatService;
import com.freshfarm.orbit.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class ChatServiceImpl implements ChatService {

    private final ConversationRepository conversationRepository;
    private final ChatMessageRepository chatMessageRepository;
    private final CustomerProfileRepository customerProfileRepository;
    private final FarmerProfileRepository farmerProfileRepository;
    private final ProductRepository productRepository;
    private final NotificationService notificationService;
    private final SimpMessagingTemplate messagingTemplate;

    @Override
    @Transactional
    public ConversationDTO getOrCreateConversation(Long customerId, Long farmerId, Long productId) {
        Conversation conversation = conversationRepository.findByCustomerIdAndFarmerId(customerId, farmerId)
                .orElseGet(() -> {
                    CustomerProfile customer = customerProfileRepository.findById(customerId)
                            .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));
                    FarmerProfile farmer = farmerProfileRepository.findById(farmerId)
                            .orElseThrow(() -> new ResourceNotFoundException("Farmer not found"));
                    Conversation c = Conversation.builder().customer(customer).farmer(farmer).build();
                    return conversationRepository.save(c);
                });

        if (productId != null && conversation.getReferencedProduct() == null) {
            productRepository.findById(productId).ifPresent(conversation::setReferencedProduct);
            conversationRepository.save(conversation);
        }

        return toDTO(conversation, conversation.getCustomer().getUser().getId());
    }

    @Override
    public List<ConversationDTO> getConversationsForCustomer(Long customerId) {
        return conversationRepository.findByCustomerIdOrderByLastMessageAtDesc(customerId).stream()
                .map(c -> toDTO(c, c.getCustomer().getUser().getId())).toList();
    }

    @Override
    public List<ConversationDTO> getConversationsForFarmer(Long farmerId) {
        return conversationRepository.findByFarmerIdOrderByLastMessageAtDesc(farmerId).stream()
                .map(c -> toDTO(c, c.getFarmer().getUser().getId())).toList();
    }

    @Override
    @Transactional
    public ChatMessageDTO sendMessage(Long senderId, Long conversationId, String content) {
        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new ResourceNotFoundException("Conversation not found"));

        requireParticipant(conversation, senderId);
        if (content == null || content.trim().isEmpty()) {
            throw new com.freshfarm.orbit.exception.BadRequestException("Message cannot be empty");
        }
        if (content.length() > 3000) {
            throw new com.freshfarm.orbit.exception.BadRequestException("Message is too long");
        }
        content = content.trim();

        User sender = conversation.getCustomer().getUser().getId().equals(senderId)
                ? conversation.getCustomer().getUser()
                : conversation.getFarmer().getUser();

        ChatMessage message = ChatMessage.builder()
                .conversation(conversation)
                .sender(sender)
                .content(content)
                .isRead(false)
                .build();
        message = chatMessageRepository.save(message);

        conversation.setLastMessageAt(LocalDateTime.now());
        conversationRepository.save(conversation);

        Long recipientId = sender.getId().equals(conversation.getCustomer().getUser().getId())
                ? conversation.getFarmer().getUser().getId()
                : conversation.getCustomer().getUser().getId();

        notificationService.notify(recipientId, NotificationType.NEW_MESSAGE,
                sender.getName() + " sent you a message", conversation.getId());

        ChatMessageDTO dto = toDTO(message);
        // Push over WebSocket to the recipient's private queue
        messagingTemplate.convertAndSendToUser(recipientId.toString(), "/queue/messages", dto);

        return dto;
    }

    @Override
    public List<ChatMessageDTO> getMessages(Long conversationId) {
        return chatMessageRepository.findByConversationIdOrderByCreatedAtAsc(conversationId).stream()
                .map(this::toDTO).toList();
    }

    @Override
    @Transactional
    public List<ChatMessageDTO> getMessagesForUser(Long conversationId, Long userId) {
        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new ResourceNotFoundException("Conversation not found"));
        requireParticipant(conversation, userId);
        markRead(conversationId, userId);
        return getMessages(conversationId);
    }

    @Override
    public long totalUnread(Long userId) {
        return chatMessageRepository.countAllUnreadForUser(userId);
    }

    /** Only the customer and the farmer of a conversation may read or write in it. */
    private void requireParticipant(Conversation c, Long userId) {
        boolean ok = c.getCustomer().getUser().getId().equals(userId) || c.getFarmer().getUser().getId().equals(userId);
        if (!ok) throw new ResourceNotFoundException("Conversation not found");
    }

    @Override
    @Transactional
    public void markRead(Long conversationId, Long readerId) {
        List<ChatMessage> messages = chatMessageRepository.findByConversationIdOrderByCreatedAtAsc(conversationId);
        for (ChatMessage m : messages) {
            if (!m.getSender().getId().equals(readerId) && !m.isRead()) {
                m.setRead(true);
                chatMessageRepository.save(m);
            }
        }
    }

    private ConversationDTO toDTO(Conversation c, Long viewerUserId) {
        long unread = chatMessageRepository.countUnreadForUser(c.getId(), viewerUserId);
        ChatMessage last = chatMessageRepository.findFirstByConversationIdOrderByCreatedAtDesc(c.getId()).orElse(null);

        return ConversationDTO.builder()
                .id(c.getId())
                .customerId(c.getCustomer().getId())
                .customerName(c.getCustomer().getUser().getName())
                .farmerId(c.getFarmer().getId())
                .farmerName(c.getFarmer().getUser().getName())
                .farmName(c.getFarmer().getFarmName())
                .productId(c.getReferencedProduct() != null ? c.getReferencedProduct().getId() : null)
                .productName(c.getReferencedProduct() != null ? c.getReferencedProduct().getName() : null)
                .lastMessage(last != null ? last.getContent() : null)
                .lastMessageAt(c.getLastMessageAt())
                .unreadCount(unread)
                .build();
    }

    private ChatMessageDTO toDTO(ChatMessage m) {
        return ChatMessageDTO.builder()
                .id(m.getId())
                .conversationId(m.getConversation().getId())
                .senderId(m.getSender().getId())
                .senderName(m.getSender().getName())
                .content(m.getContent())
                .isRead(m.isRead())
                .createdAt(m.getCreatedAt())
                .build();
    }
}
