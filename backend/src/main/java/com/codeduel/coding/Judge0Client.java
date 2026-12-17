 package com.codeduel.coding;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.util.Map;

// Sends code to Judge0 (sandboxed runner). Our server never runs user code itself.
@Component
public class Judge0Client {

    static final int STATUS_COMPILE_ERROR = 6;
    static final int JAVA_ID = 62;
    static final int JAVASCRIPT_ID = 63;

    // Public Judge0 can rate-limit. Retry with a short wait before giving up.
    private static final int MAX_ATTEMPTS = 3;

    private final RestClient client;

    public Judge0Client(@Value("${judge0.url:https://ce.judge0.com}") String baseUrl) {
        this.client = RestClient.builder().baseUrl(baseUrl).build();
    }

    public RunResult run(String sourceCode, String stdin, Language language) {
        RestClientException last = null;
        for (int attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
            try {
                return send(sourceCode, stdin, language);
            } catch (RestClientException e) {
                last = e;
                pause(attempt * 800L);
            }
        }
        throw new IllegalStateException("Code runner is busy. Please try again.", last);
    }

    private RunResult send(String sourceCode, String stdin, Language language) {
        Map<String, Object> body = Map.of(
                "source_code", sourceCode,
                "language_id", language.judge0Id(),
                "stdin", stdin);

        Map<String, Object> json = client.post()
                .uri("/submissions?base64_encoded=false&wait=true")
                .contentType(MediaType.APPLICATION_JSON)
                .body(body)
                .retrieve()
                .body(new ParameterizedTypeReference<Map<String, Object>>() {});

        if (json == null) {
            throw new IllegalStateException("Empty response from Judge0");
        }

        int statusId = 0;
        Object status = json.get("status");
        if (status instanceof Map<?, ?> s && s.get("id") instanceof Number n) {
            statusId = n.intValue();
        }

        return new RunResult(statusId,
                text(json, "stdout"),
                text(json, "stderr"),
                text(json, "compile_output"));
    }

    private static void pause(long ms) {
        try {
            Thread.sleep(ms);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    private static String text(Map<String, Object> json, String key) {
        Object v = json.get(key);
        return v == null ? "" : v.toString();
    }

    public enum Language {
        JAVA(JAVA_ID),
        JAVASCRIPT(JAVASCRIPT_ID);

        private final int id;

        Language(int id) {
            this.id = id;
        }

        public int judge0Id() {
            return id;
        }

        public static Language from(String value) {
            if (value == null || value.isBlank()) return JAVA;
            return switch (value.trim().toUpperCase()) {
                case "JAVASCRIPT", "JS" -> JAVASCRIPT;
                default -> JAVA;
            };
        }
    }

    public record RunResult(int statusId, String stdout, String stderr, String compileOutput) {
        public boolean isCompileError() {
            return statusId == STATUS_COMPILE_ERROR;
        }
    }
}