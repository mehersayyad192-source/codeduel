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

    public record SubmitRequest(@NotBlank @Size(max = 8000) String code) {}

    // All problems (no hidden tests)
    @GetMapping("/problems")
    public List<CodingService.ProblemSummary> list() {
        return codingService.listProblems();
    }

    // One problem: statement and starter code
    @GetMapping("/problems/{id}")
    public CodingService.ProblemView get(@PathVariable Long id) {
        return codingService.getProblem(id);
    }

    // Judge the code against all hidden tests
    @PostMapping("/problems/{id}/submit")
    public CodingService.SubmitResponse submit(@PathVariable Long id,
            @Valid @RequestBody SubmitRequest request) {
        return codingService.submit(id, request.code());
    }
}
