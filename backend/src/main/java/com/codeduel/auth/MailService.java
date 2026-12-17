 package com.codeduel.auth;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.util.List;
import java.util.Map;

// Sends emails through Brevo's API. Without a key, nothing is sent.
// In local dev (mail.dev-log-otp=true) the message is written to the log instead.
@Service
public class MailService {

    private static final Logger log = LoggerFactory.getLogger(MailService.class);

    private final RestClient client = RestClient.builder().baseUrl("https://api.brevo.com").build();

    private final String apiKey;
    private final String from;
    private final boolean devLogOtp;

    public MailService(@Value("${brevo.api-key:}") String apiKey,
            @Value("${mail.from:}") String from,
            @Value("${mail.dev-log-otp:false}") boolean devLogOtp) {
        this.apiKey = apiKey;
        this.from = from;
        this.devLogOtp = devLogOtp;
    }

    // Returns true if the message was sent (or logged in dev mode)
    public boolean send(String to, String subject, String text) {
        if (apiKey.isBlank() || from.isBlank()) {
            if (devLogOtp) {
                log.info("DEV MAIL to={} subject={} body={}", to, subject, text);
                return true;
            }
            log.warn("Email not configured (BREVO_API_KEY / MAIL_FROM missing). Reset mail not sent.");
            return false;
        }
        try {
            client.post()
                    .uri("/v3/smtp/email")
                    .header("api-key", apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of(
                            "sender", Map.of("email", from, "name", "CodeDuel"),
                            "to", List.of(Map.of("email", to)),
                            "subject", subject,
                            "textContent", text))
                    .retrieve()
                    .toBodilessEntity();
            return true;
        } catch (RestClientException e) {
            log.warn("Brevo send failed: {}", e.getMessage());
            return false;
        }
    }
}