 package com.codeduel.auth;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

// Creates and checks JWT tokens. Name is in "sub", token version in "ver".
@Service
public class JwtService {

    // private static final long TTL_MS = 24L * 60 * 60 * 1000; // 24 hours
        private static final long TTL_MS = 15L * 60 * 1000; // 15 minutes (refresh token gives new ones)

    private final SecretKey key;

    public JwtService(@Value("${jwt.secret}") String secret) {
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    public String createToken(String name, int tokenVersion) {
        Date now = new Date();
        return Jwts.builder()
                .subject(name)
                .claim("ver", tokenVersion)
                .issuedAt(now)
                .expiration(new Date(now.getTime() + TTL_MS))
                .signWith(key)
                .compact();
    }

    // Returns the claims if the signature and expiry are valid, otherwise null
    public Claims parse(String token) {
        try {
            return Jwts.parser()
                    .verifyWith(key)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
        } catch (Exception e) {
            return null;
        }
    }

    public String verifyName(String token) {
        Claims c = parse(token);
        return c == null ? null : c.getSubject();
    }
}