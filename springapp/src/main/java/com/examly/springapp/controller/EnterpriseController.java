package com.examly.springapp.controller;

import com.examly.springapp.model.User;
import com.examly.springapp.service.EnterpriseService;
import com.examly.springapp.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/enterprise")
@CrossOrigin(origins = "http://localhost:3000")
public class EnterpriseController {
    
    @Autowired
    private EnterpriseService enterpriseService;
    
    @Autowired
    private UserService userService;
    
    /**
     * Upgrade user to Enterprise
     */
    @PostMapping("/upgrade/{userId}")
    public ResponseEntity<?> upgradeToEnterprise(
            @PathVariable Long userId,
            @RequestBody Map<String, Object> request) {
        
        String companyName = (String) request.get("companyName");
        Integer teamSize = (Integer) request.get("teamSize");
        
        User user = enterpriseService.upgradeToEnterprise(userId, companyName, teamSize);
        
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Upgraded to Enterprise");
        response.put("user", user);
        response.put("apiKey", user.getApiKey());
        
        return ResponseEntity.ok(response);
    }
    
    /**
     * Get user limits
     */
    @GetMapping("/limits/{userId}")
    public ResponseEntity<?> getUserLimits(@PathVariable Long userId) {
        User user = userService.getUserById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        Map<String, Object> limits = new HashMap<>();
        limits.put("subscriptionTier", user.getSubscriptionTier());
        limits.put("canSendMessage", enterpriseService.canSendMessage(user));
        limits.put("canCreatePrompt", enterpriseService.canCreatePrompt(user));
        limits.put("canMakeApiCall", enterpriseService.canMakeApiCall(user));
        limits.put("hasAnalyticsAccess", enterpriseService.hasAnalyticsAccess(user));
        limits.put("hasAdvancedAnalyticsAccess", enterpriseService.hasAdvancedAnalyticsAccess(user));
        limits.put("remainingMessages", enterpriseService.getRemainingMessages(user));
        limits.put("isSubscriptionActive", enterpriseService.isSubscriptionActive(user));
        
        return ResponseEntity.ok(limits);
    }
    
    /**
     * Get Enterprise details
     */
    @GetMapping("/details/{userId}")
    public ResponseEntity<?> getEnterpriseDetails(@PathVariable Long userId) {
        User user = userService.getUserById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        if (user.getSubscriptionTier() != User.SubscriptionTier.ENTERPRISE) {
            return ResponseEntity.badRequest().body("Not an Enterprise user");
        }
        
        Map<String, Object> details = new HashMap<>();
        details.put("companyName", user.getCompanyName());
        details.put("teamSize", user.getTeamSize());
        details.put("apiKey", user.getApiKey());
        details.put("apiCallsToday", user.getApiCallsToday());
        details.put("subscriptionStartDate", user.getSubscriptionStartDate());
        details.put("subscriptionEndDate", user.getSubscriptionEndDate());
        details.put("isActive", enterpriseService.isSubscriptionActive(user));
        
        return ResponseEntity.ok(details);
    }
}
