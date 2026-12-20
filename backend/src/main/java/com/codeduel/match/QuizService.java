 package com.codeduel.match;

import com.codeduel.level.ProgressService;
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
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.stream.Collectors;

@Service
public class QuizService {

    private static final int BASE_POINTS = 10;
    private static final int GRACE_SECONDS = 2;
    private static final int QUESTIONS_PER_MATCH = 10;

    private final RoomService roomService;
    private final QuestionRepository questionRepository;
    private final AnswerRepository answerRepository;
    private final ProgressService progressService;

    public QuizService(RoomService roomService,
            QuestionRepository questionRepository,
            AnswerRepository answerRepository,
            ProgressService progressService) {
        this.roomService = roomService;
        this.questionRepository = questionRepository;
        this.answerRepository = answerRepository;
        this.progressService = progressService;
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

    public record RivalProgress(String rivalName, int rivalAnswered, int totalQuestions,
            Integer lastPosition, Boolean lastCorrect, boolean rivalFinished) {
    }

    public record ProgressResponse(String status, int youAnswered, int totalQuestions,
            RivalProgress rival) {
    }

    // ---------- Questions (this room's set, without correct answer) ----------

    @Transactional(readOnly = true)
    public List<QuestionView> getQuestions(String code) {
        Room room = roomService.findOrThrow(code);
        if (room.getStatus() == RoomStatus.WAITING) {
            throw conflict("Match has not started yet");
        }
        List<Question> questions = levelQuestions(room);
        List<QuestionView> views = new ArrayList<>();
        for (int i = 0; i < questions.size(); i++) {
            Question q = questions.get(i);
            views.add(new QuestionView(i + 1, q.getTopic(), q.getLevel().name(),
                    q.getText(), q.getOptions(), q.getTimeLimitSec()));
        }
        return views;
    }

    // ---------- Answer submit + server scoring ----------

    @Transactional
    public boolean submitAnswer(String code, String playerName, int position, Integer selectedOption) {
        Room room = roomService.findOrThrow(code);

        if (room.getStatus() != RoomStatus.IN_PROGRESS) {
            throw conflict("Match is not running");
        }
        if (!room.getPlayers().contains(playerName)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You are not a player in this room");
        }

        List<Question> questions = levelQuestions(room);
        if (position < 1 || position > questions.size()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid question position");
        }
        if (answerRepository.findByRoomAndPlayerNameAndPosition(room, playerName, position).isPresent()) {
            throw conflict("You already answered this question");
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
            recordLevelResult(room);
        }
        return finished;
    }

    // Called once when the match finishes. Winner gets +1 win, loser gets +1 rival win.
    private void recordLevelResult(Room room) {
        if (room.isWinnerRecorded()) {
            return;
        }

        List<Answer> all = answerRepository.findByRoom(room);
        List<String> players = room.getPlayers();
        if (players.size() < 2) {
            return;
        }

        String p1 = players.get(0);
        String p2 = players.get(1);
        int s1 = totalPoints(all, p1);
        int s2 = totalPoints(all, p2);

        if (s1 == s2) {
            room.setWinnerRecorded(true);
            return;
        }

        String winner = s1 > s2 ? p1 : p2;
        String loser = s1 > s2 ? p2 : p1;
        int level = room.getLevel();

        progressService.recordMatch(winner, level, true);
        progressService.recordMatch(loser, level, false);

        room.setWinnerRecorded(true);
    }

    // Question N start: Q1 uses room.startedAt, other questions use the player's previous answer time
    private Instant questionOpenedAt(Room room, String playerName, int position) {
        if (position == 1) {
            if (room.getStartedAt() == null) {
                throw conflict("Match start time not found");
            }
            return room.getStartedAt();
        }
        return answerRepository.findByRoomAndPlayerNameAndPosition(room, playerName, position - 1)
                .map(Answer::getAnsweredAt)
                .orElseThrow(() -> conflict("Answer the previous question first"));
    }

    // Faster answer = more points. Base x level multiplier x speed factor (1.0 to 1.5)
    private int calculatePoints(Question question, long elapsedMs) {
        long limitMs = question.getTimeLimitSec() * 1000L;
        long clamped = Math.min(Math.max(elapsedMs, 0), limitMs);
        double timeLeftRatio = (limitMs - clamped) / (double) limitMs;
        double speedFactor = 1 + 0.5 * timeLeftRatio;
        return (int) Math.round(BASE_POINTS * question.getLevel().multiplier() * speedFactor);
    }

    // ---------- Live progress: rival status (no correct answer) ----------

    @Transactional(readOnly = true)
    public ProgressResponse getProgress(String code, String me) {
        Room room = roomService.findOrThrow(code);

        if (!room.getPlayers().contains(me)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You are not a player in this room");
        }

        String rivalName = room.getPlayers().stream()
                .filter(p -> !p.equals(me))
                .findFirst()
                .orElse(null);

        int total = levelQuestions(room).size();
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

    // ---------- Review (only when FINISHED) ----------

    @Transactional(readOnly = true)
    public ReviewResponse getReview(String code, String me) {
        Room room = roomService.findOrThrow(code);

        if (room.getStatus() != RoomStatus.FINISHED) {
            throw conflict("Match is not finished yet");
        }
        if (!room.getPlayers().contains(me)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You are not a player in this room");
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

        List<Question> questions = levelQuestions(room);
        List<QuestionReview> reviews = new ArrayList<>();

        for (int i = 0; i < questions.size(); i++) {
            Question q = questions.get(i);
            int position = i + 1;
            Answer mineAnswer = mine.get(position);
            Integer yourAnswer = mineAnswer == null ? null : mineAnswer.getSelectedOption();
            boolean isCorrect = mineAnswer != null && mineAnswer.isCorrect();

            reviews.add(new QuestionReview(
                    position, q.getTopic(), q.getText(), q.getOptions(),
                    yourAnswer, q.getCorrectOption(), isCorrect, q.getExplanation()));
        }

        ResultView result = new ResultView(
                me, rivalName, you, rival, you > rival, Math.abs(you - rival));

        return new ReviewResponse(result, reviews);
    }

    // ---------- Helpers ----------

    // The 10 questions for this room: picked at random from the level's bank.
    // The seed is the room code, so both players in one room get the same 10 in the same order.
    private List<Question> levelQuestions(Room room) {
        List<Question> bank = new ArrayList<>(
                questionRepository.findByLevelNumberOrderBySortOrderAsc(room.getLevel()));
        if (bank.size() <= QUESTIONS_PER_MATCH) {
            return bank;
        }
        Collections.shuffle(bank, new Random(room.getCode().hashCode()));
        return new ArrayList<>(bank.subList(0, QUESTIONS_PER_MATCH));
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