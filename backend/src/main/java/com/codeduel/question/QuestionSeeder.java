package com.codeduel.question;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class QuestionSeeder implements CommandLineRunner {

    private final QuestionRepository questionRepository;

    public QuestionSeeder(QuestionRepository questionRepository) {
        this.questionRepository = questionRepository;
    }

    @Override
    public void run(String... args) {
        if (questionRepository.count() > 0) {
            return;
        }

        questionRepository.saveAll(List.of(
                new Question(1, "Java", Level.EASY, "Why is String immutable in Java?",
                        List.of("For performance and security", "Only to save memory",
                                "For the garbage collector", "It is mutable"),
                        0, "String is immutable for security, and so the String pool can safely share instances.", 20),

                new Question(2, "SQL", Level.EASY, "What does a primary key do?",
                        List.of("Allows duplicate values", "Uniquely identifies each row",
                                "Allows NULL values", "Stores only numbers"),
                        1, "A primary key uniquely identifies each row and does not allow NULL values.", 20),

                new Question(3, "React", Level.EASY, "What does useState return?",
                        List.of("Only the value", "The value and a setter function",
                                "Only a function", "A Promise"),
                        1, "useState returns an array with the current value and a function to update it.", 20),

                new Question(4, "Spring", Level.MEDIUM, "Which layer does the @Service annotation mark?",
                        List.of("Database table", "Business logic layer bean",
                                "Maps HTTP requests", "Test class"),
                        1, "@Service marks a class as a Spring bean that holds business logic.", 25),

                new Question(5, "SQL", Level.MEDIUM, "What is the difference between WHERE and HAVING?",
                        List.of("They are the same",
                                "WHERE filters rows before grouping, HAVING filters groups after grouping",
                                "HAVING runs first", "WHERE works only on numbers"),
                        1,
                        "WHERE filters individual rows before GROUP BY. HAVING filters the groups after aggregation.",
                        25),

                new Question(6, "JavaScript", Level.MEDIUM, "What does typeof null return?",
                        List.of("null", "object", "undefined", "string"),
                        1, "This is a long-standing JavaScript bug. typeof null returns 'object'.", 25),

                new Question(7, "Java", Level.HARD, "What does a Java 8+ HashMap do when a bucket gets too crowded?",
                        List.of("Converts the linked list into a tree", "Keeps it as a list always",
                                "Throws an error", "Only does this for null keys"),
                        0, "When a bucket has many collisions, it becomes a balanced tree, so lookups stay O(log n).",
                        30),

                new Question(8, "React", Level.HARD, "What happens to useEffect if the dependency array is []?",
                        List.of("Runs on every render", "Runs only once after mount",
                                "Never runs", "Runs on unmount"),
                        1, "An empty dependency array means the effect runs once, after the component mounts.", 30),

                new Question(9, "Database", Level.ADVANCED, "When is an index most helpful?",
                        List.of("Always on write-heavy tables", "On read-heavy filters and joins",
                                "Only on the primary key", "Never"),
                        1, "Indexes speed up reads, but they slow down inserts and updates a little.", 40),

                new Question(10, "Algorithms", Level.ADVANCED,
                        "Which sorting algorithm has an average complexity of O(n log n)?",
                        List.of("Bubble sort", "Merge sort", "Linear search", "Binary search"),
                        1, "Merge sort runs in O(n log n) on average and in the worst case.", 40)));
    }
}