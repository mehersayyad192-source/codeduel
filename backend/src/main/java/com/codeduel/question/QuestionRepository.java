 package com.codeduel.question;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface QuestionRepository extends JpaRepository<Question, Long> {

    // All questions in order (kept for reference)
    List<Question> findAllByOrderBySortOrderAsc();

    // Questions for one game level (1 to 5), in order
    List<Question> findByLevelNumberOrderBySortOrderAsc(int levelNumber);
}