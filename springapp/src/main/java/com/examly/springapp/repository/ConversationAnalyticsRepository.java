package com.examly.springapp.repository;

import com.examly.springapp.model.Conversation;
import com.examly.springapp.model.ConversationAnalytics;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ConversationAnalyticsRepository extends JpaRepository<ConversationAnalytics, Long> {
    Optional<ConversationAnalytics> findByConversation(Conversation conversation);
    
    @Query("SELECT AVG(ca.responseTime) FROM ConversationAnalytics ca")
    Double getAverageResponseTime();
    
    @Query("SELECT AVG(ca.userSatisfaction) FROM ConversationAnalytics ca")
    Double getAverageUserSatisfaction();
    
    @Query("SELECT SUM(ca.tokensUsed) FROM ConversationAnalytics ca")
    Long getTotalTokensUsed();
}
