package com.examly.springapp.service;

import com.examly.springapp.model.Conversation;
import com.examly.springapp.model.ConversationAnalytics;
import com.examly.springapp.repository.ConversationAnalyticsRepository;
import com.examly.springapp.repository.ConversationRepository;
import com.examly.springapp.repository.MessageRepository;
import com.examly.springapp.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@Service
@Transactional
public class AnalyticsService {

    @Autowired
    private ConversationAnalyticsRepository analyticsRepository;

    @Autowired
    private ConversationRepository conversationRepository;

    @Autowired
    private MessageRepository messageRepository;

    @Autowired
    private UserRepository userRepository;

    public ConversationAnalytics createAnalytics(ConversationAnalytics analytics) {
        analytics.setCreatedDate(LocalDateTime.now());
        return analyticsRepository.save(analytics);
    }

    public Optional<ConversationAnalytics> getAnalyticsByConversation(Conversation conversation) {
        return analyticsRepository.findByConversation(conversation);
    }

    public Map<String, Object> getOverallAnalytics() {
        Map<String, Object> analytics = new HashMap<>();
        
        analytics.put("totalConversations", conversationRepository.count());
        analytics.put("totalMessages", messageRepository.count());
        analytics.put("totalUsers", userRepository.count());
        analytics.put("averageResponseTime", analyticsRepository.getAverageResponseTime());
        analytics.put("averageUserSatisfaction", analyticsRepository.getAverageUserSatisfaction());
        analytics.put("totalTokensUsed", analyticsRepository.getTotalTokensUsed());
        
        return analytics;
    }

    public Map<String, Object> getUserAnalytics(Long userId) {
        Map<String, Object> analytics = new HashMap<>();
        
        // Count conversations for this user
        long userConversations = conversationRepository.countByUserId(userId);
        
        // Count messages for this user
        long userMessages = messageRepository.countByUserId(userId);
        
        analytics.put("totalConversations", userConversations);
        analytics.put("totalMessages", userMessages);
        analytics.put("averageResponseTime", 0); // Can be calculated if needed
        
        return analytics;
    }

    public ConversationAnalytics updateAnalytics(Long id, ConversationAnalytics analyticsDetails) {
        ConversationAnalytics analytics = analyticsRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Analytics not found"));
        
        analytics.setResponseTime(analyticsDetails.getResponseTime());
        analytics.setUserSatisfaction(analyticsDetails.getUserSatisfaction());
        analytics.setTokensUsed(analyticsDetails.getTokensUsed());
        analytics.setEffectivenessScore(analyticsDetails.getEffectivenessScore());
        
        return analyticsRepository.save(analytics);
    }
}
