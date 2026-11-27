package com.codeduel.question;

import jakarta.persistence.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "questions")
public class Question {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    @Column(nullable = false, length = 40)
    private String topic;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Level level;

    @Column(nullable = false, length = 500)
    private String text;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "question_options", joinColumns = @JoinColumn(name = "question_id"))
    @OrderColumn(name = "option_index")
    @Column(name = "option_text", nullable = false, length = 300)
    private List<String> options = new ArrayList<>();

    @Column(name = "correct_option", nullable = false)
    private int correctOption;

    @Column(nullable = false, length = 500)
    private String explanation;

    @Column(name = "time_limit_sec", nullable = false)
    private int timeLimitSec;

    protected Question() {
        // JPA ke liye
    }

    public Question(int sortOrder, String topic, Level level, String text,
            List<String> options, int correctOption,
            String explanation, int timeLimitSec) {
        this.sortOrder = sortOrder;
        this.topic = topic;
        this.level = level;
        this.text = text;
        this.options = new ArrayList<>(options);
        this.correctOption = correctOption;
        this.explanation = explanation;
        this.timeLimitSec = timeLimitSec;
    }

    public Long getId() {
        return id;
    }

    public int getSortOrder() {
        return sortOrder;
    }

    public String getTopic() {
        return topic;
    }

    public Level getLevel() {
        return level;
    }

    public String getText() {
        return text;
    }

    public List<String> getOptions() {
        return options;
    }

    public int getCorrectOption() {
        return correctOption;
    }

    public String getExplanation() {
        return explanation;
    }

    public int getTimeLimitSec() {
        return timeLimitSec;
    }
}