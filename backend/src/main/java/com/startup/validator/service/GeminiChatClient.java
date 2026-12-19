package com.startup.validator.service;

import org.springframework.ai.chat.ChatClient;
import org.springframework.ai.chat.ChatResponse;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.ai.chat.Generation;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

import java.util.List;
import java.util.Map;

@Service
@Primary
public class GeminiChatClient implements ChatClient {

    @Value("${spring.ai.google.genai.api-key}")
    private String apiKey;

    private final RestTemplate restTemplate = new RestTemplate();

    @Override
    public ChatResponse call(Prompt prompt) {
        if (prompt.getInstructions() == null || prompt.getInstructions().isEmpty()) {
            throw new IllegalArgumentException("Prompt instructions cannot be empty");
        }

        String messageContent = prompt.getInstructions().get(0).getContent();

        // Array of active models to try in order if rate-limited (429) or unavailable (503)
        List<String> models = List.of(
                "gemini-flash-latest",
                "gemini-flash-lite-latest",
                "gemini-3.5-flash",
                "gemini-3-flash-preview",
                "gemini-3.1-flash-lite-preview"
        );

        Map<String, Object> textPart = Map.of("text", messageContent);
        Map<String, Object> contentPart = Map.of("parts", List.of(textPart));
        Map<String, Object> requestBody = Map.of("contents", List.of(contentPart));

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        Exception lastException = null;

        for (String model : models) {
            String url = "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent?key=" + apiKey;
            try {
                ResponseEntity<Map> responseEntity = restTemplate.postForEntity(url, entity, Map.class);
                Map responseBody = responseEntity.getBody();

                String generatedText = "";
                if (responseBody != null && responseBody.containsKey("candidates")) {
                    List candidates = (List) responseBody.get("candidates");
                    if (!candidates.isEmpty()) {
                        Map candidate = (Map) candidates.get(0);
                        if (candidate.containsKey("content")) {
                            Map content = (Map) candidate.get("content");
                            if (content.containsKey("parts")) {
                                List parts = (List) content.get("parts");
                                if (!parts.isEmpty()) {
                                    Map part = (Map) parts.get(0);
                                    generatedText = (String) part.get("text");
                                }
                            }
                        }
                    }
                }

                Generation generation = new Generation(generatedText);
                return new ChatResponse(List.of(generation));
            } catch (Exception e) {
                lastException = e;
                // Continue loop to try next model fallback if rate-limited or unavailable
            }
        }

        throw new RuntimeException("Error calling Gemini API: " + (lastException != null ? lastException.getMessage() : "All fallback models exhausted"), lastException);
    }
}
