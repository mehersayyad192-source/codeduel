 package com.codeduel.auth;

import jakarta.persistence.*;

import java.time.Instant;

// The newest email verification code for a user. Only a bcrypt hash is stored.
@Entity
@Table(name = "email_verification_codes")
public class EmailVerificationCode {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_name", nullable = false, length = 20)
    private String userName;

    @Column(name = "code_hash", nullable = false, length = 100)
    private String codeHash;

    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;

    @Column(nullable = false)
    private int attempts;

    protected EmailVerificationCode() {
        // For JPA
    }

    public EmailVerificationCode(String userName, String codeHash, Instant expiresAt) {
        this.userName = userName;
        this.codeHash = codeHash;
        this.expiresAt = expiresAt;
        this.attempts = 0;
    }

    public String getCodeHash() { return codeHash; }
    public int getAttempts() { return attempts; }

    public boolean isExpired(Instant now) {
        return now.isAfter(expiresAt);
    }

    public void recordFailure() {
        attempts++;
    }
}