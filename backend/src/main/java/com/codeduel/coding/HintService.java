package com.codeduel.coding;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

// AI help for coding problems (free tier, Groq, OpenAI-compatible).
// Hidden test expected outputs are never sent to the AI.
@Service
public class HintService {

    private final RestClient client = RestClient.builder()
            .baseUrl("https://api.groq.com/openai/v1")
            .build();

    private final String apiKey;
    private final String model;

    public HintService(@Value("${groq.api-key:}") String apiKey,
            @Value("${groq.model:llama-3.1-8b-instant}") String model) {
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
                + "Format: number each line or small group of lines, then explain what it does in simple English. "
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
                    .uri("/chat/completions")
                    .header("Authorization", "Bearer " + apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of(
                            "model", model,
                            "temperature", 0.3,
                            "max_tokens", maxTokens,
                            "messages", List.of(
                                    Map.of("role", "system", "content", system),
                                    Map.of("role", "user", "content", user))))
                    .retrieve()
                    .body(Map.class);

            List<?> choices = (List<?>) res.get("choices");
            Map<?, ?> first = (Map<?, ?>) choices.get(0);
            Map<?, ?> message = (Map<?, ?>) first.get("message");
            return String.valueOf(message.get("content")).trim();
        } catch (RestClientException | ClassCastException | NullPointerException | IndexOutOfBoundsException e) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "AI is busy. Try again in a moment.");
        }
    }
}