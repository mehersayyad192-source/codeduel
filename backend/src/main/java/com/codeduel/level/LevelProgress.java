package com.codeduel.level;

import jakarta.persistence.*;

// One row per player per level. Tracks wins on that level.
@Entity
@Table(name = "level_progress",
       uniqueConstraints = @UniqueConstraint(columnNames = { "profile_name", "level" }))
public class LevelProgress {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Guest name (profile) of the player
    @Column(name = "profile_name", nullable = false, length = 20)
    private String profileName;

    // Level number, 1 to 5
    @Column(nullable = false)
    private int level;

    // Matches this player won on this level
    @Column(name = "player_wins", nullable = false)
    private int playerWins;

    // Matches the rival won on this level (for the score display)
    @Column(name = "rival_wins", nullable = false)
    private int rivalWins;

    // True once playerWins reaches 2
    @Column(nullable = false)
    private boolean cleared;

    protected LevelProgress() {
        // JPA ke liye
    }

    public LevelProgress(String profileName, int level) {
        this.profileName = profileName;
        this.level = level;
        this.playerWins = 0;
        this.rivalWins = 0;
        this.cleared = false;
    }

    // Records one match result. Clears the level after 2 wins.
    public void recordWin() {
        playerWins++;
        if (playerWins >= 2) {
            cleared = true;
        }
    }

    public void recordLoss() {
        rivalWins++;
    }

    public Long getId() { return id; }
    public String getProfileName() { return profileName; }
    public int getLevel() { return level; }
    public int getPlayerWins() { return playerWins; }
    public int getRivalWins() { return rivalWins; }
    public boolean isCleared() { return cleared; }
} 