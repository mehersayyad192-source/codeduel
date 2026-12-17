 
package com.codeduel.coding;

import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.util.List;

// Adds new coding problems once each (checked by title). Runs after CodingSeeder.
@Component
@Order(10)
public class CodingExpansionSeeder implements CommandLineRunner {

    private static final String STARTER_JAVA = """
            import java.util.Scanner;

            public class Main {
                public static void main(String[] args) {
                    Scanner sc = new Scanner(System.in);
                    // write your solution here
                }
            }
            """;

    private static final String STARTER_JS = """
            const lines = require("fs").readFileSync(0, "utf8").split("\\n");
            // write your solution here
            """;

    private final CodingProblemRepository repository;

    public CodingExpansionSeeder(CodingProblemRepository repository) {
        this.repository = repository;
    }

    @Override
    public void run(String... args) {
        List<CodingProblem> problems = List.of(
            new CodingProblem("Palindrome check",
                "Read one word. Print true if it reads the same backwards, otherwise false.",
                STARTER_JAVA, STARTER_JS, 15,
                List.of(tc("racecar\n", "true"), tc("hello\n", "false"), tc("a\n", "true"))),

            new CodingProblem("Largest number",
                "First line: n. Second line: n integers. Print the largest one.",
                STARTER_JAVA, STARTER_JS, 20,
                List.of(tc("3\n4 9 2\n", "9"), tc("1\n-5\n", "-5"), tc("4\n1 1 1 1\n", "1")))
        );

        List<CodingProblem> toSave = problems.stream()
                .filter(p -> !repository.existsByTitle(p.getTitle()))
                .toList();
        if (!toSave.isEmpty()) {
            repository.saveAll(toSave);
        }
    }

    private static CodingTestCase tc(String input, String expected) {
        return new CodingTestCase(input, expected);
    }
}