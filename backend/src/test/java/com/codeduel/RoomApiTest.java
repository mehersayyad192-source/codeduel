 package com.codeduel;

import io.restassured.RestAssured;
import io.restassured.http.ContentType;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.context.ActiveProfiles;

import static org.hamcrest.Matchers.equalTo;
import static org.hamcrest.Matchers.notNullValue;

// Uses the H2 test database from src/test/resources (profile "test")
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class RoomApiTest {

    @LocalServerPort
    int port;

    @BeforeEach
    void setUp() {
        RestAssured.port = port;
    }

    // Creating a room returns 201, status WAITING, and the host as the first player
    @Test
    void createRoom_returnsWaitingRoomWithHost() {
        RestAssured.given()
            .contentType(ContentType.JSON)
            .body("{\"guestName\":\"Riya\",\"level\":1}")
        .when()
            .post("/api/rooms")
        .then()
            .statusCode(201)
            .body("code", notNullValue())
            .body("status", equalTo("WAITING"))
            .body("players[0].name", equalTo("Riya"));
    }
}