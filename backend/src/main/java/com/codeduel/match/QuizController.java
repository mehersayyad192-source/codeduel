 package com.codeduel.match;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rooms/{code}")
public class QuizController {

    private final QuizService quizService;

    public QuizController(QuizService quizService) {
        this.quizService = quizService;
    }

    // Only the answer is sent. The player is the logged-in user.
    public record SubmitAnswerRequest(
            @Min(1) int position,
            @Min(0) @Max(3) Integer selectedOption) {
    }

    public record SubmitAnswerResponse(boolean finished) {
    }

    @GetMapping("/questions")
    public List<QuizService.QuestionView> getQuestions(@PathVariable String code) {
        return quizService.getQuestions(code);
    }

    @PostMapping("/answers")
    public SubmitAnswerResponse submitAnswer(@PathVariable String code, Authentication auth,
            @Valid @RequestBody SubmitAnswerRequest request) {
        boolean finished = quizService.submitAnswer(
                code, auth.getName(), request.position(), request.selectedOption());
        return new SubmitAnswerResponse(finished);
    }

    @GetMapping("/progress")
    public QuizService.ProgressResponse getProgress(@PathVariable String code, Authentication auth) {
        return quizService.getProgress(code, auth.getName());
    }

    @GetMapping("/review")
    public QuizService.ReviewResponse getReview(@PathVariable String code, Authentication auth) {
        return quizService.getReview(code, auth.getName());
    }
}