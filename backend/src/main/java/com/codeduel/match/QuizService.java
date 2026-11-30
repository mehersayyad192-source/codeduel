 package com.codeduel.match;

import com.codeduel.question.Question;
import com.codeduel.question.QuestionRepository;
import com.codeduel.room.Room;
import com.codeduel.room.RoomService;
import com.codeduel.room.RoomStatus;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class QuizService {

    private static final int BASE_POINTS = 10;
    private static final int GRACE_SECONDS = 2;

    private final RoomService roomService;
    private final QuestionRepository questionRepository;
    private final AnswerRepository answerRepository;

    public QuizService(RoomService roomService,
            QuestionRepository questionRepository,
            AnswerRepository answerRepository) {
        this.roomService = roomService;
        this.questionRepository = questionRepository;
        this.answerRepository = answerRepository;
    }

    // ---------- Response DTOs ----------

    public record QuestionView(int position, String topic, String level,
            String text, List<String> options, int timeLimit) {
    }

    public record ResultView(String youName, String rivalName, int you, int rival,
            boolean youWon, int margin) {
    }

    public record QuestionReview(int position, String topic, String text, List<String> options,
            Integer yourAnswer, int correctAnswer, boolean isCorrect,
            String explanation) {
    }

    public record ReviewResponse(ResultView result, List<QuestionReview> questions) {
    }

    // ---------- Live progress (rival ka status) ----------

    public record RivalProgress(String rivalName, int rivalAnswered, int totalQuestions,
            Integer lastPosition, Boolean lastCorrect, boolean rivalFinished) {
    }

    public record ProgressResponse(String status, int youAnswered, int totalQuestions,
            RivalProgress rival) {
    }

    // ---------- Questions (bina correct answer ke) ----------

    @Transactional(readOnly = true)
    public List<QuestionView> getQuestions(String code) {
        Room room = roomService.findOrThrow(code);
        if (room.getStatus() == RoomStatus.WAITING) {
            throw conflict("Match abhi shuru nahi hua");
        }
        return questionRepository.findAllByOrderBySortOrderAsc().stream()
                .map(q -> new QuestionView(q.getSortOrder(), q.getTopic(), q.getLevel().name(),
                        q.getText(), q.getOptions(), q.getTimeLimitSec()))
                .toList();
    }

    // ---------- Answer submit + server scoring ----------

    @Transactional
    public boolean submitAnswer(String code, String playerName, int position, Integer selectedOption) {
        Room room = roomService.findOrThrow(code);

        if (room.getStatus() != RoomStatus.IN_PROGRESS) {
            throw conflict("Match abhi chal nahi raha");
        }
        if (!room.getPlayers().contains(playerName)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Tum is room ke player nahi ho");
        }

        List<Question> questions = questionRepository.findAllByOrderBySortOrderAsc();
        if (position < 1 || position > questions.size()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Galat question position");
        }
        if (answerRepository.findByRoomAndPlayerNameAndPosition(room, playerName, position).isPresent()) {
            throw conflict("Is question ka answer pehle se de chuke ho");
        }

        Instant openedAt = questionOpenedAt(room, playerName, position);
        Question question = questions.get(position - 1);
        Instant now = Instant.now();

        long elapsedMs = Duration.between(openedAt, now).toMillis();
        long limitMs = question.getTimeLimitSec() * 1000L;
        boolean timedOut = elapsedMs > limitMs + GRACE_SECONDS * 1000L;

        boolean correct = !timedOut
                && selectedOption != null
                && selectedOption == question.getCorrectOption();
        int points = correct ? calculatePoints(question, elapsedMs) : 0;

        answerRepository.saveAndFlush(
                new Answer(room, playerName, position, selectedOption, correct, points, now, timedOut));

        long totalExpected = (long) questions.size() * room.getPlayers().size();
        boolean finished = answerRepository.countByRoom(room) == totalExpected;
        if (finished) {
            room.setStatus(RoomStatus.FINISHED);
        }
        return finished;
    }

    // Question N ka start: Q1 ke liye room ka startedAt, baaki ke liye player ka
    // pichla answer time
    private Instant questionOpenedAt(Room room, String playerName, int position) {
        if (position == 1) {
            if (room.getStartedAt() == null) {
                throw conflict("Match ka start time nahi mila");
            }
            return room.getStartedAt();
        }
        return answerRepository.findByRoomAndPlayerNameAndPosition(room, playerName, position - 1)
                .map(Answer::getAnsweredAt)
                .orElseThrow(() -> conflict("Pehle previous question ka answer do"));
    }

    // Jaldi jawab = zyada points. Base x level multiplier x speed factor (1.0 se
    // 1.5)
    private int calculatePoints(Question question, long elapsedMs) {
        long limitMs = question.getTimeLimitSec() * 1000L;
        long clamped = Math.min(Math.max(elapsedMs, 0), limitMs);
        double timeLeftRatio = (limitMs - clamped) / (double) limitMs;
        double speedFactor = 1 + 0.5 * timeLeftRatio;
        return (int) Math.round(BASE_POINTS * question.getLevel().multiplier() * speedFactor);
    }

    // ---------- Live progress: rival ka status (bina correct answer ke) ----------

    @Transactional(readOnly = true)
    public ProgressResponse getProgress(String code, String me) {
        Room room = roomService.findOrThrow(code);

        if (!room.getPlayers().contains(me)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Tum is room ke player nahi ho");
        }

        String rivalName = room.getPlayers().stream()
                .filter(p -> !p.equals(me))
                .findFirst()
                .orElse(null);

        int total = (int) questionRepository.count();
        List<Answer> all = answerRepository.findByRoom(room);

        int youAnswered = (int) all.stream()
                .filter(a -> a.getPlayerName().equals(me))
                .count();

        RivalProgress rival = null;
        if (rivalName != null) {
            List<Answer> rivalAnswers = all.stream()
                    .filter(a -> a.getPlayerName().equals(rivalName))
                    .toList();

            Answer last = rivalAnswers.stream()
                    .max(Comparator.comparingInt(Answer::getPosition))
                    .orElse(null);

            rival = new RivalProgress(
                    rivalName,
                    rivalAnswers.size(),
                    total,
                    last == null ? null : last.getPosition(),
                    last == null ? null : last.isCorrect(),
                    rivalAnswers.size() >= total);
        }

        return new ProgressResponse(room.getStatus().name(), youAnswered, total, rival);
    }

    // ---------- Review (sirf FINISHED par) ----------

    @Transactional(readOnly = true)
    public ReviewResponse getReview(String code, String me) {
        Room room = roomService.findOrThrow(code);

        if (room.getStatus() != RoomStatus.FINISHED) {
            throw conflict("Match abhi khatam nahi hua");
        }
        if (!room.getPlayers().contains(me)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Tum is room ke player nahi ho");
        }

        String rivalName = room.getPlayers().stream()
                .filter(p -> !p.equals(me))
                .findFirst()
                .orElse("Rival");

        List<Answer> all = answerRepository.findByRoom(room);
        int you = totalPoints(all, me);
        int rival = totalPoints(all, rivalName);

        Map<Integer, Answer> mine = all.stream()
                .filter(a -> a.getPlayerName().equals(me))
                .collect(Collectors.toMap(Answer::getPosition, a -> a));

        List<Question> questions = questionRepository.findAllByOrderBySortOrderAsc();
        List<QuestionReview> reviews = new ArrayList<>();

        for (Question q : questions) {
            Answer mineAnswer = mine.get(q.getSortOrder());
            Integer yourAnswer = mineAnswer == null ? null : mineAnswer.getSelectedOption();
            boolean isCorrect = mineAnswer != null && mineAnswer.isCorrect();

            reviews.add(new QuestionReview(
                    q.getSortOrder(), q.getTopic(), q.getText(), q.getOptions(),
                    yourAnswer, q.getCorrectOption(), isCorrect, q.getExplanation()));
        }

        ResultView result = new ResultView(
                me, rivalName, you, rival, you > rival, Math.abs(you - rival));

        return new ReviewResponse(result, reviews);
    }

    private int totalPoints(List<Answer> answers, String player) {
        return answers.stream()
                .filter(a -> a.getPlayerName().equals(player))
                .mapToInt(Answer::getPoints)
                .sum();
    }

    private static ResponseStatusException conflict(String message) {
        return new ResponseStatusException(HttpStatus.CONFLICT, message);
    }
}