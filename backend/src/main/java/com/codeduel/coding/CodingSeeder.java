 package com.codeduel.coding;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;
import org.springframework.core.annotation.Order;

// Seeds 4 coding problems once (only when the table is empty)
@Component
@Order(1)
public class CodingSeeder implements CommandLineRunner {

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

    public CodingSeeder(CodingProblemRepository repository) {
        this.repository = repository;
    }

    @Override
    public void run(String... args) {
        if (repository.count() > 0) {
            return;
        }

        repository.saveAll(List.of(
            new CodingProblem("Reverse a string",
                "Read one line from stdin and print it reversed.",
                STARTER_JAVA, STARTER_JS, 10,
                List.of(tc("hello\n", "olleh"), tc("a\n", "a"), tc("Java\n", "avaJ"))),

            new CodingProblem("Sum of an array",
                "First line: n. Second line: n integers. Print their sum.",
                STARTER_JAVA, STARTER_JS, 20,
                List.of(tc("5\n1 2 3 4 5\n", "15"), tc("3\n-1 0 1\n", "0"), tc("1\n100\n", "100"))),

            new CodingProblem("Count vowels",
                "Read one word. Print how many of a, e, i, o, u it has (case-insensitive).",
                STARTER_JAVA, STARTER_JS, 20,
                List.of(tc("education\n", "5"), tc("rhythm\n", "0"), tc("AEIOU\n", "5"))),

            new CodingProblem("Fibonacci",
                "Read n. Print the n-th Fibonacci number, with F(0) = 0 and F(1) = 1.",
                STARTER_JAVA, STARTER_JS, 30,
                List.of(tc("10\n", "55"), tc("1\n", "1"), tc("0\n", "0"), tc("40\n", "102334155")))
        ));
    }

    private static CodingTestCase tc(String input, String expected) {
        return new CodingTestCase(input, expected);
    }
}