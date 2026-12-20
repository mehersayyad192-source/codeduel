 package com.codeduel.question;

import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

// Adds 5 more questions per level (sort order 11 to 15), so each level has a bank of 15.
// A match picks 10 of them at random (same 10 for both players). Skips slots already filled.
@Component
@Order(10)
public class QuestionPoolSeeder implements CommandLineRunner {

    private final QuestionRepository questionRepository;

    public QuestionPoolSeeder(QuestionRepository questionRepository) {
        this.questionRepository = questionRepository;
    }

    @Override
    public void run(String... args) {
        List<Question> toSave = new ArrayList<>();
        for (Question q : pool()) {
            if (!questionRepository.existsByLevelNumberAndSortOrder(q.getLevelNumber(), q.getSortOrder())) {
                toSave.add(q);
            }
        }
        if (!toSave.isEmpty()) {
            questionRepository.saveAll(toSave);
        }
    }

    private static List<Question> pool() {
        return List.of(
            // ===== LEVEL 1: Warm-up (Easy) =====
            q(1, 11, "Java", Level.EASY, "Which method is the entry point of a Java program?",
                List.of("start()", "main(String[] args)", "run()", "init()"), 1,
                "The JVM starts execution at public static void main(String[] args).", 20),
            q(1, 12, "SQL", Level.EASY, "Which keyword removes duplicate rows in a SELECT?",
                List.of("UNIQUE", "DISTINCT", "ONLY", "SINGLE"), 1,
                "SELECT DISTINCT returns each distinct row once.", 20),
            q(1, 13, "React", Level.EASY, "What happens when you call the setter from useState?",
                List.of("The old value is mutated", "React schedules a re-render with the new value", "The page reloads", "Nothing happens"), 1,
                "The setter stores the new value and triggers a re-render.", 20),
            q(1, 14, "HTML", Level.EASY, "Which tag defines a paragraph?",
                List.of("<p>", "<para>", "<text>", "<pg>"), 0,
                "The <p> tag marks up a paragraph.", 20),
            q(1, 15, "Git", Level.EASY, "Which command shows the state of the working tree?",
                List.of("git status", "git show", "git check", "git state"), 0,
                "git status lists changed, staged and untracked files.", 20),

            // ===== LEVEL 2: Getting Serious (Medium) =====
            q(2, 11, "Spring", Level.MEDIUM, "Which annotation maps a method to HTTP GET?",
                List.of("@GetMapping", "@Get", "@RequestGet", "@HttpGet"), 0,
                "@GetMapping is the shortcut for @RequestMapping(method = GET).", 25),
            q(2, 12, "SQL", Level.MEDIUM, "Which clause limits how many rows a query returns?",
                List.of("LIMIT", "MAX", "TOP ROWS", "CUT"), 0,
                "LIMIT n returns at most n rows (supported in PostgreSQL and MySQL).", 25),
            q(2, 13, "JavaScript", Level.MEDIUM, "What does const prevent?",
                List.of("Changing the contents of an object", "Reassigning the variable binding", "Hoisting", "Garbage collection"), 1,
                "const stops the variable from being reassigned. An object's contents can still change.", 25),
            q(2, 14, "CSS", Level.MEDIUM, "Which declaration makes an element a grid container?",
                List.of("display: grid", "display: block-grid", "display: matrix", "display: table-grid"), 0,
                "display: grid turns the element into a grid container.", 25),
            q(2, 15, "Git", Level.MEDIUM, "Which command stages all changes in the current folder?",
                List.of("git add .", "git push all", "git save", "git stage -all-now"), 0,
                "git add . stages changes in the current directory and below.", 25),

            // ===== LEVEL 3: Hard Mode (Hard) =====
            q(3, 11, "Java", Level.HARD, "What does String.intern() return?",
                List.of("A new String object every time", "The canonical reference from the string pool", "null for literals", "A char array"), 1,
                "intern() returns the pooled instance with the same content.", 30),
            q(3, 12, "Spring", Level.HARD, "What is the default scope of a Spring bean?",
                List.of("prototype", "request", "singleton", "session"), 2,
                "Spring beans are singletons unless you change the scope.", 30),
            q(3, 13, "JavaScript", Level.HARD, "What does Object.freeze do?",
                List.of("Makes the object deep read-only", "Stops adding, removing or changing its own properties (shallow)", "Deletes the object", "Converts it to JSON"), 1,
                "freeze is shallow: nested objects can still change.", 30),
            q(3, 14, "Database", Level.HARD, "What does a composite index on (a, b) help with most?",
                List.of("Queries filtering on b alone", "Queries filtering on a, or on a and b together", "Only primary keys", "Full-text search"), 1,
                "The leftmost column rule: the index helps when a is part of the filter.", 30),
            q(3, 15, "React", Level.HARD, "When does React.memo help?",
                List.of("It always makes rendering faster", "It skips re-rendering when props have not changed", "It stores data in localStorage", "It replaces useEffect"), 1,
                "memo compares props and skips the render when they are equal.", 30),

            // ===== LEVEL 4: Advanced =====
            q(4, 11, "Algorithms", Level.ADVANCED, "What is the time complexity of inserting into a binary heap?",
                List.of("O(1)", "O(log n)", "O(n)", "O(n log n)"), 1,
                "The new item sifts up the tree, which has log n levels.", 40),
            q(4, 12, "Database", Level.ADVANCED, "What can go wrong with NOT IN when the subquery returns a NULL?",
                List.of("It always returns all rows", "It can return no rows, because x = NULL is unknown", "It raises a syntax error", "It ignores the NULL silently"), 1,
                "NOT IN with a NULL in the list evaluates to unknown, so rows are filtered out.", 40),
            q(4, 13, "Java", Level.ADVANCED, "What is a race condition?",
                List.of("Two threads producing the same output by design", "An outcome that depends on the timing of unsynchronized access to shared data", "A deadlock between two locks", "A thread that never starts"), 1,
                "Two threads update shared state without coordination, so the result depends on timing.", 40),
            q(4, 14, "Spring", Level.ADVANCED, "What does @Transactional(readOnly = true) mainly signal?",
                List.of("The data is encrypted", "Read-only work, so the database and JPA can optimise", "The method cannot throw exceptions", "The method runs in a new thread"), 1,
                "It is a hint for read-only transactions, not a security feature.", 40),
            q(4, 15, "Networking", Level.ADVANCED, "What does HTTP status 401 mean?",
                List.of("Forbidden for this user", "Not authenticated (missing or invalid credentials)", "Resource not found", "Server error"), 1,
                "401 means you are not logged in. 403 means logged in but not allowed.", 40),

            // ===== LEVEL 5: Final Boss (Mixed) =====
            q(5, 11, "Java", Level.HARD, "Which collection keeps insertion order and allows fast lookup by key?",
                List.of("HashMap", "LinkedHashMap", "TreeMap", "HashSet"), 1,
                "LinkedHashMap keeps insertion order and gives O(1) lookup.", 30),
            q(5, 12, "SQL", Level.MEDIUM, "Which join keeps rows from both tables even when nothing matches?",
                List.of("INNER JOIN", "FULL OUTER JOIN", "CROSS JOIN only", "SELF JOIN"), 1,
                "A full outer join keeps unmatched rows from both sides with NULLs.", 25),
            q(5, 13, "Git", Level.HARD, "Which command undoes a commit safely, without rewriting shared history?",
                List.of("git reset --hard", "git revert", "git rebase", "git clean"), 1,
                "revert creates a new commit that undoes the change.", 30),
            q(5, 14, "JavaScript", Level.MEDIUM, "What does Array.filter return?",
                List.of("The first matching item", "A new array with the items that pass the test", "A boolean", "The original array, modified"), 1,
                "filter returns a new array and leaves the original unchanged.", 25),
            q(5, 15, "Algorithms", Level.ADVANCED, "Which algorithm finds shortest paths when all edge weights are non-negative?",
                List.of("Bellman-Ford only", "Dijkstra", "Kruskal", "Topological sort"), 1,
                "Dijkstra's algorithm handles non-negative weights efficiently.", 40)
        );
    }

    private static Question q(int levelNumber, int sortOrder, String topic, Level level, String text,
            List<String> options, int correct, String explanation, int timeLimit) {
        return new Question(levelNumber, sortOrder, topic, level, text, options, correct, explanation, timeLimit);
    }
}
