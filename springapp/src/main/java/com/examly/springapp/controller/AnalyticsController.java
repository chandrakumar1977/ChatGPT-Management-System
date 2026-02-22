package com.examly.springapp.controller;

import com.examly.springapp.model.Conversation;
import com.examly.springapp.model.ConversationAnalytics;
import com.examly.springapp.service.AnalyticsService;
import com.examly.springapp.service.ConversationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/analytics")
@CrossOrigin(origins = "http://localhost:3000")
public class AnalyticsController {

    @Autowired
    private AnalyticsService analyticsService;

    @Autowired
    private ConversationService conversationService;

    @PostMapping
    public ResponseEntity<ConversationAnalytics> createAnalytics(@RequestBody ConversationAnalytics analytics) {
        return ResponseEntity.ok(analyticsService.createAnalytics(analytics));
    }

    @GetMapping("/conversation/{conversationId}")
    public ResponseEntity<ConversationAnalytics> getAnalyticsByConversation(@PathVariable Long conversationId) {
        Conversation conversation = conversationService.getConversationById(conversationId)
                .orElseThrow(() -> new RuntimeException("Conversation not found"));
        return analyticsService.getAnalyticsByConversation(conversation)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/overall")
    public ResponseEntity<Map<String, Object>> getOverallAnalytics() {
        return ResponseEntity.ok(analyticsService.getOverallAnalytics());
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<Map<String, Object>> getUserAnalytics(@PathVariable Long userId) {
        return ResponseEntity.ok(analyticsService.getUserAnalytics(userId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ConversationAnalytics> updateAnalytics(@PathVariable Long id, @RequestBody ConversationAnalytics analytics) {
        return ResponseEntity.ok(analyticsService.updateAnalytics(id, analytics));
    }
}
