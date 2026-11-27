package com.codeduel.match;

import com.codeduel.room.Room;
import jakarta.persistence.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "answers", uniqueConstraints = @UniqueConstraint(columnNames = { "room_id", "player_name", "position" }))
public class Answer {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "room_id", nullable = false)
    private Room room;

    @Column(name = "player_name", nullable = false, length = 20)
    private String playerName;

    @Column(nullable = false)
    private int position;

    @Column(name = "selected_option")
    private Integer selectedOption;

    @Column(name = "is_correct", nullable = false)
    private boolean correct;

    @Column(nullable = false)
    private int points;

    @Column(name = "answered_at", nullable = false)
    private Instant answeredAt;

    @Column(name = "timed_out", nullable = false)
    private boolean timedOut;

    protected Answer() {
        // JPA ke liye
    }

    public Answer(Room room, String playerName, int position, Integer selectedOption,
            boolean correct, int points, Instant answeredAt, boolean timedOut) {
        this.room = room;
        this.playerName = playerName;
        this.position = position;
        this.selectedOption = selectedOption;
        this.correct = correct;
        this.points = points;
        this.answeredAt = answeredAt;
        this.timedOut = timedOut;
    }

    public String getPlayerName() {
        return playerName;
    }

    public int getPosition() {
        return position;
    }

    public Integer getSelectedOption() {
        return selectedOption;
    }

    public boolean isCorrect() {
        return correct;
    }

    public int getPoints() {
        return points;
    }

    public Instant getAnsweredAt() {
        return answeredAt;
    }

    public boolean isTimedOut() {
        return timedOut;
    }
}