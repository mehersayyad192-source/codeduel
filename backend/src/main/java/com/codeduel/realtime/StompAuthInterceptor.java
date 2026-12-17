 
package com.codeduel.realtime;

import com.codeduel.auth.JwtService;
import com.codeduel.room.Room;
import com.codeduel.room.RoomService;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Component;

import java.security.Principal;
import java.util.List;

// Security for WebSocket:
// - CONNECT needs a valid JWT (same token as the REST API)
// - SUBSCRIBE to a room is allowed only for players of that room
@Component
public class StompAuthInterceptor implements ChannelInterceptor {

    private static final String ROOM_PREFIX = "/topic/room/";

    private final JwtService jwtService;
    private final RoomService roomService;

    public StompAuthInterceptor(JwtService jwtService, RoomService roomService) {
        this.jwtService = jwtService;
        this.roomService = roomService;
    }

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor acc = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
        if (acc == null || acc.getCommand() == null) {
            return message;
        }

        if (StompCommand.CONNECT.equals(acc.getCommand())) {
            String header = acc.getFirstNativeHeader("Authorization");
            String name = (header != null && header.startsWith("Bearer "))
                    ? jwtService.verifyName(header.substring(7))
                    : null;
            if (name == null) {
                throw new IllegalArgumentException("Login required to connect");
            }
            acc.setUser(new UsernamePasswordAuthenticationToken(name, null, List.of()));
        }

        if (StompCommand.SUBSCRIBE.equals(acc.getCommand())) {
            Principal user = acc.getUser();
            if (user == null) {
                throw new IllegalArgumentException("Login required");
            }
            String destination = acc.getDestination();
            if (destination != null && destination.startsWith(ROOM_PREFIX)) {
                String code = destination.substring(ROOM_PREFIX.length());
                Room room = roomService.findOrThrow(code);
                if (!room.getPlayers().contains(user.getName())) {
                    throw new IllegalArgumentException("You are not a player in this room");
                }
            }
        }

        return message;
    }
}