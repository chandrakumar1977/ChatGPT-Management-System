package com.examly.springapp.scheduler;

import com.examly.springapp.model.Conversation;
import com.examly.springapp.model.User;
import com.examly.springapp.repository.ConversationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Scheduled job to cleanup old conversations based on subscription tier
 * FREE users: 30 days retention
 * PREMIUM users: 2 years retention
 * Runs daily at 2 AM
 */
@Component
public class ConversationCleanupScheduler {
    
    @Autowired
    private ConversationRepository conversationRepository;
    
    /**
     * Run daily at 2 AM to clean up expired conversations
     * Cron format: second minute hour day month weekday
     */
    @Scheduled(cron = "0 0 2 * * ?")
    public void cleanupExpiredConversations() {
        System.out.println("=== Starting Conversation Cleanup Job ===");
        System.out.println("Time: " + LocalDateTime.now());
        
        try {
            // Calculate cutoff dates
            LocalDateTime freeUserCutoff = LocalDateTime.now().minusDays(30);
            LocalDateTime premiumUserCutoff = LocalDateTime.now().minusYears(2);
            
            System.out.println("FREE user cutoff date: " + freeUserCutoff);
            System.out.println("PREMIUM user cutoff date: " + premiumUserCutoff);
            
            // Find and delete FREE user conversations older than 30 days
            List<Conversation> freeUserConversations = conversationRepository
                .findByUser_SubscriptionTierAndCreatedDateBefore(
                    User.SubscriptionTier.FREE, 
                    freeUserCutoff
                );
            
            int freeDeleted = freeUserConversations.size();
            if (freeDeleted > 0) {
                conversationRepository.deleteAll(freeUserConversations);
                System.out.println("Deleted " + freeDeleted + " FREE user conversations older than 30 days");
            }
            
            // Find and delete PREMIUM user conversations older than 2 years
            List<Conversation> premiumUserConversations = conversationRepository
                .findByUser_SubscriptionTierAndCreatedDateBefore(
                    User.SubscriptionTier.PREMIUM, 
                    premiumUserCutoff
                );
            
            int premiumDeleted = premiumUserConversations.size();
            if (premiumDeleted > 0) {
                conversationRepository.deleteAll(premiumUserConversations);
                System.out.println("Deleted " + premiumDeleted + " PREMIUM user conversations older than 2 years");
            }
            
            // Also cleanup ENTERPRISE conversations older than 2 years (same as PREMIUM)
            List<Conversation> enterpriseUserConversations = conversationRepository
                .findByUser_SubscriptionTierAndCreatedDateBefore(
                    User.SubscriptionTier.ENTERPRISE, 
                    premiumUserCutoff
                );
            
            int enterpriseDeleted = enterpriseUserConversations.size();
            if (enterpriseDeleted > 0) {
                conversationRepository.deleteAll(enterpriseUserConversations);
                System.out.println("Deleted " + enterpriseDeleted + " ENTERPRISE user conversations older than 2 years");
            }
            
            int totalDeleted = freeDeleted + premiumDeleted + enterpriseDeleted;
            System.out.println("=== Cleanup Complete: Total " + totalDeleted + " conversations deleted ===");
            
        } catch (Exception e) {
            System.err.println("Error during conversation cleanup: " + e.getMessage());
            e.printStackTrace();
        }
    }
}
