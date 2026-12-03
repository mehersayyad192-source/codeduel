 package com.codeduel;

import io.restassured.RestAssured;
import io.restassured.http.ContentType;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.context.ActiveProfiles;

// Review (409 before finish, 200 after) and progress (youAnswered, rival info)
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class ReviewProgressTest {

    @LocalServerPort
    int port;

    @BeforeEach
    void setUp() {
        RestAssured.baseURI = "http://localhost";
        RestAssured.port = port;
    }

    // Helper: create a room, join Aman, and start the match. Returns the room code.
    private String startMatch() {
        String code = RestAssured.given()
            .contentType(ContentType.JSON)
            .body("{\"guestName\":\"Riya\",\"level\":1}")
        .when()
            .post("/api/rooms")
        .then()
            .statusCode(201)
            .extract().path("code");

        RestAssured.given()
            .contentType(ContentType.JSON)
            .body("{\"name\":\"Aman\"}")
        .when()
            .post("/api/rooms/" + code + "/join")
        .then()
            .statusCode(200);

        RestAssured.given()
        .when()
            .post("/api/rooms/" + code + "/start")
        .then()
            .statusCode(200);

        return code;
    }

    // Helper: submit one answer for a player at a position
    private void answer(String code, String player, int position, int option) {
        RestAssured.given()
            .contentType(ContentType.JSON)
            .body("{\"playerName\":\"" + player + "\",\"position\":" + position + ",\"selectedOption\":" + option + "}")
        .when()
            .post("/api/rooms/" + code + "/answers")
        .then()
            .statusCode(200);
    }

    // Helper: plain GET with HttpURLConnection, returns "status|body"
    private String get(String path) throws Exception {
        java.net.URL url = new java.net.URL("http://localhost:" + port + path);
        java.net.HttpURLConnection conn = (java.net.HttpURLConnection) url.openConnection();
        conn.setRequestMethod("GET");
        int status = conn.getResponseCode();
        java.io.InputStream in = status >= 400 ? conn.getErrorStream() : conn.getInputStream();
        String body = new String(in.readAllBytes(), java.nio.charset.StandardCharsets.UTF_8);
        return status + "|" + body;
    }

    // Review before the match is finished returns 409
    @Test
    void review_beforeFinish_returns409() throws Exception {
        String code = startMatch();

        String result = get("/api/rooms/" + code + "/review?player=Riya");
        System.out.println("REVIEW STATUS: " + result.split("\\|")[0]);

        Assertions.assertEquals("409", result.split("\\|")[0]);
    }

    // Review after the match is finished returns 200 with the correct winner
    @Test
    void review_afterFinish_returns200WithWinner() throws Exception {
        String code = startMatch();

        // Riya answers all 10 (some correct), Aman answers all 10 wrong (last one finishes the match)
        int[] correct = {0, 1, 1, 1, 1, 1, 0, 1, 1, 1};
        for (int i = 1; i <= 10; i++) {
            answer(code, "Riya", i, correct[i - 1]);
        }
        for (int i = 1; i <= 10; i++) {
            answer(code, "Aman", i, 3);
        }

        String result = get("/api/rooms/" + code + "/review?player=Riya");
        String status = result.split("\\|")[0];
        String body = result.substring(result.indexOf('|') + 1);
        System.out.println("REVIEW AFTER BODY: " + body);

        Assertions.assertEquals("200", status);
        Assertions.assertTrue(body.contains("\"youName\":\"Riya\""));
        Assertions.assertTrue(body.contains("\"rivalName\":\"Aman\""));
        Assertions.assertTrue(body.contains("\"youWon\":true"));
    }

    // Progress shows youAnswered and rival info during the match
    @Test
    void progress_duringMatch_showsAnsweredCounts() throws Exception {
        String code = startMatch();

        // Riya answers 3 questions
        answer(code, "Riya", 1, 0);
        answer(code, "Riya", 2, 0);
        answer(code, "Riya", 3, 0);

        String result = get("/api/rooms/" + code + "/progress?player=Riya");
        String status = result.split("\\|")[0];
        String body = result.substring(result.indexOf('|') + 1);
        System.out.println("PROGRESS BODY: " + body);

        Assertions.assertEquals("200", status);
        Assertions.assertTrue(body.contains("\"status\":\"IN_PROGRESS\""));
        Assertions.assertTrue(body.contains("\"youAnswered\":3"));
        Assertions.assertTrue(body.contains("\"rivalName\":\"Aman\""));
        Assertions.assertTrue(body.contains("\"rivalAnswered\":0"));
    }

    // After the rival answers, rival progress shows the last position and correctness
    @Test
    void progress_afterRivalAnswers_showsRivalLast() throws Exception {
        String code = startMatch();

        // Aman answers Q1 wrong (option 3)
        answer(code, "Aman", 1, 3);

        String result = get("/api/rooms/" + code + "/progress?player=Riya");
        String status = result.split("\\|")[0];
        String body = result.substring(result.indexOf('|') + 1);
        System.out.println("PROGRESS RIVAL BODY: " + body);

        Assertions.assertEquals("200", status);
        Assertions.assertTrue(body.contains("\"rivalAnswered\":1"));
        Assertions.assertTrue(body.contains("\"lastPosition\":1"));
        Assertions.assertTrue(body.contains("\"lastCorrect\":false"));
    }
}