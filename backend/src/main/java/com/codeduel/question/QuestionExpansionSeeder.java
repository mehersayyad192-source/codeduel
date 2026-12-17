 package com.codeduel.question;

import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

// Adds questions 6 to 10 for each level (HTML, CSS, Git, JavaScript).
// Runs after QuestionSeeder, and skips any slot that already has a question.
@Component
@Order(10)
public class QuestionExpansionSeeder implements CommandLineRunner {

    private final QuestionRepository questionRepository;

    public QuestionExpansionSeeder(QuestionRepository questionRepository) {
        this.questionRepository = questionRepository;
    }

    @Override
    public void run(String... args) {
        List<Question> toSave = new ArrayList<>();
        for (Question q : newQuestions()) {
            if (!questionRepository.existsByLevelNumberAndSortOrder(q.getLevelNumber(), q.getSortOrder())) {
                toSave.add(q);
            }
        }
        if (!toSave.isEmpty()) {
            questionRepository.saveAll(toSave);
        }
    }

    private static List<Question> newQuestions() {
        return List.of(
            // ===== LEVEL 1: Warm-up (Easy) =====
            q(1, 6, "HTML", Level.EASY, "Which tag is used for the largest heading?",
                List.of("<h6>", "<h1>", "<head>", "<heading>"), 1,
                "<h1> is the largest heading. <h6> is the smallest.", 20),
            q(1, 7, "HTML", Level.EASY, "Which attribute holds the URL of a link?",
                List.of("href", "src", "link", "url"), 0,
                "href holds the URL of an <a> element.", 20),
            q(1, 8, "CSS", Level.EASY, "Which property changes the text color?",
                List.of("font-color", "color", "text-color", "foreground"), 1,
                "The color property sets the text color.", 20),
            q(1, 9, "CSS", Level.EASY, "Which selector targets the element with id 'nav'?",
                List.of("#nav", ".nav", "nav", "*nav"), 0,
                "# selects by id, . selects by class.", 20),
            q(1, 10, "Git", Level.EASY, "Which command creates a new branch and switches to it?",
                List.of("git branch new", "git checkout -b new", "git new branch", "git switch --new"), 1,
                "git checkout -b creates the branch and switches to it in one step.", 20),

            // ===== LEVEL 2: Getting Serious (Medium) =====
            q(2, 6, "CSS", Level.MEDIUM, "What does justify-content: space-between do in a flex container?",
                List.of("Centers the items", "Spreads items with equal space between them", "Stacks items vertically", "Hides overflow"), 1,
                "space-between puts the first item at the start and the last at the end.", 25),
            q(2, 7, "Git", Level.MEDIUM, "Which command shows the commit history?",
                List.of("git log", "git history", "git show all", "git list"), 0,
                "git log lists commits, newest first.", 25),
            q(2, 8, "JavaScript", Level.MEDIUM, "What does Array.map return?",
                List.of("The same array", "A new array with transformed items", "undefined", "A number"), 1,
                "map builds and returns a new array and does not change the original.", 25),
            q(2, 9, "HTML", Level.MEDIUM, "Which element is the right choice for a site's main navigation links?",
                List.of("<nav>", "<div class='menu'>", "<menu>", "<links>"), 0,
                "<nav> marks up navigation, which helps screen readers and SEO.", 25),
            q(2, 10, "JavaScript", Level.MEDIUM, "What is the result of typeof []?",
                List.of("array", "object", "list", "undefined"), 1,
                "Arrays are objects in JavaScript, so typeof returns 'object'.", 25),

            // ===== LEVEL 3: Hard Mode (Hard) =====
            q(3, 6, "JavaScript", Level.HARD, "What is printed? console.log(1 + '2' + 3)",
                List.of("6", "123", "15", "NaN"), 1,
                "1 + '2' gives the string '12', then + 3 gives '123'.", 30),
            q(3, 7, "Git", Level.HARD, "What does git rebase do?",
                List.of("Deletes a branch", "Replays your commits on top of another base commit", "Creates a tag", "Undoes only the last commit"), 1,
                "Rebase rewrites your commits so they sit on a new base.", 30),
            q(3, 8, "CSS", Level.HARD, "Which selector has the highest specificity?",
                List.of("div", ".card", "#header", "*"), 2,
                "An id selector outweighs classes and element names.", 30),
            q(3, 9, "JavaScript", Level.HARD, "In the event loop, what runs before a setTimeout callback?",
                List.of("Another setTimeout", "Promise.then callbacks (microtasks)", "setInterval", "Nothing, it runs first"), 1,
                "Microtasks such as promises run before the next macrotask like setTimeout.", 30),
            q(3, 10, "HTML", Level.HARD, "What does the defer attribute on a script tag do?",
                List.of("Blocks HTML parsing", "Downloads in parallel and runs after parsing", "Runs before the page loads", "Removes the script"), 1,
                "defer downloads the script without blocking the parser and runs it after the HTML is parsed.", 30),

            // ===== LEVEL 4: Advanced =====
            q(4, 6, "Git", Level.ADVANCED, "What is the main difference between git merge and git rebase?",
                List.of("No difference", "Merge adds a merge commit, rebase rewrites commits onto a new base", "Rebase deletes history", "Merge works only on tags"), 1,
                "Merge keeps both histories with a merge commit. Rebase makes history linear.", 40),
            q(4, 7, "JavaScript", Level.ADVANCED, "What does a setTimeout inside a for loop with var print?",
                List.of("Each callback gets its own i", "All callbacks see the final value of i", "A compile error", "An infinite loop"), 1,
                "var is function scoped, so every callback shares one i. let creates a new i per loop.", 40),
            q(4, 8, "CSS", Level.ADVANCED, "What does position: sticky do?",
                List.of("Fixed to the viewport always", "Acts normal until a scroll point, then sticks", "Removes the element from layout", "Same as absolute"), 1,
                "sticky stays in the normal flow until the scroll threshold is reached.", 40),
            q(4, 9, "HTML", Level.ADVANCED, "What is the purpose of <meta name='viewport'>?",
                List.of("Sets the page title", "Controls layout scaling on mobile devices", "Loads fonts", "Sets the charset"), 1,
                "Without it, mobile browsers render the page at desktop width.", 40),
            q(4, 10, "JavaScript", Level.ADVANCED, "When fetch gets a 404 response, what happens?",
                List.of("It throws an error", "It resolves, and response.ok is false", "It returns undefined", "It retries automatically"), 1,
                "fetch only rejects on network failure. Check response.ok for HTTP errors.", 40),

            // ===== LEVEL 5: Final Boss (Mixed) =====
            q(5, 6, "Git", Level.HARD, "Which command undoes a commit but keeps the changes staged?",
                List.of("git reset --hard", "git reset --soft HEAD~1", "git revert --hard", "git clean -f"), 1,
                "--soft moves HEAD back one commit and keeps the changes in the index.", 30),
            q(5, 7, "CSS", Level.MEDIUM, "What does box-sizing: border-box change?",
                List.of("Removes borders", "The width includes padding and border", "Makes boxes round", "Adds a margin"), 1,
                "With border-box, padding and border are counted inside the width.", 25),
            q(5, 8, "JavaScript", Level.HARD, "What is the output of [1, 2, 3].includes(NaN)?",
                List.of("true", "false", "NaN", "An error"), 1,
                "The array has no NaN value, so includes returns false.", 30),
            q(5, 9, "HTML", Level.MEDIUM, "Which attribute helps password managers fill a login field?",
                List.of("autocomplete='current-password'", "name='pw'", "type='text'", "hidden"), 0,
                "autocomplete tells the browser what kind of value the field expects.", 25),
            q(5, 10, "JavaScript", Level.HARD, "What does Promise.allSettled do?",
                List.of("Rejects on the first failure", "Waits for all promises and reports each outcome", "Runs promises one by one", "Cancels pending promises"), 1,
                "allSettled never rejects. It returns a status for each promise.", 30)
        );
    }

    private static Question q(int levelNumber, int sortOrder, String topic, Level level, String text,
            List<String> options, int correct, String explanation, int timeLimit) {
        return new Question(levelNumber, sortOrder, topic, level, text, options, correct, explanation, timeLimit);
    }
}