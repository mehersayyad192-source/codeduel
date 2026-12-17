 package com.codeduel.coding;

import jakarta.persistence.*;

import java.util.ArrayList;
import java.util.List;

// A coding problem: statement, starter code (Java and JavaScript), points, and hidden test cases
@Entity
@Table(name = "coding_problems")
public class CodingProblem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String title;

    @Column(nullable = false, length = 2000)
    private String statement;

    @Column(name = "starter_code", nullable = false, length = 1000)
    private String starterCode;

    @Column(name = "starter_code_js", nullable = false, length = 1000)
    private String starterCodeJs;

    @Column(nullable = false)
    private int points;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "coding_test_cases", joinColumns = @JoinColumn(name = "problem_id"))
    @OrderColumn(name = "test_index")
    private List<CodingTestCase> tests = new ArrayList<>();

    protected CodingProblem() {
        // For JPA
    }

    public CodingProblem(String title, String statement, String starterCode, String starterCodeJs,
            int points, List<CodingTestCase> tests) {
        this.title = title;
        this.statement = statement;
        this.starterCode = starterCode;
        this.starterCodeJs = starterCodeJs;
        this.points = points;
        this.tests = new ArrayList<>(tests);
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getStatement() { return statement; }
    public String getStarterCode() { return starterCode; }
    public String getStarterCodeJs() { return starterCodeJs; }
    public int getPoints() { return points; }
    public List<CodingTestCase> getTests() { return tests; }
}