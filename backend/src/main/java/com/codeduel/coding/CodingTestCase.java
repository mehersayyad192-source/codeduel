 
package com.codeduel.coding;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

// One hidden test: the program gets 'input' on stdin and must print 'expectedOutput'
@Embeddable
public class CodingTestCase {

    @Column(name = "input_data", nullable = false, length = 1000)
    private String input;

    @Column(name = "expected_output", nullable = false, length = 1000)
    private String expectedOutput;

    protected CodingTestCase() {
        // For JPA
    }

    public CodingTestCase(String input, String expectedOutput) {
        this.input = input;
        this.expectedOutput = expectedOutput;
    }

    public String getInput() { return input; }
    public String getExpectedOutput() { return expectedOutput; }
}