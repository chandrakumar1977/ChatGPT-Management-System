package com.examly.springapp.controller;

import com.examly.springapp.middleware.SubscriptionMiddleware;
import com.examly.springapp.model.Prompt;
import com.examly.springapp.model.User;
import com.examly.springapp.service.PromptService;
import com.examly.springapp.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/prompts")
@CrossOrigin(origins = "http://localhost:3000")
public class PromptController {

    @Autowired
    private PromptService promptService;

    @Autowired
    private UserService userService;
    
    @Autowired
    private SubscriptionMiddleware subscriptionMiddleware;

    @PostMapping
    public ResponseEntity<?> createPrompt(@RequestBody Prompt prompt) {
        try {
            // Get user from prompt
            User user = prompt.getUser();
            if (user != null && user.getId() != null) {
                user = userService.getUserById(user.getId())
                    .orElseThrow(() -> new RuntimeException("User not found"));
                
                // Check daily prompt creation limit (SRS requirement)
                LocalDate today = LocalDate.now();
                if (user.getLastPromptDate() == null || !user.getLastPromptDate().equals(today)) {
                    // New day - reset counter
                    user.setPromptsCreatedToday(0);
                    user.setLastPromptDate(today);
                }
                
                if (subscriptionMiddleware.hasReachedDailyPromptLimit(user)) {
                    int limit = subscriptionMiddleware.getDailyPromptLimit(user);
                    return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of(
                        "error", "Daily prompt creation limit reached",
                        "message", String.format("You've reached your limit of %d prompts per day. %s", 
                            limit,
                            user.getSubscriptionTier() == User.SubscriptionTier.FREE 
                                ? "Upgrade to Premium for 100 prompts per day!" 
                                : ""),
                        "limit", limit,
                        "current", user.getPromptsCreatedToday(),
                        "subscriptionTier", user.getSubscriptionTier().toString()
                    ));
                }
                
                // Increment prompt counter
                user.setPromptsCreatedToday(user.getPromptsCreatedToday() + 1);
                userService.save(user);
                System.out.println("Prompt count updated: " + user.getPromptsCreatedToday() + "/" + subscriptionMiddleware.getDailyPromptLimit(user));
            }
            
            return ResponseEntity.ok(promptService.createPrompt(prompt));
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<Prompt> getPromptById(@PathVariable Long id) {
        return promptService.getPromptById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping
    public ResponseEntity<Page<Prompt>> getPrompts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdDate") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDir,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long userId,
            @RequestParam(required = false) Boolean publicOnly) {
        
        Sort sort = sortDir.equalsIgnoreCase("ASC") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);

        User user = null;
        if (userId != null) {
            user = userService.getUserById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        }

        return ResponseEntity.ok(promptService.getFilteredPrompts(user, category, search, publicOnly, pageable));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<Page<Prompt>> getUserPrompts(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdDate") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDir) {
        
        User user = userService.getUserById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        Sort sort = sortDir.equalsIgnoreCase("ASC") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        return ResponseEntity.ok(promptService.getPromptsByUser(user, pageable));
    }

    @GetMapping("/public")
    public ResponseEntity<Page<Prompt>> getPublicPrompts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "usageCount") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDir) {
        
        Sort sort = sortDir.equalsIgnoreCase("ASC") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        return ResponseEntity.ok(promptService.getPublicPrompts(pageable));
    }

    @GetMapping("/top")
    public ResponseEntity<List<Prompt>> getTopPrompts() {
        return ResponseEntity.ok(promptService.getTopPrompts());
    }

    @PutMapping("/{id}")
    public ResponseEntity<Prompt> updatePrompt(@PathVariable Long id, @RequestBody Prompt prompt) {
        return ResponseEntity.ok(promptService.updatePrompt(id, prompt));
    }

    @PutMapping("/{id}/increment-usage")
    public ResponseEntity<Void> incrementUsageCount(@PathVariable Long id) {
        promptService.incrementUsageCount(id);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePrompt(@PathVariable Long id) {
        promptService.deletePrompt(id);
        return ResponseEntity.ok().build();
    }
}
