 package com.codeduel.level;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
public class ProgressService {

    // Total levels in the game
    public static final int TOTAL_LEVELS = 5;

    // Wins needed to clear a level
    public static final int WINS_TO_CLEAR = 2;

    private final LevelProgressRepository repository;

    public ProgressService(LevelProgressRepository repository) {
        this.repository = repository;
    }

    // ---------- Response DTOs ----------

    public record LevelView(int level, int playerWins, int rivalWins, boolean cleared, boolean unlocked) {
    }

    public record ProgressView(String profileName, int highestUnlocked, int clearedCount,
            List<LevelView> levels) {
    }

    // ---------- Read ----------

    // Full level list for the dashboard and levels page
    @Transactional(readOnly = true)
    public ProgressView getProgress(String profileName) {
        List<LevelProgress> rows = repository.findByProfileNameOrderByLevelAsc(profileName);

        int highest = 1;
        int cleared = 0;
        List<LevelView> levels = new ArrayList<>();

        for (int lv = 1; lv <= TOTAL_LEVELS; lv++) {
            LevelProgress row = findRow(rows, lv);
            int pw = row == null ? 0 : row.getPlayerWins();
            int rw = row == null ? 0 : row.getRivalWins();
            boolean isCleared = row != null && row.isCleared();

            // Level is unlocked if level 1, or if the previous level is cleared
            boolean unlocked = lv == 1 || isPreviousCleared(rows, lv);

            if (isCleared) cleared++;
            if (unlocked) highest = lv;

            levels.add(new LevelView(lv, pw, rw, isCleared, unlocked));
        }

        return new ProgressView(profileName, highest, cleared, levels);
    }

    // ---------- Write ----------

    // Called when a match on this level ends. Winner gets +1 win, loser gets +1 rival win.
    @Transactional
    public void recordMatch(String profileName, int level, boolean won) {
        LevelProgress row = repository.findByProfileNameAndLevel(profileName, level)
                .orElseGet(() -> new LevelProgress(profileName, level));

        if (won) {
            row.recordWin();
        } else {
            row.recordLoss();
        }
        repository.save(row);
    }

    // ---------- Helpers ----------

    private LevelProgress findRow(List<LevelProgress> rows, int level) {
        for (LevelProgress r : rows) {
            if (r.getLevel() == level) return r;
        }
        return null;
    }

    private boolean isPreviousCleared(List<LevelProgress> rows, int level) {
        LevelProgress prev = findRow(rows, level - 1);
        return prev != null && prev.isCleared();
    }
}