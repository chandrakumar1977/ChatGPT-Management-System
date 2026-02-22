package com.examly.springapp.service;

import com.examly.springapp.model.Message;
import com.examly.springapp.model.Conversation;
import com.examly.springapp.model.User;
import com.examly.springapp.repository.MessageRepository;
import com.examly.springapp.repository.ConversationRepository;
import com.examly.springapp.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class MessageService {

    @Autowired
    private MessageRepository messageRepository;

    @Autowired
    private ConversationRepository conversationRepository;

    @Autowired
    private UserRepository userRepository;

    public Message saveMessage(Message message) {
        if (message.getTimestamp() == null) {
            message.setTimestamp(LocalDateTime.now());
        }
        return messageRepository.save(message);
    }

    public Optional<Message> getMessageById(Long id) {
        return messageRepository.findById(id);
    }

    public List<Message> getAllMessages() {
        return messageRepository.findAll();
    }

    public Page<Message> getAllMessages(Pageable pageable) {
        return messageRepository.findAllByOrderByTimestampDesc(pageable);
    }

    public List<Message> getMessagesByConversation(Conversation conversation) {
        return messageRepository.findByConversationOrderByTimestampAsc(conversation);
    }

    public Page<Message> getMessagesByConversation(Conversation conversation, Pageable pageable) {
        return messageRepository.findByConversation(conversation, pageable);
    }

    public Page<Message> getMessagesByUser(User user, Pageable pageable) {
        return messageRepository.findByUser(user, pageable);
    }

    public Long countMessagesByConversation(Conversation conversation) {
        return messageRepository.countByConversation(conversation);
    }

    public void deleteMessage(Long id) {
        messageRepository.deleteById(id);
    }

    public Message updateMessage(Long id, Message updatedMessage) {
        return messageRepository.findById(id).map(message -> {
            if (updatedMessage.getConversation() != null && updatedMessage.getConversation().getId() != null) {
                Conversation conv = conversationRepository.findById(updatedMessage.getConversation().getId())
                    .orElseThrow(() -> new RuntimeException("Conversation not found"));
                message.setConversation(conv);
            }

            if (updatedMessage.getUser() != null && updatedMessage.getUser().getId() != null) {
                User user = userRepository.findById(updatedMessage.getUser().getId())
                    .orElseThrow(() -> new RuntimeException("User not found"));
                message.setUser(user);
            }

            message.setContent(updatedMessage.getContent());
            message.setMessageType(updatedMessage.getMessageType());
            message.setAiResponse(updatedMessage.getAiResponse());
            message.setTokens(updatedMessage.getTokens());
            message.setResponseTime(updatedMessage.getResponseTime());

            return messageRepository.save(message);
        }).orElseThrow(() -> new RuntimeException("Message with id " + id + " not found"));
    }
}