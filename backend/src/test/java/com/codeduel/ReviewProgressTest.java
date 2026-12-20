 package com.codeduel;

import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

// Review (409 before finish, 200 after) and progress (answer counts, rival status).
// Questions are picked at random per room, so tests check structure, not which option is right.
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class ReviewProgressTest extends ApiTestBase {

    @Test
    void review_beforeFinish_returns409() throws Exception {
        String riya = token("riya_test");
        String aman = token("aman_test");
        String code = startMatch(riya, aman);

        Result res = get("/api/rooms/" + code + "/review", riya);
        Assertions.assertEquals(409, res.status());
    }

    @Test
    void review_afterFinish_returns200WithNames() throws Exception {
        String riya = token("riya_test");
        String aman = token("aman_test");
        String code = startMatch(riya, aman);

        for (int i = 1; i <= 10; i++) {
            Assertions.assertEquals(200, submit(code, riya, i, 0));
        }
        for (int i = 1; i <= 10; i++) {
            Assertions.assertEquals(200, submit(code, aman, i, 3));
        }

        Result res = get("/api/rooms/" + code + "/review", riya);
        Assertions.assertEquals(200, res.status());
        Assertions.assertTrue(res.body().contains("\"youName\":\"riya_test\""));
        Assertions.assertTrue(res.body().contains("\"rivalName\":\"aman_test\""));
        Assertions.assertTrue(res.body().contains("\"youWon\":"));
    }

    @Test
    void progress_duringMatch_showsAnsweredCounts() throws Exception {
        String riya = token("riya_test");
        String aman = token("aman_test");
        String code = startMatch(riya, aman);

        Assertions.assertEquals(200, submit(code, riya, 1, 0));
        Assertions.assertEquals(200, submit(code, riya, 2, 0));
        Assertions.assertEquals(200, submit(code, riya, 3, 0));

        Result res = get("/api/rooms/" + code + "/progress", riya);
        Assertions.assertEquals(200, res.status());
        Assertions.assertTrue(res.body().contains("\"status\":\"IN_PROGRESS\""));
        Assertions.assertTrue(res.body().contains("\"youAnswered\":3"));
        Assertions.assertTrue(res.body().contains("\"rivalName\":\"aman_test\""));
        Assertions.assertTrue(res.body().contains("\"rivalAnswered\":0"));
    }

    @Test
    void progress_afterRivalAnswers_showsRivalLast() throws Exception {
        String riya = token("riya_test");
        String aman = token("aman_test");
        String code = startMatch(riya, aman);

        Assertions.assertEquals(200, submit(code, aman, 1, 3));

        Result res = get("/api/rooms/" + code + "/progress", riya);
        Assertions.assertEquals(200, res.status());
        Assertions.assertTrue(res.body().contains("\"rivalAnswered\":1"));
        Assertions.assertTrue(res.body().contains("\"lastPosition\":1"));
        Assertions.assertTrue(res.body().contains("\"lastCorrect\":"));
    }
}