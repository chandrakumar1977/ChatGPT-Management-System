package com.examly.springapp.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String username;

    @Column(nullable = false, unique = true, length = 100)
    private String email;

    @Column(name = "password_hash", nullable = false, length = 255)
    private String passwordHash;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private Role role;

    @Enumerated(EnumType.STRING)
    @Column(name = "subscription_tier", nullable = false, length = 20)
    private SubscriptionTier subscriptionTier = SubscriptionTier.FREE;

    @Lob
    @Column(name = "ai_preferences")
    private String aiPreferences;

    @Column(name = "created_date", nullable = false, updatable = false)
    private LocalDateTime createdDate = LocalDateTime.now();

    @Column(name = "last_login")
    private LocalDateTime lastLogin;

    @Column(name = "is_active", nullable = false)
    private Boolean isActive = true;

    // Usage tracking fields for FREE tier limits
    @Column(name = "messages_today")
    private Integer messagesToday = 0;

    @Column(name = "last_message_date")
    private LocalDate lastMessageDate;

    @Column(name = "exports_today")
    private Integer exportsToday = 0;

    @Column(name = "last_export_date")
    private LocalDate lastExportDate;

    @Column(name = "prompts_created_today")
    private Integer promptsCreatedToday = 0;

    @Column(name = "last_prompt_date")
    private LocalDate lastPromptDate;

    // Enterprise fields
    @Column(name = "company_name")
    private String companyName;

    @Column(name = "team_size")
    private Integer teamSize;

    @Column(name = "subscription_start_date")
    private LocalDateTime subscriptionStartDate;

    @Column(name = "subscription_end_date")
    private LocalDateTime subscriptionEndDate;

    @Column(name = "api_key", length = 100)
    private String apiKey;

    @Column(name = "api_calls_today")
    private Integer apiCallsToday = 0;

    @Column(name = "last_api_call_date")
    private LocalDate lastApiCallDate;

    public enum Role {
        FREE_USER,
        PREMIUM_USER,
        DEVELOPER,
        PROMPT_ENGINEER,
        AI_RESEARCHER,
        CONTENT_MODERATOR,
        ADMIN
    }

    public enum SubscriptionTier {
        FREE,
        PREMIUM,
        ENTERPRISE
    }

    // Getters and Setters

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }

    public Role getRole() { return role; }
    public void setRole(Role role) { this.role = role; }

    public SubscriptionTier getSubscriptionTier() { return subscriptionTier; }
    public void setSubscriptionTier(SubscriptionTier subscriptionTier) { this.subscriptionTier = subscriptionTier; }

    public String getAiPreferences() { return aiPreferences; }
    public void setAiPreferences(String aiPreferences) { this.aiPreferences = aiPreferences; }

    public LocalDateTime getCreatedDate() { return createdDate; }
    public void setCreatedDate(LocalDateTime createdDate) { this.createdDate = createdDate; }

    public LocalDateTime getLastLogin() { return lastLogin; }
    public void setLastLogin(LocalDateTime lastLogin) { this.lastLogin = lastLogin; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }

    public Integer getMessagesToday() { return messagesToday; }
    public void setMessagesToday(Integer messagesToday) { this.messagesToday = messagesToday; }

    public LocalDate getLastMessageDate() { return lastMessageDate; }
    public void setLastMessageDate(LocalDate lastMessageDate) { this.lastMessageDate = lastMessageDate; }

    public Integer getExportsToday() { return exportsToday; }
    public void setExportsToday(Integer exportsToday) { this.exportsToday = exportsToday; }

    public LocalDate getLastExportDate() { return lastExportDate; }
    public void setLastExportDate(LocalDate lastExportDate) { this.lastExportDate = lastExportDate; }

    public Integer getPromptsCreatedToday() { return promptsCreatedToday; }
    public void setPromptsCreatedToday(Integer promptsCreatedToday) { this.promptsCreatedToday = promptsCreatedToday; }

    public LocalDate getLastPromptDate() { return lastPromptDate; }
    public void setLastPromptDate(LocalDate lastPromptDate) { this.lastPromptDate = lastPromptDate; }

    // Enterprise getters and setters

    public String getCompanyName() { return companyName; }
    public void setCompanyName(String companyName) { this.companyName = companyName; }

    public Integer getTeamSize() { return teamSize; }
    public void setTeamSize(Integer teamSize) { this.teamSize = teamSize; }

    public LocalDateTime getSubscriptionStartDate() { return subscriptionStartDate; }
    public void setSubscriptionStartDate(LocalDateTime subscriptionStartDate) { this.subscriptionStartDate = subscriptionStartDate; }

    public LocalDateTime getSubscriptionEndDate() { return subscriptionEndDate; }
    public void setSubscriptionEndDate(LocalDateTime subscriptionEndDate) { this.subscriptionEndDate = subscriptionEndDate; }

    public String getApiKey() { return apiKey; }
    public void setApiKey(String apiKey) { this.apiKey = apiKey; }

    public Integer getApiCallsToday() { return apiCallsToday; }
    public void setApiCallsToday(Integer apiCallsToday) { this.apiCallsToday = apiCallsToday; }

    public LocalDate getLastApiCallDate() { return lastApiCallDate; }
    public void setLastApiCallDate(LocalDate lastApiCallDate) { this.lastApiCallDate = lastApiCallDate; }
}