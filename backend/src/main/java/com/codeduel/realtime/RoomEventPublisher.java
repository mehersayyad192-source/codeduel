 package com.codeduel.realtime;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.Map;

// Sends small room events to everyone subscribed to /topic/room/{code}.
// Events carry only the type, never answers. Clients fetch data over REST.
@Component
public class RoomEventPublisher {

    private final SimpMessagingTemplate template;

    public RoomEventPublisher(SimpMessagingTemplate template) {
        this.template = template;
    }

    // Types: PLAYER_JOINED, MATCH_STARTED, ANSWER_SUBMITTED, MATCH_FINISHED
    public void publish(String code, String type) {
        String room = code.toUpperCase();
        String destination = "/topic/room/" + room;

        // Typed as Object so the correct convertAndSend overload is picked
        Object payload = Map.of(
                "type", type,
                "code", room,
                "at", Instant.now().toString());

        template.convertAndSend(destination, payload);
    }
}