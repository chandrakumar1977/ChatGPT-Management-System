package com.examly.springapp.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "messages")
public class Message {

@Id
@GeneratedValue(strategy = GenerationType.IDENTITY)
private Long id;

@ManyToOne
@JoinColumn(name = "conversation_id", nullable = false)
private Conversation conversation;

@ManyToOne
@JoinColumn(name = "user_id", nullable = false)
private User user;

@Lob
@Column(nullable = false)
private String content;

@Enumerated(EnumType.STRING)
@Column(name = "message_type", nullable = false, length = 20)
private MessageType messageType;

@Enumerated(EnumType.STRING)
@Column(name = "sender", length = 20)
private Sender sender;

@Lob
@Column(name = "ai_response")
private String aiResponse;

@Column(nullable = false)
private LocalDateTime timestamp = LocalDateTime.now();

private Integer tokens;

@Column(name = "response_time")
private Integer responseTime;

public enum MessageType {
USER,
ASSISTANT,
SYSTEM
}

public enum Sender {
USER,
AI,
SYSTEM
}

public Long getId() { return id; }
public void setId(Long id) { this.id = id; }

public Conversation getConversation() { return conversation; }
public void setConversation(Conversation conversation) { this.conversation = conversation; }

public User getUser() { return user; }
public void setUser(User user) { this.user = user; }

public String getContent() { return content; }
public void setContent(String content) { this.content = content; }

public MessageType getMessageType() { return messageType; }
public void setMessageType(MessageType messageType) { this.messageType = messageType; }

public Sender getSender() { return sender; }
public void setSender(Sender sender) { this.sender = sender; }

public String getAiResponse() { return aiResponse; }
public void setAiResponse(String aiResponse) { this.aiResponse = aiResponse; }

public LocalDateTime getTimestamp() { return timestamp; }
public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }

public Integer getTokens() { return tokens; }
public void setTokens(Integer tokens) { this.tokens = tokens; }

public Integer getResponseTime() { return responseTime; }
public void setResponseTime(Integer responseTime) { this.responseTime = responseTime; }
}