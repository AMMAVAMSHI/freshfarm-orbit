package com.freshfarm.orbit.repository;

import com.freshfarm.orbit.entity.Conversation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ConversationRepository extends JpaRepository<Conversation, Long> {
    List<Conversation> findByCustomerIdOrderByLastMessageAtDesc(Long customerId);
    List<Conversation> findByFarmerIdOrderByLastMessageAtDesc(Long farmerId);
    Optional<Conversation> findByCustomerIdAndFarmerId(Long customerId, Long farmerId);
}
