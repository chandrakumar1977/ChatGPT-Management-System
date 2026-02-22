package com.examly.springapp.controller;

import com.examly.springapp.service.GeminiAIService;
import com.examly.springapp.service.GroqAIService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/chat")
@CrossOrigin(origins = "http://localhost:3000")
public class ChatController {

    @Value("${app.llm.provider:gemini}")
    private String provider;

    @Autowired
    private GeminiAIService geminiAIService;

    @Autowired
    private GroqAIService groqAIService;

    @PostMapping("/send")
    public ResponseEntity<Map<String, Object>> sendMessage(@RequestBody Map<String, String> request) {
        try {
            String userMessage = request.get("message");
            
            if (userMessage == null || userMessage.trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Message is required"));
            }

            System.out.println("User message: " + userMessage);
            
            // Call Gemini AI directly - NO DATABASE
            String aiResponse;
            if ("groq".equalsIgnoreCase(provider)) {
                aiResponse = groqAIService.generateResponse(userMessage);
            } else {
                aiResponse = geminiAIService.generateResponse(userMessage);
            }
            
            System.out.println("AI response: " + aiResponse);

            // Return both messages
            Map<String, Object> response = new HashMap<>();
            response.put("userMessage", userMessage);
            response.put("aiResponse", aiResponse);
            response.put("success", true);

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            System.err.println("Error in chat: " + e.getMessage());
            e.printStackTrace();
            
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY).body(errorResponse);
        }
    }

    @GetMapping("/test")
    public ResponseEntity<String> test() {
        return ResponseEntity.ok("Chat Controller is working!");
    }
}
