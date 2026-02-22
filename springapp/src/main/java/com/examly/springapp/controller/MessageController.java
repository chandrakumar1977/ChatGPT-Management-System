package com.examly.springapp.controller;

import com.examly.springapp.middleware.SubscriptionMiddleware;
import com.examly.springapp.model.Message;
import com.examly.springapp.model.Conversation;
import com.examly.springapp.model.User;
import com.examly.springapp.service.MessageService;
import com.examly.springapp.service.ConversationService;
import com.examly.springapp.service.UserService;
import com.examly.springapp.service.GeminiAIService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/messages")
@CrossOrigin(origins = "http://localhost:3000")
public class MessageController {

    @Autowired
    private MessageService messageService;

    @Autowired
    private ConversationService conversationService;

    @Autowired
    private UserService userService;

    @Autowired
    private GeminiAIService geminiAIService;
    
    @Autowired
    private SubscriptionMiddleware subscriptionMiddleware;

    @PostMapping
    public ResponseEntity<?> createMessage(@RequestBody Map<String, Object> requestData) {
        try {
            System.out.println("=== Creating Message ===");
            System.out.println("Request data: " + requestData);
            
            // Extract conversation ID
            Long conversationId = null;
            if (requestData.get("conversation") instanceof Map) {
                Map<String, Object> convMap = (Map<String, Object>) requestData.get("conversation");
                Object convIdObj = convMap.get("id");
                if (convIdObj instanceof Number) {
                    conversationId = ((Number) convIdObj).longValue();
                }
            }
            
            // Extract user ID
            Long userId = null;
            if (requestData.get("user") instanceof Map) {
                Map<String, Object> userMap = (Map<String, Object>) requestData.get("user");
                Object userIdObj = userMap.get("id");
                if (userIdObj instanceof Number) {
                    userId = ((Number) userIdObj).longValue();
                }
            }
            
            if (conversationId == null) {
                System.out.println("ERROR: No conversation ID provided");
                return ResponseEntity.badRequest().body(Map.of("error", "Conversation ID is required"));
            }
            
            if (userId == null) {
                System.out.println("ERROR: No user ID provided");
                return ResponseEntity.badRequest().body(Map.of("error", "User ID is required"));
            }
            
            final Long finalConvId = conversationId;
            final Long finalUserId = userId;
            
            System.out.println("Fetching conversation with ID: " + finalConvId);
            Conversation conversation = conversationService.getConversationById(finalConvId)
                    .orElseThrow(() -> new RuntimeException("Conversation not found with ID: " + finalConvId));
            
            System.out.println("Fetching user with ID: " + finalUserId);
            User user = userService.getUserById(finalUserId)
                    .orElseThrow(() -> new RuntimeException("User not found with ID: " + finalUserId));
            
            // Check daily message limit for FREE users (SRS requirement: 20 messages/day)
            LocalDate today = LocalDate.now();
            if (user.getLastMessageDate() == null || !user.getLastMessageDate().equals(today)) {
                // New day - reset counter
                user.setMessagesToday(0);
                user.setLastMessageDate(today);
            }
            
            if (subscriptionMiddleware.hasReachedDailyMessageLimit(user)) {
                System.out.println("User has reached daily message limit: " + user.getMessagesToday());
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of(
                    "error", "Daily message limit reached",
                    "message", "Free users are limited to 20 messages per day. Upgrade to Premium for unlimited messages.",
                    "limit", 20,
                    "current", user.getMessagesToday(),
                    "subscriptionTier", user.getSubscriptionTier().toString()
                ));
            }
            
            // Increment message count for FREE users
            if (user.getSubscriptionTier() == User.SubscriptionTier.FREE) {
                user.setMessagesToday(user.getMessagesToday() + 1);
                userService.save(user);
                System.out.println("Message count updated: " + user.getMessagesToday() + "/20");
            }
            
            // Create new message object
            Message message = new Message();
            message.setConversation(conversation);
            message.setUser(user);
            message.setContent((String) requestData.get("content"));
            message.setAiResponse((String) requestData.get("aiResponse"));
            message.setTimestamp(LocalDateTime.now());
            
            // Set message type
            String messageTypeStr = (String) requestData.getOrDefault("messageType", "USER");
            message.setMessageType(Message.MessageType.valueOf(messageTypeStr));
            
            // Set sender
            String senderStr = (String) requestData.getOrDefault("sender", "USER");
            message.setSender(Message.Sender.valueOf(senderStr));
            
            // Set optional fields
            if (requestData.get("tokens") != null) {
                message.setTokens(((Number) requestData.get("tokens")).intValue());
            }
            if (requestData.get("responseTime") != null) {
                message.setResponseTime(((Number) requestData.get("responseTime")).intValue());
            }
            
            System.out.println("Message object created:");
            System.out.println("  Content: " + message.getContent());
            System.out.println("  Type: " + message.getMessageType());
            System.out.println("  Sender: " + message.getSender());
            
            System.out.println("Saving message to database...");
            Message saved = messageService.saveMessage(message);
            System.out.println("✓ Message saved successfully with ID: " + saved.getId());
            
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            System.err.println("✗ ERROR creating message: " + e.getClass().getName());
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

    @PostMapping("/chat")
    public ResponseEntity<Map<String, Object>> sendChatMessage(@RequestBody Map<String, Object> request) {
        try {
            Long conversationId = Long.valueOf(request.get("conversationId").toString());
            String userMessage = request.get("message").toString();
            Long userId = Long.valueOf(request.get("userId").toString());

            // Get conversation and user
            Conversation conversation = conversationService.getConversationById(conversationId)
                    .orElseThrow(() -> new RuntimeException("Conversation not found"));
            User user = userService.getUserById(userId)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            // Save user message
            Message userMsg = new Message();
            userMsg.setConversation(conversation);
            userMsg.setUser(user);
            userMsg.setContent(userMessage);
            userMsg.setSender(Message.Sender.USER);
            userMsg.setTimestamp(LocalDateTime.now());
            Message savedUserMsg = messageService.saveMessage(userMsg);

            // Get AI response from Gemini
            String aiResponse = geminiAIService.generateResponse(userMessage);

            // Save AI response
            Message aiMsg = new Message();
            aiMsg.setConversation(conversation);
            aiMsg.setUser(user);
            aiMsg.setContent(aiResponse);
            aiMsg.setSender(Message.Sender.AI);
            aiMsg.setTimestamp(LocalDateTime.now());
            Message savedAiMsg = messageService.saveMessage(aiMsg);

            // Update conversation
            conversation.setUpdatedDate(LocalDateTime.now());
            conversationService.saveConversation(conversation);

            // Return both messages
            Map<String, Object> response = new HashMap<>();
            response.put("userMessage", savedUserMsg);
            response.put("aiMessage", savedAiMsg);
            response.put("success", true);

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    @PostMapping("/addMessage")
    public ResponseEntity<Message> addMessage(@RequestBody Message message) {
        return ResponseEntity.ok(messageService.saveMessage(message));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Message> getMessageById(@PathVariable Long id) {
        return messageService.getMessageById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping
    public ResponseEntity<Page<Message>> getMessages(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "timestamp") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDir) {
        
        Sort sort = sortDir.equalsIgnoreCase("ASC") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        return ResponseEntity.ok(messageService.getAllMessages(pageable));
    }

    @GetMapping("/allMessages")
    public ResponseEntity<List<Message>> getAllMessages() {
        return ResponseEntity.ok(messageService.getAllMessages());
    }

    @GetMapping("/conversation/{conversationId}")
    public ResponseEntity<List<Message>> getMessagesByConversation(@PathVariable Long conversationId) {
        Conversation conversation = conversationService.getConversationById(conversationId)
                .orElseThrow(() -> new RuntimeException("Conversation not found"));
        return ResponseEntity.ok(messageService.getMessagesByConversation(conversation));
    }

    @GetMapping("/conversation/{conversationId}/paginated")
    public ResponseEntity<Page<Message>> getMessagesByConversationPaginated(
            @PathVariable Long conversationId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "timestamp") String sortBy,
            @RequestParam(defaultValue = "ASC") String sortDir) {
        
        Conversation conversation = conversationService.getConversationById(conversationId)
                .orElseThrow(() -> new RuntimeException("Conversation not found"));
        Sort sort = sortDir.equalsIgnoreCase("ASC") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        return ResponseEntity.ok(messageService.getMessagesByConversation(conversation, pageable));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<Page<Message>> getMessagesByUser(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "timestamp") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDir) {
        
        User user = userService.getUserById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        Sort sort = sortDir.equalsIgnoreCase("ASC") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        return ResponseEntity.ok(messageService.getMessagesByUser(user, pageable));
    }

    @GetMapping("/conversation/{conversationId}/count")
    public ResponseEntity<Long> getMessageCount(@PathVariable Long conversationId) {
        Conversation conversation = conversationService.getConversationById(conversationId)
                .orElseThrow(() -> new RuntimeException("Conversation not found"));
        return ResponseEntity.ok(messageService.countMessagesByConversation(conversation));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Message> updateMessage(@PathVariable Long id, @RequestBody Message message) {
        return ResponseEntity.ok(messageService.updateMessage(id, message));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMessage(@PathVariable Long id) {
        messageService.deleteMessage(id);
        return ResponseEntity.ok().build();
    }
}