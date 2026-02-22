package com.examly.springapp.repository;

import com.examly.springapp.model.Conversation;
import com.examly.springapp.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ConversationRepository extends JpaRepository<Conversation, Long> {
    Page<Conversation> findByUser(User user, Pageable pageable);
    Page<Conversation> findByCategory(String category, Pageable pageable);
    Page<Conversation> findByIsPublicTrue(Pageable pageable);
    Page<Conversation> findByTitleContainingIgnoreCase(String title, Pageable pageable);
    Page<Conversation> findByUserAndCategory(User user, String category, Pageable pageable);
    
    @Query("SELECT c FROM Conversation c WHERE c.user = ?1 AND (c.title LIKE %?2% OR c.category LIKE %?2%)")
    Page<Conversation> searchByUserAndKeyword(User user, String keyword, Pageable pageable);
    
    Long countByUser(User user);
    Long countByUserId(Long userId);
    
    // For conversation cleanup scheduler
    List<Conversation> findByUser_SubscriptionTierAndCreatedDateBefore(
        User.SubscriptionTier subscriptionTier, 
        LocalDateTime createdDate
    );
}
