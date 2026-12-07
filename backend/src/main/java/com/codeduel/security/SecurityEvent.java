 package com.codeduel.security;

import jakarta.persistence.*;

import java.time.Instant;

// One row per security-relevant event (login, failed login, rate limit hit)
@Entity
@Table(name = "security_events")
public class SecurityEvent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 40)
    private String type;

    @Column(length = 64)
    private String detail;

    @Column(name = "ip_address", length = 64)
    private String ipAddress;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    protected SecurityEvent() {}

    public SecurityEvent(String type, String detail, String ipAddress) {
        this.type = type;
        this.detail = detail;
        this.ipAddress = ipAddress;
        this.createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public String getType() { return type; }
    public String getDetail() { return detail; }
    public Instant getCreatedAt() { return createdAt; }
}
