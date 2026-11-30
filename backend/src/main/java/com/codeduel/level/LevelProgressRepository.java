 package com.codeduel.level;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface LevelProgressRepository extends JpaRepository<LevelProgress, Long> {

    // Find one level row for a player
    Optional<LevelProgress> findByProfileNameAndLevel(String profileName, int level);

    // All level rows for a player
    List<LevelProgress> findByProfileNameOrderByLevelAsc(String profileName);
}
