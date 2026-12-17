 package com.codeduel.coding;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/coding")
public class CodingController {

    private final CodingService codingService;

    public CodingController(CodingService codingService) {
        this.codingService = codingService;
    }

    // language: "JAVA" or "JAVASCRIPT" (default JAVA)
    public record SubmitRequest(@NotBlank @Size(max = 8000) String code, String language) {}

    @GetMapping("/problems")
    public List<CodingService.ProblemSummary> list() {
        return codingService.listProblems();
    }

    @GetMapping("/problems/{id}")
    public CodingService.ProblemView get(@PathVariable Long id) {
        return codingService.getProblem(id);
    }

    @PostMapping("/problems/{id}/submit")
    public CodingService.SubmitResponse submit(@PathVariable Long id,
            @Valid @RequestBody SubmitRequest request) {
        return codingService.submit(id, request.code(), request.language());
    }
}