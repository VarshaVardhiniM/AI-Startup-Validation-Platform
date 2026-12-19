package com.startup.validator.controller;

import com.startup.validator.model.ChatMessage;
import com.startup.validator.model.Idea;
import com.startup.validator.model.User;
import com.startup.validator.repository.AnalysisRepository;
import com.startup.validator.repository.ChatMessageRepository;
import com.startup.validator.repository.IdeaRepository;
import com.startup.validator.repository.UserRepository;
import com.startup.validator.service.GeminiService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    @Autowired
    private ChatMessageRepository chatMessageRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private IdeaRepository ideaRepository;

    @Autowired
    private AnalysisRepository analysisRepository;

    @Autowired
    private GeminiService geminiService;

    @PostMapping("/send")
    public ResponseEntity<?> sendMessage(@RequestBody Map<String, Object> payload, Authentication authentication) {
        String content = payload.get("content") != null ? payload.get("content").toString() : "";
        if (!StringUtils.hasText(content)) {
            return ResponseEntity.badRequest().body("Message content cannot be empty.");
        }

        Long selectedIdeaId = null;
        if (payload.get("ideaId") != null && StringUtils.hasText(payload.get("ideaId").toString())) {
            try {
                selectedIdeaId = Long.parseLong(payload.get("ideaId").toString());
            } catch (NumberFormatException ignored) {
                selectedIdeaId = null;
            }
        }

        User user = userRepository.findByUsername(authentication.getName()).orElseThrow();
        String context = buildMentorContext(user, selectedIdeaId);

        String aiResponseContent;
        try {
            aiResponseContent = geminiService.getMentorResponse(content.trim(), context);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body("AI Mentor is temporarily unavailable: " + e.getMessage());
        }

        ChatMessage userMessage = ChatMessage.builder()
                .user(user)
                .content(content.trim())
                .sender("USER")
                .timestamp(LocalDateTime.now())
                .build();
        chatMessageRepository.save(userMessage);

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
        User user = userRepository.findByUsername(authentication.getName()).orElseThrow();
        return ResponseEntity.ok(chatMessageRepository.findByUserOrderByTimestampAsc(user));
    }

    @DeleteMapping("/history")
    @Transactional
    public ResponseEntity<?> clearChatHistory(Authentication authentication) {
        User user = userRepository.findByUsername(authentication.getName()).orElseThrow();
        chatMessageRepository.deleteByUser(user);
        return ResponseEntity.ok("Conversation cleared.");
    }

    private String buildMentorContext(User user, Long selectedIdeaId) {
        Optional<Idea> ideaOpt = Optional.empty();
        if (selectedIdeaId != null) {
            ideaOpt = ideaRepository.findById(selectedIdeaId)
                    .filter(i -> i.getUser().getId().equals(user.getId()));
        }
        if (ideaOpt.isEmpty()) {
            ideaOpt = ideaRepository.findTopByUserOrderByCreatedAtDesc(user);
        }
        if (ideaOpt.isEmpty()) {
            return "The user is an aspiring entrepreneur looking for startup guidance.";
        }

        Idea idea = ideaOpt.get();
        StringBuilder sb = new StringBuilder();
        sb.append("Focused startup idea: ").append(idea.getName())
                .append(" | Industry: ").append(idea.getIndustry())
                .append(" | Target Audience: ").append(idea.getTargetAudience())
                .append(" | Revenue Model: ").append(idea.getRevenueModel())
                .append(" | Problem: ").append(idea.getProblemStatement())
                .append(" | Solution: ").append(idea.getDetailedDescription());

        analysisRepository.findByIdea(idea).ifPresent(analysis -> sb
                .append(" | Validation Score: ").append(analysis.getOverallScore()).append("%")
                .append(" | Key Recommendations: ").append(analysis.getRecommendations()));

        return sb.toString();
    }
}
