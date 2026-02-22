package com.examly.springapp.repository;

import com.examly.springapp.model.Conversation;
import com.examly.springapp.model.ConversationThread;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ConversationThreadRepository extends JpaRepository<ConversationThread, Long> {
    List<ConversationThread> findByConversation(Conversation conversation);
    List<ConversationThread> findByConversationAndIsActiveTrue(Conversation conversation);
    List<ConversationThread> findByParentThread(ConversationThread parentThread);
}
