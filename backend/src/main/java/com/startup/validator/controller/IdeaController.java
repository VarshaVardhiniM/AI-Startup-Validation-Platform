package com.startup.validator.controller;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.startup.validator.model.AnalysisResult;
import com.startup.validator.model.Idea;
import com.startup.validator.model.User;
import com.startup.validator.repository.AnalysisRepository;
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
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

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
    @Transactional
    public ResponseEntity<?> submitIdea(@RequestBody Idea idea, Authentication authentication) {
        if (!hasRequiredFields(idea)) {
            return ResponseEntity.badRequest().body("Please complete all required startup idea fields before submitting.");
        }

        ensureSolutionDescription(idea);
        User user = userRepository.findByUsername(authentication.getName()).orElseThrow();
        idea.setUser(user);

        try {
            String jsonResult = extractJsonObject(geminiService.analyzeIdea(idea));
            Map<String, Object> resultMap = objectMapper.readValue(jsonResult, new TypeReference<>() {});

            Idea savedIdea = ideaRepository.save(idea);
            AnalysisResult analysis = buildAnalysisFromMap(savedIdea, new AnalysisResult(), resultMap);
            analysisRepository.save(analysis);
            return ResponseEntity.ok(analysis);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error analyzing startup idea: " + e.getMessage());
        }
    }

    @PutMapping("/{id}/revalidate")
    @Transactional
    public ResponseEntity<?> revalidateIdea(@PathVariable Long id, @RequestBody Idea updated, Authentication authentication) {
        if (!hasRequiredFields(updated)) {
            return ResponseEntity.badRequest().body("Please complete all required startup idea fields before re-validating.");
        }

        User user = userRepository.findByUsername(authentication.getName()).orElseThrow();
        Optional<Idea> ideaOpt = ideaRepository.findById(id);
        if (ideaOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Startup idea not found.");
        }

        Idea existing = ideaOpt.get();
        if (!existing.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("You do not have permission to edit this idea.");
        }

        ensureSolutionDescription(updated);
        existing.setName(updated.getName().trim());
        existing.setIndustry(updated.getIndustry().trim());
        existing.setTargetAudience(updated.getTargetAudience().trim());
        existing.setRevenueModel(updated.getRevenueModel().trim());
        existing.setProblemStatement(updated.getProblemStatement().trim());
        existing.setSolutionDescription(updated.getSolutionDescription().trim());
        existing.setDetailedDescription(updated.getDetailedDescription().trim());

        try {
            String jsonResult = extractJsonObject(geminiService.analyzeIdea(existing));
            Map<String, Object> resultMap = objectMapper.readValue(jsonResult, new TypeReference<>() {});

            Idea savedIdea = ideaRepository.save(existing);
            AnalysisResult targetAnalysis = analysisRepository.findByIdea(savedIdea).orElseGet(AnalysisResult::new);
            AnalysisResult analysis = buildAnalysisFromMap(savedIdea, targetAnalysis, resultMap);
            analysis.setPitchDeckJson(null);
            analysis.setCreatedAt(LocalDateTime.now());

            analysisRepository.save(analysis);
            return ResponseEntity.ok(analysis);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error re-validating startup idea: " + e.getMessage());
        }
    }

    @GetMapping("/history")
    public ResponseEntity<List<Idea>> getHistory(Authentication authentication) {
        User user = userRepository.findByUsername(authentication.getName()).orElseThrow();
        return ResponseEntity.ok(ideaRepository.findByUserOrderByCreatedAtDesc(user));
    }

    @GetMapping("/analyses")
    public ResponseEntity<List<AnalysisResult>> getAllAnalyses(Authentication authentication) {
        User user = userRepository.findByUsername(authentication.getName()).orElseThrow();
        List<AnalysisResult> list = analysisRepository.findByIdeaUser(user).stream()
                .sorted(Comparator.comparing(AnalysisResult::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .collect(Collectors.toList());
        return ResponseEntity.ok(list);
    }

    @GetMapping("/{id}/analysis")
    public ResponseEntity<?> getAnalysis(@PathVariable Long id, Authentication authentication) {
        User user = userRepository.findByUsername(authentication.getName()).orElseThrow();
        Optional<Idea> ideaOpt = ideaRepository.findById(id);
        if (ideaOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Startup idea not found.");
        }

        Idea idea = ideaOpt.get();
        if (!idea.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("You do not have permission to view this analysis.");
        }

        Optional<AnalysisResult> analysisOpt = analysisRepository.findByIdea(idea);
        if (analysisOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Analysis not found for this startup idea.");
        }

        return ResponseEntity.ok(analysisOpt.get());
    }

    @PostMapping("/{id}/pitch-deck")
    @Transactional
    public ResponseEntity<?> generatePitchDeck(
            @PathVariable Long id,
            @RequestParam(defaultValue = "false") boolean refresh,
            Authentication authentication) {
        User user = userRepository.findByUsername(authentication.getName()).orElseThrow();
        Optional<Idea> ideaOpt = ideaRepository.findById(id);
        if (ideaOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Startup idea not found.");
        }

        Idea idea = ideaOpt.get();
        if (!idea.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("You do not have permission to generate a pitch deck for this idea.");
        }

        Optional<AnalysisResult> analysisOpt = analysisRepository.findByIdea(idea);
        if (analysisOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Analysis not found for this startup idea.");
        }

        AnalysisResult analysis = analysisOpt.get();
        try {
            if (!refresh && StringUtils.hasText(analysis.getPitchDeckJson())) {
                Map<String, Object> cached = objectMapper.readValue(analysis.getPitchDeckJson(), new TypeReference<>() {});
                return ResponseEntity.ok(cached);
            }

            String jsonResult = extractJsonObject(geminiService.generatePitchDeck(idea, analysis));
            Map<String, Object> deckMap = objectMapper.readValue(jsonResult, new TypeReference<>() {});
            analysis.setPitchDeckJson(objectMapper.writeValueAsString(deckMap));
            analysisRepository.save(analysis);
            return ResponseEntity.ok(deckMap);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error generating pitch deck: " + e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<?> deleteIdea(@PathVariable Long id, Authentication authentication) {
        User user = userRepository.findByUsername(authentication.getName()).orElseThrow();
        Optional<Idea> ideaOpt = ideaRepository.findById(id);
        if (ideaOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Startup idea not found.");
        }

        Idea idea = ideaOpt.get();
        if (!idea.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("You do not have permission to delete this idea.");
        }

        analysisRepository.deleteByIdea(idea);
        ideaRepository.delete(idea);
        return ResponseEntity.ok("Idea deleted successfully.");
    }

    @GetMapping("/stats")
    public ResponseEntity<?> getStats(Authentication authentication) {
        User user = userRepository.findByUsername(authentication.getName()).orElseThrow();

        List<Idea> ideas = ideaRepository.findByUserOrderByCreatedAtDesc(user);
        List<AnalysisResult> analyses = analysisRepository.findByIdeaUser(user);

        long totalIdeas = ideas.size();
        long validatedCount = analyses.size();
        long inReviewCount = Math.max(0, totalIdeas - validatedCount);
        int avgScore = analyses.isEmpty()
                ? 0
                : (int) Math.round(analyses.stream().mapToInt(AnalysisResult::getOverallScore).average().orElse(0));

        Map<String, Long> industryCounts = new LinkedHashMap<>();
        for (Idea idea : ideas) {
            String industry = StringUtils.hasText(idea.getIndustry()) ? idea.getIndustry() : "Other";
            industryCounts.merge(industry, 1L, Long::sum);
        }

        List<Map<String, Object>> industryDistribution = industryCounts.entrySet().stream()
                .map(entry -> {
                    Map<String, Object> item = new HashMap<>();
                    item.put("name", entry.getKey());
                    item.put("count", entry.getValue());
                    return item;
                })
                .collect(Collectors.toList());

        String topIndustry = industryCounts.entrySet().stream()
                .max(Map.Entry.comparingByValue())
                .map(Map.Entry::getKey)
                .orElse("N/A");

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalIdeas", totalIdeas);
        stats.put("validatedCount", validatedCount);
        stats.put("inReviewCount", inReviewCount);
        stats.put("avgScore", avgScore);
        stats.put("topIndustry", topIndustry);
        stats.put("industryDistribution", industryDistribution);

        return ResponseEntity.ok(stats);
    }

    private boolean hasRequiredFields(Idea idea) {
        return idea != null
                && StringUtils.hasText(idea.getName())
                && StringUtils.hasText(idea.getIndustry())
                && StringUtils.hasText(idea.getTargetAudience())
                && StringUtils.hasText(idea.getRevenueModel())
                && StringUtils.hasText(idea.getProblemStatement())
                && StringUtils.hasText(idea.getDetailedDescription());
    }

    private void ensureSolutionDescription(Idea idea) {
        if (!StringUtils.hasText(idea.getSolutionDescription())) {
            String detail = idea.getDetailedDescription().trim();
            idea.setSolutionDescription(detail.substring(0, Math.min(100, detail.length())));
        }
    }

    private AnalysisResult buildAnalysisFromMap(Idea idea, AnalysisResult analysis, Map<String, Object> resultMap) throws Exception {
        int overall = parseScore(resultMap.get("overallScore"), 65);
        analysis.setIdea(idea);
        analysis.setOverallScore(overall);
        analysis.setMarketFitScore(parseScore(resultMap.get("marketFitScore"), overall));
        analysis.setFeasibilityScore(parseScore(resultMap.get("feasibilityScore"), overall));
        analysis.setMonetizationScore(parseScore(resultMap.get("monetizationScore"), overall));
        analysis.setCompetitionEdgeScore(parseScore(resultMap.get("competitionEdgeScore"), overall));
        analysis.setScalabilityScore(parseScore(resultMap.get("scalabilityScore"), overall));

        analysis.setSummary(stringifyField(resultMap.get("summary")));
        analysis.setStrengths(stringifyField(resultMap.get("strengths")));
        analysis.setWeaknesses(stringifyField(resultMap.get("weaknesses")));
        analysis.setOpportunities(stringifyField(resultMap.get("opportunities")));
        analysis.setThreats(stringifyField(resultMap.get("threats")));
        analysis.setMarketDemand(stringifyField(resultMap.get("marketDemand")));
        analysis.setCompetitorAnalysis(stringifyField(resultMap.get("competitorAnalysis")));
        analysis.setRecommendations(stringifyField(resultMap.get("recommendations")));
        analysis.setMvpEstimatedCost(stringifyField(resultMap.get("mvpEstimatedCost")));
        analysis.setBreakEvenTimeline(stringifyField(resultMap.get("breakEvenTimeline")));
        analysis.setPricingStrategy(stringifyField(resultMap.get("pricingStrategy")));

        Object projectionsObj = resultMap.get("financialProjections");
        if (projectionsObj != null) {
            analysis.setFinancialProjections(
                    projectionsObj instanceof String str ? str : objectMapper.writeValueAsString(projectionsObj)
            );
        }
        return analysis;
    }

    private String extractJsonObject(String raw) {
        if (raw == null) {
            throw new IllegalArgumentException("Empty AI response");
        }
        String cleaned = raw.replaceAll("```json", "").replaceAll("```", "").trim();
        int start = cleaned.indexOf('{');
        int end = cleaned.lastIndexOf('}');
        if (start >= 0 && end > start) {
            return cleaned.substring(start, end + 1);
        }
        return cleaned;
    }

    private int parseScore(Object rawScore, int fallback) {
        if (rawScore == null) {
            return fallback;
        }
        String digits = rawScore.toString().replaceAll("[^0-9.]", "");
        if (!StringUtils.hasText(digits)) {
            return fallback;
        }
        double parsed = Double.parseDouble(digits);
        return (int) Math.max(0, Math.min(100, Math.round(parsed)));
    }

    private String stringifyField(Object value) {
        if (value == null) {
            return "";
        }
        if (value instanceof List<?> list) {
            return list.stream()
                    .map(Object::toString)
                    .collect(Collectors.joining(" • "));
        }
        return value.toString();
    }
}
