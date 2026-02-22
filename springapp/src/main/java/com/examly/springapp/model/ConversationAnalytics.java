package com.examly.springapp.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "conversation_analytics")
public class ConversationAnalytics {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "conversation_id", nullable = false)
    private Conversation conversation;

    @Column(name = "response_time")
    private Integer responseTime;

    @Column(name = "user_satisfaction")
    private Integer userSatisfaction;

    @Column(name = "tokens_used")
    private Integer tokensUsed;

    @Column(name = "effectiveness_score")
    private Double effectivenessScore;

    @Column(name = "created_date", nullable = false, updatable = false)
    private LocalDateTime createdDate = LocalDateTime.now();

    public ConversationAnalytics() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Conversation getConversation() { return conversation; }
    public void setConversation(Conversation conversation) { this.conversation = conversation; }

    public Integer getResponseTime() { return responseTime; }
    public void setResponseTime(Integer responseTime) { this.responseTime = responseTime; }

    public Integer getUserSatisfaction() { return userSatisfaction; }
    public void setUserSatisfaction(Integer userSatisfaction) { this.userSatisfaction = userSatisfaction; }

    public Integer getTokensUsed() { return tokensUsed; }
    public void setTokensUsed(Integer tokensUsed) { this.tokensUsed = tokensUsed; }

    public Double getEffectivenessScore() { return effectivenessScore; }
    public void setEffectivenessScore(Double effectivenessScore) { this.effectivenessScore = effectivenessScore; }

    public LocalDateTime getCreatedDate() { return createdDate; }
    public void setCreatedDate(LocalDateTime createdDate) { this.createdDate = createdDate; }
}
