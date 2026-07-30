package com.startup.validator.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.startup.validator.model.AnalysisResult;
import com.startup.validator.model.Idea;
import com.startup.validator.model.User;
import com.startup.validator.repository.AnalysisRepository;
import com.startup.validator.repository.IdeaRepository;
import com.startup.validator.repository.UserRepository;
import com.startup.validator.service.GeminiService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ideas")
public class IdeaController {

    @Autowired
    private IdeaRepository ideaRepository;

    @Autowired
    private AnalysisRepository analysisRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private GeminiService geminiService;

    @Autowired
    private ObjectMapper objectMapper;

    @PostMapping("/submit")
    public ResponseEntity<?> submitIdea(@RequestBody Idea idea, Authentication authentication) {
        String username = authentication.getName();
        User user = userRepository.findByUsername(username).orElseThrow();
        idea.setUser(user);
        
        Idea savedIdea = ideaRepository.save(idea);

        try {
            String jsonResult = geminiService.analyzeIdea(savedIdea);
            // Clean JSON string if Gemini adds markdown blocks
            jsonResult = jsonResult.replaceAll("```json", "").replaceAll("```", "").trim();
            
            Map<String, Object> resultMap = objectMapper.readValue(jsonResult, Map.class);
            
            AnalysisResult analysis = AnalysisResult.builder()
                    .idea(savedIdea)
                    .overallScore(Integer.parseInt(resultMap.get("overallScore").toString()))
                    .summary(resultMap.get("summary").toString())
                    .strengths(resultMap.get("strengths").toString())
                    .weaknesses(resultMap.get("weaknesses").toString())
                    .opportunities(resultMap.get("opportunities").toString())
                    .threats(resultMap.get("threats").toString())
                    .marketDemand(resultMap.get("marketDemand").toString())
                    .competitorAnalysis(resultMap.get("competitorAnalysis").toString())
                    .recommendations(resultMap.get("recommendations").toString())
                    .build();

            analysisRepository.save(analysis);
            return ResponseEntity.ok(analysis);
            
        } catch (Exception e) {
            e.printStackTrace(); // Log full stack trace
            return ResponseEntity.internalServerError().body("Error parsing AI response: " + e.getMessage());
        }
    }

    @GetMapping("/history")
    public ResponseEntity<List<Idea>> getHistory(Authentication authentication) {
        String username = authentication.getName();
        User user = userRepository.findByUsername(username).orElseThrow();
        return ResponseEntity.ok(ideaRepository.findByUser(user));
    }

    @GetMapping("/{id}/analysis")
    public ResponseEntity<?> getAnalysis(@PathVariable Long id) {
        Idea idea = ideaRepository.findById(id).orElseThrow();
        return ResponseEntity.ok(analysisRepository.findByIdea(idea).orElseThrow());
    }

    @GetMapping("/stats")
    public ResponseEntity<?> getStats(Authentication authentication) {
        String username = authentication.getName();
        User user = userRepository.findByUsername(username).orElseThrow();
        
        long totalIdeas = ideaRepository.countByUser(user);
        // Additional stats like average score could be calculated here
        
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalIdeas", totalIdeas);
        
        return ResponseEntity.ok(stats);
    }
}
