package com.codeduel;

import io.restassured.RestAssured;
import io.restassured.http.ContentType;
// import io.restassured.response.Response;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.context.ActiveProfiles;

import static org.hamcrest.Matchers.equalTo;

// Answer rules: no correct answer leak, duplicate 409, non-player 403, bad position 400
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class AnswerApiTest {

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

    // Questions must not contain the correct answer or the explanation
    
     // Questions must not contain the correct answer or the explanation
    @Test
    void questions_doNotExposeCorrectAnswer() throws Exception {
        String code = startMatch();

        java.net.URL url = new java.net.URL("http://localhost:" + port + "/api/rooms/" + code + "/questions");
        java.net.HttpURLConnection conn = (java.net.HttpURLConnection) url.openConnection();
        conn.setRequestMethod("GET");

        int status = conn.getResponseCode();
        String body = new String(conn.getInputStream().readAllBytes(), java.nio.charset.StandardCharsets.UTF_8);
        System.out.println("STATUS: " + status);
        System.out.println("BODY: " + body);

        Assertions.assertEquals(200, status);
        Assertions.assertTrue(body.contains("\"text\""));
        Assertions.assertFalse(body.contains("correctOption"));
        Assertions.assertFalse(body.contains("explanation"));
    }
    // A valid answer returns 200 with finished = false (not the last question)
    @Test
    void submitAnswer_validAnswer_returnsNotFinished() {
        String code = startMatch();

        RestAssured.given()
            .contentType(ContentType.JSON)
            .body("{\"playerName\":\"Riya\",\"position\":1,\"selectedOption\":0}")
        .when()
            .post("/api/rooms/" + code + "/answers")
        .then()
            .statusCode(200)
            .body("finished", equalTo(false));
    }

    // Same question answered twice is rejected with 409
    @Test
    void submitAnswer_duplicate_returns409() {
        String code = startMatch();

        RestAssured.given()
            .contentType(ContentType.JSON)
            .body("{\"playerName\":\"Riya\",\"position\":1,\"selectedOption\":0}")
        .when()
            .post("/api/rooms/" + code + "/answers")
        .then()
            .statusCode(200);

        RestAssured.given()
            .contentType(ContentType.JSON)
            .body("{\"playerName\":\"Riya\",\"position\":1,\"selectedOption\":1}")
        .when()
            .post("/api/rooms/" + code + "/answers")
        .then()
            .statusCode(409);
    }

    // A name that is not in the room gets 403
    @Test
    void submitAnswer_nonPlayer_returns403() {
        String code = startMatch();

        RestAssured.given()
            .contentType(ContentType.JSON)
            .body("{\"playerName\":\"Khuda\",\"position\":1,\"selectedOption\":0}")
        .when()
            .post("/api/rooms/" + code + "/answers")
        .then()
            .statusCode(403);
    }

    // Position outside 1 to 10 is rejected with 400
    @Test
    void submitAnswer_invalidPosition_returns400() {
        String code = startMatch();

        RestAssured.given()
            .contentType(ContentType.JSON)
            .body("{\"playerName\":\"Riya\",\"position\":99,\"selectedOption\":0}")
        .when()
            .post("/api/rooms/" + code + "/answers")
        .then()
            .statusCode(400);
    }
}
