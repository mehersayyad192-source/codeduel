 package com.codeduel.security;
import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.context.annotation.Profile;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

// Limits requests per client IP. Login and register are strict (brute-force protection).
// Answers and room creation have their own limits. Everything else uses a general limit.

@Component
@org.springframework.context.annotation.Profile("!test")
public class RateLimitFilter extends OncePerRequestFilter {
// public class RateLimitFilter extends OncePerRequestFilter {
    @Value("${ratelimit.enabled:true}")
    private boolean enabled;
    private final Map<String, Bucket> buckets = new ConcurrentHashMap<>();

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
                         if (!enabled) {
            chain.doFilter(req, res);
            return;
        }
        String path = req.getRequestURI();
        String kind = kindOf(path);
        if (kind == null) {
            chain.doFilter(req, res);
            return;
        }

        String key = req.getRemoteAddr() + "|" + kind;
        Bucket bucket = buckets.computeIfAbsent(key, k -> newBucket(kind));

        if (bucket.tryConsume(1)) {
            chain.doFilter(req, res);
        } else {
            res.setStatus(429);
            res.setContentType("application/json");
            res.getWriter().write("{\"message\":\"Too many requests. Please wait a moment.\"}");
        }
    }

    private static String kindOf(String path) {
        if (path.startsWith("/api/auth/login") || path.startsWith("/api/auth/register")) return "auth";
        if (path.matches("/api/rooms/[^/]+/answers")) return "answer";
        if (path.equals("/api/rooms")) return "room";
        if (path.startsWith("/api/")) return "api";
        return null;
    }

    private static Bucket newBucket(String kind) {
        Bandwidth limit = switch (kind) {
            case "auth" -> Bandwidth.builder().capacity(10).refillGreedy(10, Duration.ofMinutes(1)).build();
            case "answer" -> Bandwidth.builder().capacity(30).refillGreedy(30, Duration.ofMinutes(1)).build();
            case "room" -> Bandwidth.builder().capacity(10).refillGreedy(10, Duration.ofMinutes(1)).build();
            default -> Bandwidth.builder().capacity(300).refillGreedy(300, Duration.ofMinutes(1)).build();
        };
        return Bucket.builder().addLimit(limit).build();
    }
}