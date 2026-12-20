 package com.codeduel.auth;

import jakarta.persistence.*;

import java.time.Instant;

// One refresh token. Only its SHA-256 hash is stored, never the token itself.
@Entity
@Table(name = "refresh_tokens")
public class RefreshToken {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_name", nullable = false, length = 20)
    private String userName;

    @Column(name = "token_hash", nullable = false, unique = true, length = 64)
    private String tokenHash;

    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;

    @Column(nullable = false)
    private boolean revoked;

    protected RefreshToken() {
        // For JPA
    }

    public RefreshToken(String userName, String tokenHash, Instant expiresAt) {
        this.userName = userName;
        this.tokenHash = tokenHash;
        this.expiresAt = expiresAt;
        this.revoked = false;
    }

    public String getUserName() { return userName; }
    public boolean isRevoked() { return revoked; }

    public boolean isExpired(Instant now) {
        return now.isAfter(expiresAt);
    }

    public void revoke() {
        this.revoked = true;
    }
}