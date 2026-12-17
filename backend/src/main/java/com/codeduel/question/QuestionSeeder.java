 package com.codeduel.question;



import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;
import org.springframework.core.annotation.Order;

@Component
@Order(1)
public class QuestionSeeder implements CommandLineRunner {
// public class QuestionSeeder implements CommandLineRunner {

    private final QuestionRepository questionRepository;

    public QuestionSeeder(QuestionRepository questionRepository) {
        this.questionRepository = questionRepository;
    }

    @Override
    public void run(String... args) {
        // Seed only when the table is empty
        if (questionRepository.count() > 0) {
            return;
        }

        questionRepository.saveAll(List.of(
            // ===== LEVEL 1: Warm-up (Easy) =====
            q(1, 1, "Java", Level.EASY, "Why is String immutable in Java?",
                List.of("For performance and security", "Only to save memory", "For the garbage collector", "It is mutable"),
                0, "String is immutable for security, and so the String pool can safely share instances.", 20),
            q(1, 2, "SQL", Level.EASY, "What does a primary key do?",
                List.of("Allows duplicate values", "Uniquely identifies each row", "Allows NULL values", "Stores only numbers"),
                1, "A primary key uniquely identifies each row and does not allow NULL values.", 20),
            q(1, 3, "React", Level.EASY, "What does useState return?",
                List.of("Only the value", "The value and a setter function", "Only a function", "A Promise"),
                1, "useState returns an array with the current value and a function to update it.", 20),
            q(1, 4, "Java", Level.EASY, "Which keyword is used to inherit a class in Java?",
                List.of("implements", "extends", "inherits", "super"),
                1, "extends is used for class inheritance. implements is used for interfaces.", 20),
            q(1, 5, "SQL", Level.EASY, "Which SQL clause is used to filter rows?",
                List.of("GROUP BY", "ORDER BY", "WHERE", "HAVING"),
                2, "WHERE filters individual rows before grouping.", 20),
            q(1, 6, "React", Level.EASY, "What does JSX compile to?",
                List.of("HTML files", "React.createElement calls", "CSS rules", "SQL queries"),
                1, "JSX is syntactic sugar that compiles to React.createElement calls.", 20),
            q(1, 7, "Java", Level.EASY, "Which collection does not allow duplicate elements?",
                List.of("ArrayList", "LinkedList", "HashSet", "HashMap values"),
                2, "A Set does not allow duplicates, so HashSet rejects repeated elements.", 20),
            q(1, 8, "SQL", Level.EASY, "Which command removes all rows but keeps the table?",
                List.of("DROP TABLE", "DELETE FROM table", "REMOVE TABLE", "TRUNCATE DATABASE"),
                1, "DELETE FROM table removes the rows and keeps the table structure.", 20),
            q(1, 9, "React", Level.EASY, "What is the purpose of the key prop in a list?",
                List.of("Styling the list", "Helps React identify which items changed", "Sets the list color", "Encrypts the data"),
                1, "Keys help React track list items efficiently when they change.", 20),
            q(1, 10, "Java", Level.EASY, "What does the final keyword do on a variable?",
                List.of("Makes it mutable", "Makes it a constant that cannot be reassigned", "Makes it static", "Deletes it"),
                1, "A final variable can be assigned only once.", 20),

            // ===== LEVEL 2: Getting Serious (Medium) =====
            q(2, 1, "Spring", Level.MEDIUM, "Which layer does the @Service annotation mark?",
                List.of("Database table", "Business logic layer bean", "Maps HTTP requests", "Test class"),
                1, "@Service marks a class as a Spring bean that holds business logic.", 25),
            q(2, 2, "SQL", Level.MEDIUM, "What is the difference between WHERE and HAVING?",
                List.of("They are the same", "WHERE filters rows before grouping, HAVING filters groups after grouping", "HAVING runs first", "WHERE works only on numbers"),
                1, "WHERE filters individual rows before GROUP BY. HAVING filters the groups after aggregation.", 25),
            q(2, 3, "JavaScript", Level.MEDIUM, "What does typeof null return?",
                List.of("null", "object", "undefined", "string"),
                1, "This is a long-standing JavaScript bug. typeof null returns 'object'.", 25),
            q(2, 4, "Spring", Level.MEDIUM, "What does @Autowired do?",
                List.of("Creates a database table", "Injects a dependency automatically", "Starts the server", "Validates input"),
                1, "@Autowired asks Spring to inject a matching bean for the field, constructor or setter.", 25),
            q(2, 5, "SQL", Level.MEDIUM, "What does an INNER JOIN return?",
                List.of("All rows from both tables", "Only rows that match in both tables", "All rows from the left table", "Only unmatched rows"),
                1, "INNER JOIN returns rows where the join condition matches in both tables.", 25),
            q(2, 6, "JavaScript", Level.MEDIUM, "What is the output of [] == false?",
                List.of("true", "false", "undefined", "Error"),
                0, "Loose equality converts both sides to numbers: [] becomes 0 and false becomes 0, so it is true.", 25),
            q(2, 7, "Spring", Level.MEDIUM, "Which annotation marks a REST controller?",
                List.of("@Entity", "@RestController", "@Repository", "@Bean"),
                1, "@RestController combines @Controller and @ResponseBody for REST APIs.", 25),
            q(2, 8, "JavaScript", Level.MEDIUM, "What does 'let' do that 'var' does not?",
                List.of("Allows redeclaration", "Block scoping", "Makes global variable", "Hoists to top as undefined"),
                1, "let is block scoped, while var is function scoped.", 25),
            q(2, 9, "SQL", Level.MEDIUM, "What does GROUP BY do?",
                List.of("Sorts rows", "Groups rows that share values, for aggregate functions", "Removes duplicates only", "Joins two tables"),
                1, "GROUP BY groups rows with the same values so aggregates like COUNT work per group.", 25),
            q(2, 10, "Spring", Level.MEDIUM, "What does @Transactional do?",
                List.of("Creates a table", "Manages database transactions around a method", "Logs requests", "Encrypts data"),
                1, "@Transactional wraps a method in a transaction, committing or rolling back.", 25),

            // ===== LEVEL 3: Hard Mode (Hard) =====
            q(3, 1, "Java", Level.HARD, "What does a Java 8+ HashMap do when a bucket gets too crowded?",
                List.of("Converts the linked list into a tree", "Keeps it as a list always", "Throws an error", "Only does this for null keys"),
                0, "When a bucket has many collisions, it becomes a balanced tree, so lookups stay O(log n).", 30),
            q(3, 2, "React", Level.HARD, "What happens to useEffect if the dependency array is []?",
                List.of("Runs on every render", "Runs only once after mount", "Never runs", "Runs on unmount"),
                1, "An empty dependency array means the effect runs once, after the component mounts.", 30),
            q(3, 3, "Java", Level.HARD, "What is printed? int x = 5; x = x++ + ++x; System.out.println(x);",
                List.of("10", "11", "12", "13"),
                2, "x++ gives 5 (x becomes 6), ++x makes x 7 and gives 7, so 5 + 7 = 12 is assigned to x.", 30),
            q(3, 4, "React", Level.HARD, "Why must you not mutate state directly in React?",
                List.of("It is slower to type", "React will not detect the change and will not re-render", "It breaks CSS", "It causes a database error"),
                1, "React relies on new object references to detect changes. Mutating state skips re-rendering.", 30),
            q(3, 5, "Java", Level.HARD, "What is the result of 'a' + 1 + 2 in Java, where a is a String 'a'?",
                List.of("a12", "a3", "13", "Error"),
                0, "Left to right: 'a' + 1 gives 'a1', then + 2 gives 'a12'.", 30),
            q(3, 6, "SQL", Level.HARD, "What does a LEFT JOIN return when there is no match on the right?",
                List.of("The row is dropped", "The left row with NULLs for the right columns", "An error", "Only the right row"),
                1, "LEFT JOIN keeps every left row, filling right columns with NULL when unmatched.", 30),
            q(3, 7, "JavaScript", Level.HARD, "What is the output of typeof NaN?",
                List.of("NaN", "number", "undefined", "object"),
                1, "NaN means Not a Number, but its type is number.", 30),
            q(3, 8, "Java", Level.HARD, "Which exception is checked in Java?",
                List.of("NullPointerException", "IOException", "ArithmeticException", "IllegalArgumentException"),
                1, "IOException is checked and must be caught or declared. The others are unchecked (RuntimeException).", 30),
            q(3, 9, "React", Level.HARD, "What does useMemo do?",
                List.of("Stores a value across renders, recomputing only when dependencies change", "Stores data in the database", "Creates a new component", "Stops rendering"),
                0, "useMemo caches a computed value and recomputes it only when its dependencies change.", 30),
            q(3, 10, "JavaScript", Level.HARD, "What is a closure?",
                List.of("A closed database", "A function that remembers variables from its outer scope", "A type of loop", "A CSS property"),
                1, "A closure is a function that keeps access to variables from the scope where it was created.", 30),

            // ===== LEVEL 4: Advanced =====
            q(4, 1, "Database", Level.ADVANCED, "When is an index most helpful?",
                List.of("Always on write-heavy tables", "On read-heavy filters and joins", "Only on the primary key", "Never"),
                1, "Indexes speed up reads, but they slow down inserts and updates a little.", 40),
            q(4, 2, "Algorithms", Level.ADVANCED, "Which sorting algorithm has an average complexity of O(n log n)?",
                List.of("Bubble sort", "Merge sort", "Linear search", "Binary search"),
                1, "Merge sort runs in O(n log n) on average and in the worst case.", 40),
            q(4, 3, "Database", Level.ADVANCED, "What does ACID stand for?",
                List.of("Atomicity, Consistency, Isolation, Durability", "Access, Control, Index, Data", "Atomic, Cached, Indexed, Distributed", "Async, Clean, Input, Output"),
                0, "ACID are the four guarantees that keep transactions reliable.", 40),
            q(4, 4, "Algorithms", Level.ADVANCED, "What is the time complexity of binary search?",
                List.of("O(n)", "O(log n)", "O(n^2)", "O(1)"),
                1, "Binary search halves the search space each step, so it takes O(log n).", 40),
            q(4, 5, "Database", Level.ADVANCED, "What is a deadlock?",
                List.of("A table with no rows", "Two transactions waiting on each other's locks forever", "A failed backup", "A slow query"),
                1, "A deadlock happens when transactions hold locks that the other needs, so neither can proceed.", 40),
            q(4, 6, "Algorithms", Level.ADVANCED, "Which data structure gives O(1) average lookup?",
                List.of("Linked list", "Hash table", "Binary tree", "Stack"),
                1, "A hash table finds keys in O(1) on average using a hash function.", 40),
            q(4, 7, "Database", Level.ADVANCED, "What does the isolation level SERIALIZABLE prevent?",
                List.of("Only dirty reads", "Dirty reads, non-repeatable reads and phantom reads", "Nothing", "Only deletes"),
                1, "SERIALIZABLE gives the strongest isolation, so transactions behave as if run one by one.", 40),
            q(4, 8, "Algorithms", Level.ADVANCED, "What is the worst-case complexity of quicksort?",
                List.of("O(n log n)", "O(n^2)", "O(log n)", "O(n)"),
                1, "Quicksort degrades to O(n^2) when pivots are chosen badly, for example on sorted input.", 40),
            q(4, 9, "Database", Level.ADVANCED, "What is normalization?",
                List.of("Making data bigger", "Organizing tables to reduce redundancy", "Encrypting data", "Deleting old data"),
                1, "Normalization splits data into related tables to avoid duplicate information.", 40),
            q(4, 10, "Algorithms", Level.ADVANCED, "What is dynamic programming mainly used for?",
                List.of("Drawing graphics", "Solving problems by reusing answers to smaller subproblems", "Sending network requests", "Styling pages"),
                1, "Dynamic programming stores results of subproblems to avoid repeated work.", 40),

            // ===== LEVEL 5: Final Boss (Mixed) =====
            q(5, 1, "Java", Level.HARD, "Which of these is NOT a Java access modifier?",
                List.of("public", "private", "protected", "internal"),
                3, "Java has public, protected, default, and private. internal is not a Java modifier.", 30),
            q(5, 2, "SQL", Level.MEDIUM, "Which SQL command adds a new column to a table?",
                List.of("ALTER TABLE ADD COLUMN", "INSERT COLUMN", "CREATE COLUMN", "UPDATE TABLE NEW"),
                0, "ALTER TABLE ... ADD COLUMN changes the table structure.", 25),
            q(5, 3, "React", Level.HARD, "What is the difference between controlled and uncontrolled components?",
                List.of("Controlled uses React state for the value, uncontrolled uses the DOM", "They are the same", "Uncontrolled uses state", "Controlled uses the DOM"),
                0, "A controlled input's value comes from React state. An uncontrolled input keeps its value in the DOM.", 30),
            q(5, 4, "Spring", Level.HARD, "What does Dependency Injection mean?",
                List.of("Writing SQL queries", "Objects receive their dependencies from outside instead of creating them", "Injecting code into a browser", "Encrypting passwords"),
                1, "DI means a class gets its dependencies from the framework or caller, which makes testing easier.", 30),
            q(5, 5, "JavaScript", Level.MEDIUM, "What does Promise.all do?",
                List.of("Runs promises one by one", "Waits for all promises, rejects if any rejects", "Cancels all promises", "Returns the first resolved value only"),
                1, "Promise.all resolves with all results when every promise resolves, and rejects on the first failure.", 25),
            q(5, 6, "Database", Level.ADVANCED, "What is a foreign key?",
                List.of("A key from another country", "A column that references the primary key of another table", "A backup key", "An encrypted password"),
                1, "A foreign key links rows in one table to rows in another table.", 40),
            q(5, 7, "Algorithms", Level.ADVANCED, "What is the space complexity of merge sort?",
                List.of("O(1)", "O(log n)", "O(n)", "O(n^2)"),
                2, "Merge sort needs extra arrays of size n to merge the halves.", 40),
            q(5, 8, "Java", Level.HARD, "What is the purpose of the 'equals' method override with 'hashCode'?",
                List.of("Speed up printing", "Objects that are equal must have the same hash code", "Remove duplicates from arrays", "Sort objects"),
                1, "If two objects are equal, their hashCode must match, otherwise HashMap and HashSet break.", 30),
            q(5, 9, "React", Level.MEDIUM, "What does the React Router <Link> component do?",
                List.of("Reloads the whole page", "Navigates without a full page reload", "Opens a new tab only", "Sends an API request"),
                1, "Link changes the URL and renders the matching route without a full page reload.", 25),
            q(5, 10, "Spring", Level.HARD, "What does @Valid do in a Spring controller?",
                List.of("Starts a valid session", "Triggers bean validation on the request body", "Checks the database", "Creates a valid token"),
                1, "@Valid tells Spring to validate the annotated request object with constraints like @NotBlank.", 30)
        ));
    }

    // Helper: builds one question
    private static Question q(int levelNumber, int sortOrder, String topic, Level level, String text,
            List<String> options, int correct, String explanation, int timeLimit) {
        return new Question(levelNumber, sortOrder, topic, level, text, options, correct, explanation, timeLimit);
    }
}