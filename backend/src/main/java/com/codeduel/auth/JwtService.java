 package com.codeduel.auth;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

// Creates and checks JWT tokens. The player name is stored in the "sub" claim.
@Service
public class JwtService {

    private static final long TTL_MS = 24L * 60 * 60 * 1000; // 24 hours

    private final SecretKey key;

    public JwtService(@Value("${jwt.secret}") String secret) {
        // HS256 needs at least 256 bits (32 bytes) of secret
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    public String createToken(String name) {
        Date now = new Date();
        return Jwts.builder()
                .subject(name)
                .issuedAt(now)
                .expiration(new Date(now.getTime() + TTL_MS))
                .signWith(key)
                .compact();
    }

    // Returns the player name if the token is valid, otherwise null
    public String verify(String token) {
        try {
            Claims claims = Jwts.parser()
                    .verifyWith(key)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
            return claims.getSubject();
        } catch (Exception e) {
            return null;
        }
    }
}