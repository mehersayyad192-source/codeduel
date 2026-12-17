 package com.codeduel.auth;

import jakarta.persistence.*;

import java.time.Instant;

// A registered player. Password is stored only as a bcrypt hash.
// token_version rises on logout or password change, which invalidates older tokens.
@Entity
@Table(name = "app_users")
public class AppUser {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 20)
    private String name;

    @Column(name = "password_hash", nullable = false, length = 100)
    private String passwordHash;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "token_version", nullable = false)
    private int tokenVersion;

    protected AppUser() {
        // For JPA
    }

    public AppUser(String name, String passwordHash) {
        this.name = name;
        this.passwordHash = passwordHash;
        this.createdAt = Instant.now();
        this.tokenVersion = 0;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getPasswordHash() { return passwordHash; }
    public Instant getCreatedAt() { return createdAt; }
    public int getTokenVersion() { return tokenVersion; }

    // Bumps the version: every token issued before this becomes invalid
    public void revokeTokens() {
        this.tokenVersion++;
    }
}