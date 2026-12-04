 
package com.codeduel.coding;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.Map;

// Sends code to Judge0 (sandboxed runner). Our server never runs user code itself.
@Component
public class Judge0Client {

    // Judge0 status id for compile error
    static final int STATUS_COMPILE_ERROR = 6;

    private final RestClient client;
    private final int languageId;

    public Judge0Client(@Value("${judge0.url:https://ce.judge0.com}") String baseUrl,
            @Value("${judge0.language-id:62}") int languageId) {
        this.client = RestClient.builder().baseUrl(baseUrl).build();
        this.languageId = languageId;
    }

    // Runs the code once with the given stdin and returns Judge0's result
    public RunResult run(String sourceCode, String stdin) {
        Map<String, Object> body = Map.of(
                "source_code", sourceCode,
                "language_id", languageId,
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

    private static String text(Map<String, Object> json, String key) {
        Object v = json.get(key);
        return v == null ? "" : v.toString();
    }

    public record RunResult(int statusId, String stdout, String stderr, String compileOutput) {
        public boolean isCompileError() {
            return statusId == STATUS_COMPILE_ERROR;
        }
    }
}