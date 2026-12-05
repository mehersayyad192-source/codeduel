 package com.codeduel;

import io.restassured.RestAssured;
import io.restassured.http.ContentType;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import static org.hamcrest.Matchers.equalTo;
import static org.hamcrest.Matchers.notNullValue;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class RoomApiTest extends ApiTestBase {

    // With a token, the room is created with the token's name as host
    @Test
    void createRoom_withToken_returnsWaitingRoomWithHost() {
        String riya = token("riya_test");

        RestAssured.given()
            .contentType(ContentType.JSON)
            .header("Authorization", bearer(riya))
            .body("{\"level\":1}")
        .when()
            .post("/api/rooms")
        .then()
            .statusCode(201)
            .body("code", notNullValue())
            .body("status", equalTo("WAITING"))
            .body("players[0].name", equalTo("riya_test"));
    }

    // Without a token, the request is rejected with 401
    @Test
    void createRoom_withoutToken_returns401() {
        RestAssured.given()
            .contentType(ContentType.JSON)
            .body("{\"level\":1}")
        .when()
            .post("/api/rooms")
        .then()
            .statusCode(401);
    }
}