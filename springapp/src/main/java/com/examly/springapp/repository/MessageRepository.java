package com.examly.springapp.repository;

import com.examly.springapp.model.Message;
import com.examly.springapp.model.Conversation;
import com.examly.springapp.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MessageRepository extends JpaRepository<Message, Long> {
    Page<Message> findByConversation(Conversation conversation, Pageable pageable);
    Page<Message> findByUser(User user, Pageable pageable);
    Page<Message> findAllByOrderByTimestampDesc(Pageable pageable);
    List<Message> findByConversationOrderByTimestampAsc(Conversation conversation);
    Long countByConversation(Conversation conversation);
    Long countByUserId(Long userId);
    void deleteByConversation(Conversation conversation);
}