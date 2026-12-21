package com.codeduel;

import io.restassured.RestAssured;
import io.restassured.http.ContentType;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

// Login gives a refresh token; refresh rotates it; the old one is rejected afterwards
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class RefreshTokenTest extends ApiTestBase {

    @Test
    void refresh_rotatesToken_andOldTokenIsRejected() {
        token("refresh_test"); // creates and verifies the account

        String first = RestAssured.given()
            .contentType(ContentType.JSON)
            .body("{\"name\":\"refresh_test\",\"password\":\"" + PASSWORD + "\"}")
        .when()
            .post("/api/auth/login")
        .then()
            .statusCode(200)
            .extract().path("refreshToken");

        String second = RestAssured.given()
            .contentType(ContentType.JSON)
            .body("{\"refreshToken\":\"" + first + "\"}")
        .when()
            .post("/api/auth/refresh")
        .then()
            .statusCode(200)
            .extract().path("refreshToken");

        Assertions.assertNotEquals(first, second);

        // The first token was used, so it must not work again
        RestAssured.given()
            .contentType(ContentType.JSON)
            .body("{\"refreshToken\":\"" + first + "\"}")
        .when()
            .post("/api/auth/refresh")
        .then()
            .statusCode(401);
    }
}