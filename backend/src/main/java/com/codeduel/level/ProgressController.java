 package com.codeduel.level;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/progress")
public class ProgressController {

    private final ProgressService progressService;

    public ProgressController(ProgressService progressService) {
        this.progressService = progressService;
    }

    // Levels for the logged-in player (name comes from the token)
    @GetMapping("/me")
    public ProgressService.ProgressView getMyProgress(Authentication auth) {
        return progressService.getProgress(auth.getName());
    }
}