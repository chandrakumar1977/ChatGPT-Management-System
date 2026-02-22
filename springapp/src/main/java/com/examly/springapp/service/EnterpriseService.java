package com.examly.springapp.service;

import com.examly.springapp.model.User;
import com.examly.springapp.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class EnterpriseService {
    
    @Autowired
    private UserRepository userRepository;
    
    // Subscription Limits
    public static final int FREE_MESSAGES_LIMIT = 50;
    public static final int PREMIUM_PROMPTS_LIMIT = 100;
    public static final int ENTERPRISE_API_CALLS_LIMIT = 10000;
    
    /**
     * Upgrade user to Enterprise tier
     */
    public User upgradeToEnterprise(Long userId, String companyName, Integer teamSize) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        user.setSubscriptionTier(User.SubscriptionTier.ENTERPRISE);
        user.setCompanyName(companyName);
        user.setTeamSize(teamSize);
        user.setSubscriptionStartDate(LocalDateTime.now());
        user.setSubscriptionEndDate(LocalDateTime.now().plusYears(1));
        user.setApiKey(generateApiKey());
        
        return userRepository.save(user);
    }
    
    /**
     * Check if user can send message
     */
    public boolean canSendMessage(User user) {
        if (user.getSubscriptionTier() == User.SubscriptionTier.ENTERPRISE ||
            user.getSubscriptionTier() == User.SubscriptionTier.PREMIUM) {
            return true; // Unlimited
        }
        
        resetDailyCountersIfNeeded(user);
        return user.getMessagesToday() < FREE_MESSAGES_LIMIT;
    }
    
    /**
     * Check if user can create prompt
     */
    public boolean canCreatePrompt(User user) {
        if (user.getSubscriptionTier() == User.SubscriptionTier.ENTERPRISE) {
            return true; // Unlimited
        }
        
        resetDailyCountersIfNeeded(user);
        
        if (user.getSubscriptionTier() == User.SubscriptionTier.PREMIUM) {
            return user.getPromptsCreatedToday() < PREMIUM_PROMPTS_LIMIT;
        }
        
        return user.getPromptsCreatedToday() < 10; // FREE limit
    }
    
    /**
     * Check if user can make API call
     */
    public boolean canMakeApiCall(User user) {
        if (user.getSubscriptionTier() == User.SubscriptionTier.FREE) {
            return false;
        }
        
        resetDailyCountersIfNeeded(user);
        
        if (user.getSubscriptionTier() == User.SubscriptionTier.ENTERPRISE) {
            return user.getApiCallsToday() < ENTERPRISE_API_CALLS_LIMIT;
        }
        
        return user.getApiCallsToday() < 1000; // PREMIUM limit
    }
    
    /**
     * Check analytics access
     */
    public boolean hasAnalyticsAccess(User user) {
        return user.getSubscriptionTier() == User.SubscriptionTier.PREMIUM ||
               user.getSubscriptionTier() == User.SubscriptionTier.ENTERPRISE;
    }
    
    /**
     * Check advanced analytics access
     */
    public boolean hasAdvancedAnalyticsAccess(User user) {
        return user.getSubscriptionTier() == User.SubscriptionTier.ENTERPRISE;
    }
    
    /**
     * Get remaining messages
     */
    public int getRemainingMessages(User user) {
        if (user.getSubscriptionTier() != User.SubscriptionTier.FREE) {
            return -1; // Unlimited
        }
        
        resetDailyCountersIfNeeded(user);
        return FREE_MESSAGES_LIMIT - user.getMessagesToday();
    }
    
    /**
     * Increment message count
     */
    public void incrementMessageCount(User user) {
        resetDailyCountersIfNeeded(user);
        user.setMessagesToday(user.getMessagesToday() + 1);
        user.setLastMessageDate(LocalDate.now());
        userRepository.save(user);
    }
    
    /**
     * Reset daily counters if new day
     */
    private void resetDailyCountersIfNeeded(User user) {
        LocalDate today = LocalDate.now();
        
        if (user.getLastMessageDate() == null || !user.getLastMessageDate().equals(today)) {
            user.setMessagesToday(0);
            user.setLastMessageDate(today);
        }
        
        if (user.getLastPromptDate() == null || !user.getLastPromptDate().equals(today)) {
            user.setPromptsCreatedToday(0);
            user.setLastPromptDate(today);
        }
        
        if (user.getLastApiCallDate() == null || !user.getLastApiCallDate().equals(today)) {
            user.setApiCallsToday(0);
            user.setLastApiCallDate(today);
        }
        
        userRepository.save(user);
    }
    
    /**
     * Generate API key
     */
    private String generateApiKey() {
        return "ent_" + UUID.randomUUID().toString().replace("-", "");
    }
    
    /**
     * Check if subscription is active
     */
    public boolean isSubscriptionActive(User user) {
        if (user.getSubscriptionTier() == User.SubscriptionTier.FREE) {
            return true;
        }
        
        if (user.getSubscriptionEndDate() == null) {
            return true;
        }
        
        return LocalDateTime.now().isBefore(user.getSubscriptionEndDate());
    }
}
