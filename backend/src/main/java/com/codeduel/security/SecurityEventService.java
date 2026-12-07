 package com.codeduel.security;

import org.springframework.stereotype.Service;

@Service
public class SecurityEventService {

    private final SecurityEventRepository repository;

    public SecurityEventService(SecurityEventRepository repository) {
        this.repository = repository;
    }

    public void log(String type, String detail, String ip) {
        repository.save(new SecurityEvent(type, detail, ip));
    }
}
