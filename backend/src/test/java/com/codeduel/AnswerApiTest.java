 package com.codeduel;

import io.restassured.RestAssured;
import io.restassured.http.ContentType;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import static org.hamcrest.Matchers.equalTo;

// Answer rules: no correct answer leak, valid answer, duplicate 409, non-player 403, bad position 400
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class AnswerApiTest extends ApiTestBase {

    @Test
    void questions_doNotExposeCorrectAnswer() throws Exception {
        String riya = token("riya_test");
        String aman = token("aman_test");
        String code = startMatch(riya, aman);

        Result res = get("/api/rooms/" + code + "/questions", riya);
        Assertions.assertEquals(200, res.status());
        Assertions.assertTrue(res.body().contains("\"text\""));
        Assertions.assertFalse(res.body().contains("correctOption"));
        Assertions.assertFalse(res.body().contains("explanation"));
    }

    @Test
    void submitAnswer_validAnswer_returnsNotFinished() {
        String riya = token("riya_test");
        String aman = token("aman_test");
        String code = startMatch(riya, aman);

        RestAssured.given()
            .contentType(ContentType.JSON)
            .header("Authorization", bearer(riya))
            .body("{\"position\":1,\"selectedOption\":0}")
        .when()
            .post("/api/rooms/" + code + "/answers")
        .then()
            .statusCode(200)
            .body("finished", equalTo(false));
    }

    @Test
    void submitAnswer_duplicate_returns409() {
        String riya = token("riya_test");
        String aman = token("aman_test");
        String code = startMatch(riya, aman);

        Assertions.assertEquals(200, submit(code, riya, 1, 0));
        Assertions.assertEquals(409, submit(code, riya, 1, 1));
    }

    @Test
    void submitAnswer_nonPlayer_returns403() {
        String riya = token("riya_test");
        String aman = token("aman_test");
        String khuda = token("khuda_test");
        String code = startMatch(riya, aman);

        Assertions.assertEquals(403, submit(code, khuda, 1, 0));
    }

    @Test
    void submitAnswer_invalidPosition_returns400() {
        String riya = token("riya_test");
        String aman = token("aman_test");
        String code = startMatch(riya, aman);

        Assertions.assertEquals(400, submit(code, riya, 99, 0));
    }
}