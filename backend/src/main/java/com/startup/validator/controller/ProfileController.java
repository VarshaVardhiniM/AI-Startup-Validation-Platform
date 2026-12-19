package com.startup.validator.controller;

import com.startup.validator.model.User;
import com.startup.validator.repository.IdeaRepository;
import com.startup.validator.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private IdeaRepository ideaRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @GetMapping
    public ResponseEntity<?> getProfile(Authentication authentication) {
        User user = userRepository.findByUsername(authentication.getName()).orElseThrow();
        Map<String, Object> profile = new HashMap<>();
        profile.put("id", user.getId());
        profile.put("username", user.getUsername());
        profile.put("email", user.getEmail());
        profile.put("role", user.getRole().name());
        profile.put("totalIdeas", ideaRepository.countByUser(user));
        return ResponseEntity.ok(profile);
    }

    @PutMapping
    public ResponseEntity<?> updateProfile(@RequestBody Map<String, String> body, Authentication authentication) {
        User user = userRepository.findByUsername(authentication.getName()).orElseThrow();

        String newEmail = body.get("email");
        if (StringUtils.hasText(newEmail) && !newEmail.trim().equalsIgnoreCase(user.getEmail())) {
            String trimmedEmail = newEmail.trim();
            if (userRepository.existsByEmail(trimmedEmail)) {
                return ResponseEntity.badRequest().body("Error: Email is already in use by another account.");
            }
            user.setEmail(trimmedEmail);
        }

        String currentPassword = body.get("currentPassword");
        String newPassword = body.get("newPassword");
        if (StringUtils.hasText(newPassword)) {
            if (!StringUtils.hasText(currentPassword) || !passwordEncoder.matches(currentPassword, user.getPassword())) {
                return ResponseEntity.badRequest().body("Error: Current password is incorrect.");
            }
            if (newPassword.trim().length() < 6) {
                return ResponseEntity.badRequest().body("Error: New password must be at least 6 characters.");
            }
            user.setPassword(passwordEncoder.encode(newPassword.trim()));
        }

        userRepository.save(user);

        Map<String, Object> response = new HashMap<>();
        response.put("id", user.getId());
        response.put("username", user.getUsername());
        response.put("email", user.getEmail());
        response.put("role", user.getRole().name());
        response.put("message", "Profile updated successfully.");
        return ResponseEntity.ok(response);
    }
}
