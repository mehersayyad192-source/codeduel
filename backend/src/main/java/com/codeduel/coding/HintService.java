  package com.codeduel.coding;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

// AI help for coding problems (Google Gemini free tier).
// Hidden test expected outputs are never sent to the AI.
@Service
public class HintService {

    private static final Logger log = LoggerFactory.getLogger(HintService.class);

    private final RestClient client = RestClient.builder()
            .baseUrl("https://generativelanguage.googleapis.com/v1beta")
            .build();

    private final String apiKey;
    private final String model;

    public HintService(@Value("${gemini.api-key:}") String apiKey,
            @Value("${gemini.model:gemini-2.5-flash}") String model) {
        this.apiKey = apiKey;
        this.model = model;
    }

    // Short hint only (no full solution)
    public String hint(CodingProblem problem, String code, String language, int failedTests) {
        String system = "You are a coding tutor. Give a short hint in 3 to 5 sentences. "
                + "Never write the full solution or full code. Point to the idea, the edge case, or the complexity. "
                + "Reply in simple English.";

        String user = "Problem: " + problem.getTitle() + "\n"
                + "Statement: " + problem.getStatement() + "\n"
                + "Language: " + language + "\n"
                + "Tests failed: " + failedTests + "\n"
                + "Student code:\n" + code;

        return complete(system, user, 300);
    }

    // Line-by-line explanation of the student's own code
    public String explain(CodingProblem problem, String code, String language, Integer passed, Integer total) {
        String system = "You are a patient programming tutor. Explain the student's code line by line. "
                + "Number each line or small group of lines, then explain what it does in simple English. "
                + "Start with a 2-sentence overview of the approach. "
                + "End with 'What to improve' (up to 3 short points about bugs, edge cases, or complexity). "
                + "Do not rewrite the whole code. Do not give a full corrected solution. Keep it under 500 words.";

        String result = (passed == null || total == null)
                ? "No test result yet."
                : "Tests passed: " + passed + " of " + total + ".";

        String user = "Problem: " + problem.getTitle() + "\n"
                + "Statement: " + problem.getStatement() + "\n"
                + "Language: " + language + "\n"
                + result + "\n"
                + "Student code:\n" + code;

        return complete(system, user, 1200);
    }

    private String complete(String system, String user, int maxTokens) {
        if (apiKey.isBlank()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "AI help is not configured");
        }
        try {
            Map<?, ?> res = client.post()
                    .uri("/models/{model}:generateContent", model)
                    .header("x-goog-api-key", apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of(
                            "systemInstruction", Map.of("parts", List.of(Map.of("text", system))),
                            "contents", List.of(Map.of(
                                    "role", "user",
                                    "parts", List.of(Map.of("text", user)))),
                            "generationConfig", Map.of(
                                    "temperature", 0.3,
                                    "maxOutputTokens", maxTokens)))
                    .retrieve()
                    .body(Map.class);

            List<?> candidates = (List<?>) res.get("candidates");
            Map<?, ?> first = (Map<?, ?>) candidates.get(0);
            Map<?, ?> content = (Map<?, ?>) first.get("content");
            List<?> parts = (List<?>) content.get("parts");
            Map<?, ?> part = (Map<?, ?>) parts.get(0);
            return String.valueOf(part.get("text")).trim();
        } catch (RestClientException | ClassCastException | NullPointerException | IndexOutOfBoundsException e) {
            log.error("Gemini call failed: {}", e.toString());
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "AI is busy. Try again in a moment.");
        }
    }
}