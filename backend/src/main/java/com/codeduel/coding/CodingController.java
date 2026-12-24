 package com.codeduel.coding;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/coding")
public class CodingController {

    private final CodingService codingService;
    private final CodingProblemRepository problems;
    private final HintService hints;

    public CodingController(CodingService codingService, CodingProblemRepository problems, HintService hints) {
        this.codingService = codingService;
        this.problems = problems;
        this.hints = hints;
    }

    public record SubmitRequest(@NotBlank @Size(max = 8000) String code, String language) {}

    public record HintRequest(@NotBlank @Size(max = 8000) String code, String language,
            @Size(max = 50) Integer failedTests) {}

    public record ExplainRequest(@NotBlank @Size(max = 8000) String code, String language,
            Integer passed, Integer total) {}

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

    @PostMapping("/problems/{id}/hint")
    public Map<String, String> hint(@PathVariable Long id, @Valid @RequestBody HintRequest request) {
        CodingProblem problem = findProblem(id);
        int failed = request.failedTests() == null ? 0 : request.failedTests();
        return Map.of("hint", hints.hint(problem, request.code(), request.language(), failed));
    }

    @PostMapping("/problems/{id}/explain")
    public Map<String, String> explain(@PathVariable Long id, @Valid @RequestBody ExplainRequest request) {
        CodingProblem problem = findProblem(id);
        return Map.of("explanation",
                hints.explain(problem, request.code(), request.language(), request.passed(), request.total()));
    }

    private CodingProblem findProblem(Long id) {
        return problems.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Problem not found"));
    }
}