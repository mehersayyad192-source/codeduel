 package com.codeduel.question;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface QuestionRepository extends JpaRepository<Question, Long> {

    List<Question> findAllByOrderBySortOrderAsc();

    List<Question> findByLevelNumberOrderBySortOrderAsc(int levelNumber);

    // Used by the expansion seeder to avoid inserting the same question twice
    boolean existsByLevelNumberAndSortOrder(int levelNumber, int sortOrder);
}