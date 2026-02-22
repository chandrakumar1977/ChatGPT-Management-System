package com.examly.springapp.dto;

public class RegisterRequest {
    private String username;
    private String email;
    private String password;
    private String role;
    private String subscriptionTier;
    private String aiPreferences;

    public RegisterRequest() {}

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public String getSubscriptionTier() {
        return subscriptionTier;
    }

    public void setSubscriptionTier(String subscriptionTier) {
        this.subscriptionTier = subscriptionTier;
    }

    public String getAiPreferences() {
        return aiPreferences;
    }

    public void setAiPreferences(String aiPreferences) {
        this.aiPreferences = aiPreferences;
    }
}
