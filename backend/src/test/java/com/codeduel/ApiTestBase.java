package com.codeduel;

import io.restassured.RestAssured;
import io.restassured.http.ContentType;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.boot.test.web.server.LocalServerPort;

import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;

// Shared helpers for API tests: accounts, tokens, a started match, and answers
abstract class ApiTestBase {

    static final String PASSWORD = "secret123";

    @LocalServerPort
    int port;

    @BeforeEach
    void setUp() {
        RestAssured.baseURI = "http://localhost";
        RestAssured.port = port;
    }

    // Creates the account (409 if it already exists is fine), then logs in and returns the token
    String token(String name) {
        RestAssured.given()
            .contentType(ContentType.JSON)
            .body("{\"name\":\"" + name + "\",\"password\":\"" + PASSWORD + "\"}")
        .when()
            .post("/api/auth/register")
        .then()
            .extract().statusCode();

        return RestAssured.given()
            .contentType(ContentType.JSON)
            .body("{\"name\":\"" + name + "\",\"password\":\"" + PASSWORD + "\"}")
        .when()
            .post("/api/auth/login")
        .then()
            .statusCode(200)
            .extract().path("token");
    }

    // Host creates a level 1 room, guest joins, host starts. Returns the room code.
    String startMatch(String hostToken, String guestToken) {
        String code = RestAssured.given()
            .contentType(ContentType.JSON)
            .header("Authorization", bearer(hostToken))
            .body("{\"level\":1}")
        .when()
            .post("/api/rooms")
        .then()
            .statusCode(201)
            .extract().path("code");

        RestAssured.given()
            .header("Authorization", bearer(guestToken))
        .when()
            .post("/api/rooms/" + code + "/join")
        .then()
            .statusCode(200);

        RestAssured.given()
            .header("Authorization", bearer(hostToken))
        .when()
            .post("/api/rooms/" + code + "/start")
        .then()
            .statusCode(200);

        return code;
    }
                             // Submits one answer as the token's player. Returns the HTTP status code.
    // On a failure the server's response is printed, so the cause shows in the log.
    int submit(String code, String token, int position, int option) {
        io.restassured.response.Response r = RestAssured.given()
            .contentType(ContentType.JSON)
            .header("Authorization", bearer(token))
            .body("{\"position\":" + position + ",\"selectedOption\":" + option + "}")
        .when()
            .post("/api/rooms/" + code + "/answers")
        .then()
            .extract().response();

        if (r.statusCode() != 200) {
            System.out.println("SUBMIT FAILED position=" + position
                    + " option=" + option + " status=" + r.statusCode() + " body=" + r.asString());
        }
        return r.statusCode();
    }

    // Submits one answer as the token's player. Returns the HTTP status code.
    // int submit(String code, String token, int position, int option) {
    //     return RestAssured.given()
    //         .contentType(ContentType.JSON)
    //         .header("Authorization", bearer(token))
    //         .body("{\"position\":" + position + ",\"selectedOption\":" + option + "}")
    //     .when()
    //         .post("/api/rooms/" + code + "/answers")
    //     .then()
    //         .extract().statusCode();
    // }
              

           



    // Plain GET with a token. Returns status and body.
    // Plain HttpURLConnection is used for GET because RestAssured GET gave NullPointerException here.
    Result get(String path, String token) throws Exception {
        HttpURLConnection conn = (HttpURLConnection) new URL("http://localhost:" + port + path).openConnection();
        conn.setRequestMethod("GET");
        if (token != null) {
            conn.setRequestProperty("Authorization", bearer(token));
        }
        int status = conn.getResponseCode();
        InputStream in = status >= 400 ? conn.getErrorStream() : conn.getInputStream();
        String body = in == null ? "" : new String(in.readAllBytes(), StandardCharsets.UTF_8);
        return new Result(status, body);
    }

    record Result(int status, String body) {}

    static String bearer(String token) {
        return "Bearer " + token;
    }
}