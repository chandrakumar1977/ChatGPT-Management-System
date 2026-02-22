package com.examly.springapp.controller;

import com.examly.springapp.configuration.JWTUtil;
import com.examly.springapp.model.User;
import com.examly.springapp.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:3000")
public class AuthController {

    @Autowired
    private UserService userService;

    @Autowired
    private JWTUtil jwtUtil;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User user) {
        try {
            if (userService.existsByEmail(user.getEmail())) {
                return ResponseEntity.badRequest().body(Map.of("error", "Email already exists"));
            }
            if (userService.existsByUsername(user.getUsername())) {
                return ResponseEntity.badRequest().body(Map.of("error", "Username already exists"));
            }

            user.setPasswordHash(passwordEncoder.encode(user.getPasswordHash()));
            
            // Set default role if not provided
            if (user.getRole() == null) {
                user.setRole(User.Role.FREE_USER);
            }
            
            // Set subscription tier based on role - ALWAYS set it based on role
            if (user.getRole() == User.Role.PREMIUM_USER) {
                user.setSubscriptionTier(User.SubscriptionTier.PREMIUM);
                System.out.println("✓ Setting PREMIUM subscription tier for user: " + user.getUsername());
            } else if (user.getRole() == User.Role.ADMIN) {
                user.setSubscriptionTier(User.SubscriptionTier.ENTERPRISE);
                System.out.println("✓ Setting ENTERPRISE subscription tier for admin: " + user.getUsername());
            } else {
                user.setSubscriptionTier(User.SubscriptionTier.FREE);
                System.out.println("✓ Setting FREE subscription tier for user: " + user.getUsername());
            }
            
            user.setCreatedDate(LocalDateTime.now());
            user.setIsActive(true);

            User savedUser = userService.saveUser(user);
            
            System.out.println("✓ User registered - Role: " + savedUser.getRole() + ", Tier: " + savedUser.getSubscriptionTier());

            String token = jwtUtil.generateToken(
                    savedUser.getEmail(),
                    List.of(new SimpleGrantedAuthority("ROLE_" + savedUser.getRole().name()))
            );

            Map<String, Object> response = new HashMap<>();
            response.put("token", token);
            
            Map<String, Object> userMap = new HashMap<>();
            userMap.put("id", savedUser.getId());
            userMap.put("username", savedUser.getUsername());
            userMap.put("email", savedUser.getEmail());
            userMap.put("role", savedUser.getRole());
            userMap.put("subscriptionTier", savedUser.getSubscriptionTier());
            userMap.put("messagesToday", savedUser.getMessagesToday() != null ? savedUser.getMessagesToday() : 0);
            userMap.put("promptsCreatedToday", savedUser.getPromptsCreatedToday() != null ? savedUser.getPromptsCreatedToday() : 0);
            
            response.put("user", userMap);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            e.printStackTrace();
            System.err.println("Registration error: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Registration failed: " + e.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credentials) {
        try {
            String emailOrUsername = credentials.get("email");
            String password = credentials.get("password");

            if (emailOrUsername == null || password == null) {
                return ResponseEntity.badRequest().body(Map.of("error", "Email and password are required"));
            }

            Optional<User> userOptional = userService.getUserByEmail(emailOrUsername);
            if (userOptional.isEmpty()) {
                userOptional = userService.getUserByUsername(emailOrUsername);
            }

            if (userOptional.isEmpty()) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of("error", "Invalid credentials"));
            }

            User user = userOptional.get();

            if (!user.getIsActive()) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(Map.of("error", "Account is inactive"));
            }

            if (!passwordEncoder.matches(password, user.getPasswordHash())) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of("error", "Invalid credentials"));
            }
            
            // ALWAYS sync subscription tier with role on login
            User.SubscriptionTier correctTier;
            if (user.getRole() == User.Role.PREMIUM_USER) {
                correctTier = User.SubscriptionTier.PREMIUM;
            } else if (user.getRole() == User.Role.ADMIN) {
                correctTier = User.SubscriptionTier.ENTERPRISE;
            } else {
                correctTier = User.SubscriptionTier.FREE;
            }
            
            // Update if different or null
            if (user.getSubscriptionTier() == null || user.getSubscriptionTier() != correctTier) {
                user.setSubscriptionTier(correctTier);
                userService.save(user);
                System.out.println("✓ Synced user " + user.getUsername() + " - Role: " + user.getRole() + " → Tier: " + correctTier);
            }

            userService.updateLastLogin(user.getId());

            String token = jwtUtil.generateToken(
                    user.getEmail(),
                    List.of(new SimpleGrantedAuthority("ROLE_" + user.getRole().name()))
            );

            Map<String, Object> response = new HashMap<>();
            response.put("token", token);
            
            Map<String, Object> userMap = new HashMap<>();
            userMap.put("id", user.getId());
            userMap.put("username", user.getUsername());
            userMap.put("email", user.getEmail());
            userMap.put("role", user.getRole());
            userMap.put("subscriptionTier", user.getSubscriptionTier());
            userMap.put("aiPreferences", user.getAiPreferences() != null ? user.getAiPreferences() : "");
            userMap.put("messagesToday", user.getMessagesToday() != null ? user.getMessagesToday() : 0);
            userMap.put("promptsCreatedToday", user.getPromptsCreatedToday() != null ? user.getPromptsCreatedToday() : 0);
            
            response.put("user", userMap);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            e.printStackTrace();
            System.err.println("Login error: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Login failed: " + e.getMessage()));
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout() {
        return ResponseEntity.ok(Map.of("message", "Logged out successfully"));
    }

    @GetMapping("/validate")
    public ResponseEntity<?> validateToken(@RequestHeader("Authorization") String authHeader) {
        try {
            if (authHeader != null && authHeader.startsWith("Bearer ")) {
                String token = authHeader.substring(7);
                String email = jwtUtil.extractUsername(token);
                
                if (email != null && !jwtUtil.isExpired(token)) {
                    Optional<User> userOptional = userService.getUserByEmail(email);
                    if (userOptional.isPresent()) {
                        User user = userOptional.get();
                        return ResponseEntity.ok(Map.of(
                            "valid", true,
                            "user", Map.of(
                                "id", user.getId(),
                                "username", user.getUsername(),
                                "email", user.getEmail(),
                                "role", user.getRole(),
                                "subscriptionTier", user.getSubscriptionTier()
                            )
                        ));
                    }
                }
            }
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("valid", false, "error", "Invalid token"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("valid", false, "error", "Token validation failed"));
        }
    }

    @PostMapping("/change-password")
    public ResponseEntity<?> changePassword(@RequestBody Map<String, String> passwordData,
                                           @RequestHeader("Authorization") String authHeader) {
        try {
            String token = authHeader.substring(7);
            String email = jwtUtil.extractUsername(token);
            
            Optional<User> userOptional = userService.getUserByEmail(email);
            if (userOptional.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "User not found"));
            }

            User user = userOptional.get();
            String oldPassword = passwordData.get("oldPassword");
            String newPassword = passwordData.get("newPassword");

            if (!passwordEncoder.matches(oldPassword, user.getPasswordHash())) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of("error", "Current password is incorrect"));
            }

            user.setPasswordHash(passwordEncoder.encode(newPassword));
            userService.saveUser(user);

            return ResponseEntity.ok(Map.of("message", "Password changed successfully"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Password change failed: " + e.getMessage()));
        }
    }
}
