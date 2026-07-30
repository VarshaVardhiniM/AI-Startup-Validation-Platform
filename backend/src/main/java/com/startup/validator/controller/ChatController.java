package com.startup.validator.controller;

import com.startup.validator.model.ChatMessage;
import com.startup.validator.model.User;
import com.startup.validator.repository.ChatMessageRepository;
import com.startup.validator.repository.UserRepository;
import com.startup.validator.service.GeminiService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    @Autowired
    private ChatMessageRepository chatMessageRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private GeminiService geminiService;

    @PostMapping("/send")
    public ResponseEntity<?> sendMessage(@RequestBody ChatMessage message, Authentication authentication) {
        String username = authentication.getName();
        User user = userRepository.findByUsername(username).orElseThrow();
        
        message.setUser(user);
        message.setSender("USER");
        message.setTimestamp(LocalDateTime.now());
        chatMessageRepository.save(message);

        // For context, we could fetch user's last idea or just provide general guidance
        String context = "The user is an aspiring entrepreneur looking for startup guidance.";
        String aiResponseContent = geminiService.getMentorResponse(message.getContent(), context);

        ChatMessage aiMessage = ChatMessage.builder()
                .user(user)
                .content(aiResponseContent)
                .sender("AI")
                .timestamp(LocalDateTime.now())
                .build();
        
        chatMessageRepository.save(aiMessage);

        return ResponseEntity.ok(aiMessage);
    }

    @GetMapping("/history")
    public ResponseEntity<List<ChatMessage>> getChatHistory(Authentication authentication) {
        String username = authentication.getName();
        User user = userRepository.findByUsername(username).orElseThrow();
        return ResponseEntity.ok(chatMessageRepository.findByUserOrderByTimestampAsc(user));
    }
}
