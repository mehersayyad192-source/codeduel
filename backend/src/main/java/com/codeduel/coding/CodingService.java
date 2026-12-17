 package com.codeduel.coding;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class CodingService {

    private static final int MAX_CODE_LENGTH = 8000;

    private final CodingProblemRepository repository;
    private final Judge0Client judge0;

    public CodingService(CodingProblemRepository repository, Judge0Client judge0) {
        this.repository = repository;
        this.judge0 = judge0;
    }

    // ---------- Response DTOs ----------

    public record ProblemSummary(Long id, String title, int points, int testCount) {}

    public record ProblemView(Long id, String title, String statement, String starterCode,
            String starterCodeJs, int points, int testCount) {}

    // Hidden tests: only the number and status are shown, never the expected output
    public record TestResult(int number, boolean passed, String status) {}

    public record SubmitResponse(int passed, int total, int score, List<TestResult> results,
            String compileError) {}

    // ---------- Read ----------

    @Transactional(readOnly = true)
    public List<ProblemSummary> listProblems() {
        return repository.findAll().stream()
                .sorted(Comparator.comparing(CodingProblem::getId))
                .map(p -> new ProblemSummary(p.getId(), p.getTitle(), p.getPoints(), p.getTests().size()))
                .toList();
    }

    @Transactional(readOnly = true)
    public ProblemView getProblem(Long id) {
        CodingProblem p = findOrThrow(id);
        return new ProblemView(p.getId(), p.getTitle(), p.getStatement(), p.getStarterCode(),
                p.getStarterCodeJs(), p.getPoints(), p.getTests().size());
    }

    // ---------- Submit: run every hidden test through Judge0 ----------

    public SubmitResponse submit(Long id, String code, String language) {
        if (code.length() > MAX_CODE_LENGTH) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Code is too long");
        }

        Judge0Client.Language lang = Judge0Client.Language.from(language);
        CodingProblem problem = findOrThrow(id);
        List<CodingTestCase> tests = problem.getTests();
        List<TestResult> results = new ArrayList<>();
        int passed = 0;

        for (int i = 0; i < tests.size(); i++) {
            CodingTestCase test = tests.get(i);
            Judge0Client.RunResult run;
            try {
                run = judge0.run(code, test.getInput(), lang);
            } catch (RestClientException | IllegalStateException e) {
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                        "Code runner is not reachable. Try again in a moment.");
            }

            // Compile error: no test can run, so stop and return the compiler message
            if (run.isCompileError()) {
                return new SubmitResponse(0, tests.size(), 0, List.of(), run.compileOutput());
            }

            boolean ok = normalize(run.stdout()).equals(normalize(test.getExpectedOutput()));
            if (ok) {
                passed++;
            }
            results.add(new TestResult(i + 1, ok, statusOf(run, ok)));
        }

        int score = tests.isEmpty() ? 0 : passed * problem.getPoints() / tests.size();
        return new SubmitResponse(passed, tests.size(), score, results, null);
    }

    // ---------- Helpers ----------

    private CodingProblem findOrThrow(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Problem not found"));
    }

    private static String statusOf(Judge0Client.RunResult run, boolean ok) {
        if (ok) return "Passed";
        if (run.statusId() == 5) return "Time limit exceeded";
        if (run.statusId() >= 7 && run.statusId() <= 12) return "Runtime error";
        return "Wrong answer";
    }

    // Ignore \r, extra spaces and trailing blank lines, so formatting does not fail a correct answer
    private static String normalize(String s) {
        if (s == null) return "";
        return Arrays.stream(s.replace("\r", "").split("\n"))
                .map(String::strip)
                .collect(Collectors.joining("\n"))
                .strip();
    }
}