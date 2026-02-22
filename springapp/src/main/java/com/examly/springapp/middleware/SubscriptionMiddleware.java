package com.examly.springapp.middleware;

import com.examly.springapp.model.User;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.List;

@Component
public class SubscriptionMiddleware {
    
    /**
     * Check if user can access a specific premium feature
     */
    public boolean canAccessFeature(User user, String feature) {
        if (user == null) {
            return false;
        }
        
        // Enterprise users have access to everything
        if (user.getSubscriptionTier() == User.SubscriptionTier.ENTERPRISE) {
            return true;
        }
        
        // Premium users have access to most features
        if (user.getSubscriptionTier() == User.SubscriptionTier.PREMIUM) {
            List<String> premiumFeatures = Arrays.asList(
                "analytics", "export", "collaboration", "prioritySupport"
            );
            return premiumFeatures.contains(feature);
        }
        
        // FREE users have no premium features
        return false;
    }
    
    /**
     * Check if user has reached conversation limit
     */
    public boolean hasReachedConversationLimit(User user, long currentCount) {
        if (user == null) {
            return true; // Block if no user
        }
        
        // Premium and Enterprise have unlimited conversations
        if (user.getSubscriptionTier() != User.SubscriptionTier.FREE) {
            return false;
        }
        
        // FREE users limited to 50 conversations
        return currentCount >= 50;
    }
    
    /**
     * Check if user has reached daily message limit
     */
    public boolean hasReachedDailyMessageLimit(User user) {
        if (user == null) {
            return true;
        }
        
        // Premium and Enterprise have unlimited messages
        if (user.getSubscriptionTier() != User.SubscriptionTier.FREE) {
            return false;
        }
        
        // FREE users limited to 20 messages per day (as per SRS)
        return user.getMessagesToday() != null && user.getMessagesToday() >= 20;
    }
    
    /**
     * Get conversation limit for user
     */
    public int getConversationLimit(User user) {
        if (user == null || user.getSubscriptionTier() == User.SubscriptionTier.FREE) {
            return 50;
        }
        return -1; // Unlimited
    }
    
    /**
     * Get daily message limit for user
     */
    public int getDailyMessageLimit(User user) {
        if (user == null || user.getSubscriptionTier() == User.SubscriptionTier.FREE) {
            return 20; // Changed from 100 to 20 as per SRS
        }
        return -1; // Unlimited
    }
    
    /**
     * Check if user has reached daily export limit
     */
    public boolean hasReachedDailyExportLimit(User user) {
        if (user == null) {
            return true;
        }
        
        // Premium and Enterprise have unlimited exports
        if (user.getSubscriptionTier() != User.SubscriptionTier.FREE) {
            return false;
        }
        
        // FREE users limited to 5 exports per day (as per SRS)
        return user.getExportsToday() != null && user.getExportsToday() >= 5;
    }
    
    /**
     * Get daily export limit for user
     */
    public int getDailyExportLimit(User user) {
        if (user == null || user.getSubscriptionTier() == User.SubscriptionTier.FREE) {
            return 5; // SRS requirement
        }
        return -1; // Unlimited
    }
    
    /**
     * Check if user has reached daily prompt creation limit
     */
    public boolean hasReachedDailyPromptLimit(User user) {
        if (user == null) {
            return true;
        }
        
        // Premium users limited to 100 prompts per day
        if (user.getSubscriptionTier() == User.SubscriptionTier.PREMIUM) {
            return user.getPromptsCreatedToday() != null && user.getPromptsCreatedToday() >= 100;
        }
        
        // Enterprise has unlimited
        if (user.getSubscriptionTier() == User.SubscriptionTier.ENTERPRISE) {
            return false;
        }
        
        // FREE users limited to 10 prompts per day (as per SRS)
        return user.getPromptsCreatedToday() != null && user.getPromptsCreatedToday() >= 10;
    }
    
    /**
     * Get daily prompt creation limit for user
     */
    public int getDailyPromptLimit(User user) {
        if (user == null || user.getSubscriptionTier() == User.SubscriptionTier.FREE) {
            return 10; // SRS requirement for FREE
        }
        if (user.getSubscriptionTier() == User.SubscriptionTier.PREMIUM) {
            return 100; // SRS requirement for PREMIUM
        }
        return -1; // Unlimited for ENTERPRISE
    }
}
