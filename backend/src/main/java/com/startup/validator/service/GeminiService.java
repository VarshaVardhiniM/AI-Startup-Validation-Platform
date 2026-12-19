package com.startup.validator.service;

import com.startup.validator.model.AnalysisResult;
import com.startup.validator.model.Idea;
import org.springframework.ai.chat.ChatClient;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.ai.chat.prompt.PromptTemplate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class GeminiService {

    private final ChatClient chatClient;

    @Autowired
    public GeminiService(ChatClient chatClient) {
        this.chatClient = chatClient;
    }

    public String analyzeIdea(Idea idea) {
        String template = """
                Analyze the following startup idea and provide a detailed validation report in strict JSON format.

                Startup Name: {name}
                Industry: {industry}
                Target Audience: {targetAudience}
                Revenue Model: {revenueModel}
                Problem Statement: {problemStatement}
                Solution: {solutionDescription}
                Detailed Description: {detailedDescription}

                The JSON response MUST contain these exact keys:
                - overallScore (integer 0-100)
                - marketFitScore (integer 0-100)
                - feasibilityScore (integer 0-100)
                - monetizationScore (integer 0-100)
                - competitionEdgeScore (integer 0-100)
                - scalabilityScore (integer 0-100)
                - summary (string)
                - strengths (string)
                - weaknesses (string)
                - opportunities (string)
                - threats (string)
                - marketDemand (string)
                - competitorAnalysis (string)
                - recommendations (string)
                - mvpEstimatedCost (string, realistic range and brief breakdown e.g. "$15,000 - $30,000 ...")
                - breakEvenTimeline (string, e.g. "12-18 months ...")
                - pricingStrategy (string, suggested pricing tiers and unit economics)
                - financialProjections (JSON array of exactly 3 objects for Year 1, Year 2, Year 3, each with keys: "year" (string), "revenue" (integer USD), "cost" (integer USD))

                Return ONLY valid JSON with no markdown or extra commentary.
                """;

        PromptTemplate promptTemplate = new PromptTemplate(template);
        Prompt prompt = promptTemplate.create(Map.of(
                "name", safe(idea.getName()),
                "industry", safe(idea.getIndustry()),
                "targetAudience", safe(idea.getTargetAudience()),
                "revenueModel", safe(idea.getRevenueModel()),
                "problemStatement", safe(idea.getProblemStatement()),
                "solutionDescription", safe(idea.getSolutionDescription()),
                "detailedDescription", safe(idea.getDetailedDescription())
        ));

        return chatClient.call(prompt).getResult().getOutput().getContent();
    }

    public String generatePitchDeck(Idea idea, AnalysisResult analysis) {
        String template = """
                Create a crisp 7-slide investor pitch deck outline for the following startup in strict JSON format.

                Startup Name: {name}
                Industry: {industry}
                Target Audience: {targetAudience}
                Revenue Model: {revenueModel}
                Problem Statement: {problemStatement}
                Detailed Solution: {detailedDescription}
                Validation Summary: {summary}
                Market Demand: {marketDemand}
                Competitor Analysis: {competitorAnalysis}
                Pricing Strategy: {pricingStrategy}

                Return a JSON object with a single key "slides" containing an array of exactly 7 objects in order:
                1. Problem
                2. Solution
                3. Market Opportunity
                4. Business Model
                5. Competitive Advantage
                6. Go-To-Market Strategy
                7. Roadmap & Ask

                Each slide object must have:
                - slideNumber (integer 1-7)
                - title (string)
                - headline (string, punchy 1-sentence takeaway)
                - bullets (array of 3 concise bullet strings)

                Return ONLY valid JSON.
                """;

        PromptTemplate promptTemplate = new PromptTemplate(template);
        Prompt prompt = promptTemplate.create(Map.of(
                "name", safe(idea.getName()),
                "industry", safe(idea.getIndustry()),
                "targetAudience", safe(idea.getTargetAudience()),
                "revenueModel", safe(idea.getRevenueModel()),
                "problemStatement", safe(idea.getProblemStatement()),
                "detailedDescription", safe(idea.getDetailedDescription()),
                "summary", safe(analysis.getSummary()),
                "marketDemand", safe(analysis.getMarketDemand()),
                "competitorAnalysis", safe(analysis.getCompetitorAnalysis()),
                "pricingStrategy", safe(analysis.getPricingStrategy())
        ));

        return chatClient.call(prompt).getResult().getOutput().getContent();
    }

    public String getMentorResponse(String message, String context) {
        String template = """
                You are a highly experienced startup mentor.
                Context about the user's startup: {context}
                User's question: {message}

                Provide a professional, encouraging, and actionable response using clear Markdown formatting (headings, bullet points, bold key phrases).
                """;

        PromptTemplate promptTemplate = new PromptTemplate(template);
        Prompt prompt = promptTemplate.create(Map.of(
                "context", safe(context),
                "message", safe(message)
        ));

        return chatClient.call(prompt).getResult().getOutput().getContent();
    }

    private String safe(String value) {
        return value != null ? value : "";
    }
}
