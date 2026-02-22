package com.examly.springapp.controller;

import com.examly.springapp.middleware.SubscriptionMiddleware;
import com.examly.springapp.model.Conversation;
import com.examly.springapp.model.User;
import com.examly.springapp.service.ConversationService;
import com.examly.springapp.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/conversations")
@CrossOrigin(origins = "http://localhost:3000")
public class ConversationController {

    @Autowired
    private ConversationService conversationService;

    @Autowired
    private UserService userService;
    
    @Autowired
    private SubscriptionMiddleware subscriptionMiddleware;

    @GetMapping("/test")
    public ResponseEntity<String> test() {
        return ResponseEntity.ok("Conversation Controller is working!");
    }

    @PostMapping
    public ResponseEntity<?> createConversation(@RequestBody Map<String, Object> requestData) {
        try {
            System.out.println("=== Creating Conversation ===");
            System.out.println("Request data: " + requestData);
            
            // Extract user ID
            Long userId = null;
            if (requestData.get("user") instanceof Map) {
                Map<String, Object> userMap = (Map<String, Object>) requestData.get("user");
                Object userIdObj = userMap.get("id");
                if (userIdObj instanceof Number) {
                    userId = ((Number) userIdObj).longValue();
                }
            }
            
            if (userId == null) {
                System.out.println("ERROR: No user ID provided");
                return ResponseEntity.badRequest().body(Map.of("error", "User ID is required"));
            }
            
            final Long finalUserId = userId; // Make it final for lambda
            System.out.println("Fetching user with ID: " + finalUserId);
            User user = userService.getUserById(finalUserId)
                    .orElseThrow(() -> new RuntimeException("User not found with ID: " + finalUserId));
            System.out.println("User found: " + user.getUsername() + " (ID: " + user.getId() + ")");
            
            // Check conversation limit for FREE users
            long conversationCount = conversationService.countUserConversations(user);
            if (subscriptionMiddleware.hasReachedConversationLimit(user, conversationCount)) {
                System.out.println("User has reached conversation limit: " + conversationCount);
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of(
                    "error", "Conversation limit reached",
                    "message", "Free users are limited to 50 conversations. Upgrade to Premium for unlimited conversations.",
                    "limit", 50,
                    "current", conversationCount,
                    "subscriptionTier", user.getSubscriptionTier().toString()
                ));
            }
            
            // Create new conversation object
            Conversation conversation = new Conversation();
            conversation.setUser(user);
            conversation.setTitle((String) requestData.getOrDefault("title", "New Conversation"));
            conversation.setCategory((String) requestData.getOrDefault("category", "General"));
            conversation.setAiModel((String) requestData.getOrDefault("aiModel", "GPT-3.5"));
            conversation.setContext((String) requestData.getOrDefault("context", ""));
            conversation.setIsPublic((Boolean) requestData.getOrDefault("isPublic", false));
            conversation.setIsCollaborative((Boolean) requestData.getOrDefault("isCollaborative", false));
            conversation.setTotalMessages(0);
            conversation.setTotalTokens(0L);
            conversation.setCreatedDate(LocalDateTime.now());
            conversation.setUpdatedDate(LocalDateTime.now());
            
            System.out.println("Conversation object created:");
            System.out.println("  Title: " + conversation.getTitle());
            System.out.println("  Category: " + conversation.getCategory());
            System.out.println("  AI Model: " + conversation.getAiModel());
            System.out.println("  User: " + conversation.getUser().getUsername());
            
            System.out.println("Saving conversation to database...");
            Conversation saved = conversationService.saveConversation(conversation);
            System.out.println("✓ Conversation saved successfully with ID: " + saved.getId());
            
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            System.err.println("✗ ERROR creating conversation: " + e.getClass().getName());
            System.err.println("✗ ERROR message: " + e.getMessage());
            if (e.getCause() != null) {
                System.err.println("✗ ERROR cause: " + e.getCause().getMessage());
            }
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of(
                "error", e.getMessage() != null ? e.getMessage() : "Unknown error",
                "type", e.getClass().getSimpleName()
            ));
        }
    }

    @PostMapping("/addConversation")
    public ResponseEntity<?> addConversation(@RequestBody Conversation conversation) {
        try {
            // Fetch the full user object if only ID is provided
            if (conversation.getUser() != null && conversation.getUser().getId() != null) {
                User user = userService.getUserById(conversation.getUser().getId())
                        .orElseThrow(() -> new RuntimeException("User not found"));
                conversation.setUser(user);
            }
            
            Conversation saved = conversationService.saveConversation(conversation);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("Error: " + e.getMessage());
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<Conversation> getConversationById(@PathVariable Long id) {
        return conversationService.getConversationById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping
    public ResponseEntity<Page<Conversation>> getConversations(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "updatedDate") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDir,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long userId) {
        
        Sort sort = sortDir.equalsIgnoreCase("ASC") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);

        if (userId != null) {
            User user = userService.getUserById(userId).orElseThrow(() -> new RuntimeException("User not found"));
            if (search != null && !search.isEmpty()) {
                return ResponseEntity.ok(conversationService.searchUserConversations(user, search, pageable));
            } else if (category != null && !category.isEmpty()) {
                return ResponseEntity.ok(conversationService.getConversationsByCategory(category, pageable));
            } else {
                return ResponseEntity.ok(conversationService.getConversationsByUser(user, pageable));
            }
        } else if (search != null && !search.isEmpty()) {
            return ResponseEntity.ok(conversationService.searchConversations(search, pageable));
        } else if (category != null && !category.isEmpty()) {
            return ResponseEntity.ok(conversationService.getConversationsByCategory(category, pageable));
        }

        return ResponseEntity.ok(conversationService.getAllConversations(pageable));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<Page<Conversation>> getUserConversations(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "updatedDate") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDir) {
        
        User user = userService.getUserById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        Sort sort = sortDir.equalsIgnoreCase("ASC") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        return ResponseEntity.ok(conversationService.getConversationsByUser(user, pageable));
    }

    @GetMapping("/public")
    public ResponseEntity<Page<Conversation>> getPublicConversations(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "updatedDate") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDir) {
        
        Sort sort = sortDir.equalsIgnoreCase("ASC") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        return ResponseEntity.ok(conversationService.getPublicConversations(pageable));
    }

    @GetMapping("/user/{userId}/count")
    public ResponseEntity<Long> getUserConversationCount(@PathVariable Long userId) {
        User user = userService.getUserById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        return ResponseEntity.ok(conversationService.countUserConversations(user));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Conversation> updateConversation(@PathVariable Long id, @RequestBody Conversation conversation) {
        return ResponseEntity.ok(conversationService.updateConversation(id, conversation));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteConversation(@PathVariable Long id) {
        conversationService.deleteConversation(id);
        return ResponseEntity.ok().build();
    }
}
