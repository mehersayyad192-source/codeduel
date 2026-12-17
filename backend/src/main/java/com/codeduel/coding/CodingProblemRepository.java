 package com.codeduel.coding;

import org.springframework.data.jpa.repository.JpaRepository;

public interface CodingProblemRepository extends JpaRepository<CodingProblem, Long> {

    boolean existsByTitle(String title);
}