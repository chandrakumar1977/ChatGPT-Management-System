package com.examly.springapp.service;

import com.examly.springapp.model.Conversation;
import com.examly.springapp.model.User;
import com.examly.springapp.repository.ConversationRepository;
import com.examly.springapp.repository.MessageRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
@Transactional
public class ConversationService {

    @Autowired
    private ConversationRepository conversationRepository;
    
    @Autowired
    private MessageRepository messageRepository;

    public Conversation saveConversation(Conversation conversation) {
        try {
            if (conversation.getCreatedDate() == null) {
                conversation.setCreatedDate(LocalDateTime.now());
            }
            conversation.setUpdatedDate(LocalDateTime.now());
            
            System.out.println("ConversationService: Saving conversation with title: " + conversation.getTitle());
            System.out.println("ConversationService: User ID: " + (conversation.getUser() != null ? conversation.getUser().getId() : "null"));
            
            Conversation saved = conversationRepository.save(conversation);
            
            System.out.println("ConversationService: Successfully saved with ID: " + saved.getId());
            return saved;
        } catch (Exception e) {
            System.err.println("ConversationService ERROR: " + e.getClass().getName());
            System.err.println("ConversationService ERROR Message: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    public Optional<Conversation> getConversationById(Long id) {
        return conversationRepository.findById(id);
    }

    public Page<Conversation> getAllConversations(Pageable pageable) {
        return conversationRepository.findAll(pageable);
    }

    public Page<Conversation> getConversationsByUser(User user, Pageable pageable) {
        return conversationRepository.findByUser(user, pageable);
    }

    public Page<Conversation> getConversationsByCategory(String category, Pageable pageable) {
        return conversationRepository.findByCategory(category, pageable);
    }

    public Page<Conversation> getPublicConversations(Pageable pageable) {
        return conversationRepository.findByIsPublicTrue(pageable);
    }

    public Page<Conversation> searchConversations(String title, Pageable pageable) {
        return conversationRepository.findByTitleContainingIgnoreCase(title, pageable);
    }

    public Page<Conversation> searchUserConversations(User user, String keyword, Pageable pageable) {
        return conversationRepository.searchByUserAndKeyword(user, keyword, pageable);
    }

    public Long countUserConversations(User user) {
        return conversationRepository.countByUser(user);
    }

    public Conversation updateConversation(Long id, Conversation conversationDetails) {
        Conversation conversation = conversationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Conversation not found"));
        
        conversation.setTitle(conversationDetails.getTitle());
        conversation.setContext(conversationDetails.getContext());
        conversation.setCategory(conversationDetails.getCategory());
        conversation.setIsPublic(conversationDetails.getIsPublic());
        conversation.setIsCollaborative(conversationDetails.getIsCollaborative());
        conversation.setAiModel(conversationDetails.getAiModel());
        conversation.setUpdatedDate(LocalDateTime.now());
        
        return conversationRepository.save(conversation);
    }

    public void deleteConversation(Long id) {
        // First, get the conversation
        Conversation conversation = conversationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Conversation not found with id: " + id));
        
        System.out.println("ConversationService: Deleting conversation with ID: " + id);
        System.out.println("ConversationService: Conversation title: " + conversation.getTitle());
        
        // Delete all messages associated with this conversation first
        System.out.println("ConversationService: Deleting associated messages...");
        messageRepository.deleteByConversation(conversation);
        System.out.println("ConversationService: Messages deleted successfully");
        
        // Now delete the conversation
        System.out.println("ConversationService: Deleting conversation...");
        conversationRepository.deleteById(id);
        System.out.println("ConversationService: Conversation deleted successfully");
    }

    public void incrementMessageCount(Long conversationId) {
        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new RuntimeException("Conversation not found"));
        conversation.setTotalMessages(conversation.getTotalMessages() + 1);
        conversation.setUpdatedDate(LocalDateTime.now());
        conversationRepository.save(conversation);
    }
}
