package com.codeduel.question;

public enum Level {
    EASY(1.0),
    MEDIUM(1.5),
    HARD(2.0),
    ADVANCED(3.0);

    private final double multiplier;

    Level(double multiplier) {
        this.multiplier = multiplier;
    }

    public double multiplier() {
        return multiplier;
    }
}