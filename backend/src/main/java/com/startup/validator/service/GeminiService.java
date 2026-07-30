package com.startup.validator.service;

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
                Analyze the following startup idea and provide a detailed validation report in JSON format.
                
                Startup Name: {name}
                Industry: {industry}
                Target Audience: {targetAudience}
                Revenue Model: {revenueModel}
                Problem Statement: {problemStatement}
                Solution: {solutionDescription}
                Detailed Description: {detailedDescription}
                
                The JSON response should have these keys:
                - overallScore (0-100)
                - summary (string)
                - strengths (string)
                - weaknesses (string)
                - opportunities (string)
                - threats (string)
                - marketDemand (string)
                - competitorAnalysis (string)
                - recommendations (string)
                
                Return ONLY the JSON.
                """;

        PromptTemplate promptTemplate = new PromptTemplate(template);
        Prompt prompt = promptTemplate.create(Map.of(
                "name", idea.getName(),
                "industry", idea.getIndustry(),
                "targetAudience", idea.getTargetAudience(),
                "revenueModel", idea.getRevenueModel(),
                "problemStatement", idea.getProblemStatement(),
                "solutionDescription", idea.getSolutionDescription(),
                "detailedDescription", idea.getDetailedDescription()
        ));

        return chatClient.call(prompt).getResult().getOutput().getContent();
    }

    public String getMentorResponse(String message, String context) {
        String template = """
                You are a highly experienced startup mentor. 
                Context about the user's startup: {context}
                User's question: {message}
                
                Provide a professional, encouraging, and actionable response.
                """;

        PromptTemplate promptTemplate = new PromptTemplate(template);
        Prompt prompt = promptTemplate.create(Map.of(
                "context", context,
                "message", message
        ));

        return chatClient.call(prompt).getResult().getOutput().getContent();
    }
}
