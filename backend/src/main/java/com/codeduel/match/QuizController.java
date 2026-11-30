 package com.codeduel.match;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rooms/{code}")
public class QuizController {

    private final QuizService quizService;

    public QuizController(QuizService quizService) {
        this.quizService = quizService;
    }

    public record SubmitAnswerRequest(
            @NotBlank @Size(max = 20) String playerName,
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
    public SubmitAnswerResponse submitAnswer(@PathVariable String code,
            @Valid @RequestBody SubmitAnswerRequest request) {
        boolean finished = quizService.submitAnswer(
                code, request.playerName().trim(), request.position(), request.selectedOption());
        return new SubmitAnswerResponse(finished);
    }

    @GetMapping("/progress")
    public QuizService.ProgressResponse getProgress(@PathVariable String code,
            @RequestParam("player") String player) {
        return quizService.getProgress(code, player.trim());
    }

    @GetMapping("/review")
    public QuizService.ReviewResponse getReview(@PathVariable String code,
            @RequestParam("player") String player) {
        return quizService.getReview(code, player.trim());
    }
}