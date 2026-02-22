package com.examly.springapp.controller;

import com.examly.springapp.model.Conversation;
import com.examly.springapp.model.Prompt;
import com.examly.springapp.model.User;
import com.examly.springapp.service.ConversationService;
import com.examly.springapp.service.PromptService;
import com.examly.springapp.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/search")
@CrossOrigin(origins = "http://localhost:3000")
public class SearchController {

    @Autowired
    private ConversationService conversationService;

    @Autowired
    private PromptService promptService;

    @Autowired
    private UserService userService;

    @GetMapping
    public ResponseEntity<Map<String, Object>> globalSearch(
            @RequestParam String query,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        
        Pageable pageable = PageRequest.of(page, size, Sort.by("updatedDate").descending());
        
        Map<String, Object> results = new HashMap<>();
        results.put("conversations", conversationService.searchConversations(query, pageable));
        results.put("prompts", promptService.searchPrompts(query, pageable));
        
        return ResponseEntity.ok(results);
    }

    @GetMapping("/conversations")
    public ResponseEntity<Page<Conversation>> searchConversations(
            @RequestParam String query,
            @RequestParam(required = false) Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "updatedDate") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDir) {
        
        Sort sort = sortDir.equalsIgnoreCase("ASC") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        if (userId != null) {
            User user = userService.getUserById(userId)
                    .orElseThrow(() -> new RuntimeException("User not found"));
            return ResponseEntity.ok(conversationService.searchUserConversations(user, query, pageable));
        }
        
        return ResponseEntity.ok(conversationService.searchConversations(query, pageable));
    }

    @GetMapping("/prompts")
    public ResponseEntity<Page<Prompt>> searchPrompts(
            @RequestParam String query,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdDate") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDir) {
        
        Sort sort = sortDir.equalsIgnoreCase("ASC") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        return ResponseEntity.ok(promptService.searchPrompts(query, pageable));
    }
}
