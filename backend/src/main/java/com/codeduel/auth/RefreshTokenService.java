 package com.codeduel.auth;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;

// Refresh tokens: long-lived, stored as hashes, rotated on every use.
// If an already-used (revoked) token is presented again, all sessions of that user are revoked.
@Service
public class RefreshTokenService {

    private static final Duration TTL = Duration.ofDays(7);

    public record Rotation(String userName, String newRefreshToken) {}

    private final RefreshTokenRepository repo;
    private final SecureRandom random = new SecureRandom();

    public RefreshTokenService(RefreshTokenRepository repo) {
        this.repo = repo;
    }

    // Creates a new refresh token and returns the raw value (given to the client once)
    @Transactional
    public String issue(String userName) {
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        String raw = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        repo.save(new RefreshToken(userName, sha256(raw), Instant.now().plus(TTL)));
        return raw;
    }

    // Returns the user and a new refresh token, or null if the token is unknown, expired or reused
    @Transactional
    public Rotation rotate(String raw) {
        if (raw == null || raw.isBlank()) {
            return null;
        }
        RefreshToken row = repo.findByTokenHash(sha256(raw)).orElse(null);
        if (row == null) {
            return null;
        }
        if (row.isRevoked()) {
            // Someone is reusing an old token: revoke every session of this user
            repo.revokeAllForUser(row.getUserName());
            return null;
        }
        if (row.isExpired(Instant.now())) {
            return null;
        }
        row.revoke();
        repo.save(row);
        return new Rotation(row.getUserName(), issue(row.getUserName()));
    }

    @Transactional
    public void revokeAll(String userName) {
        repo.revokeAllForUser(userName);
    }

    static String sha256(String raw) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256")
                    .digest(raw.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
