 
package com.codeduel.level;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/progress")
public class ProgressController {

    private final ProgressService progressService;

    public ProgressController(ProgressService progressService) {
        this.progressService = progressService;
    }

    // Levels, scores, and highest unlocked level for one player
    @GetMapping("/{profile}")
    public ProgressService.ProgressView getProgress(@PathVariable String profile) {
        return progressService.getProgress(profile.trim());
    }
}