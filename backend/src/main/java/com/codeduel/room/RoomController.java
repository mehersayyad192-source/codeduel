 package com.codeduel.room;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rooms")
public class RoomController {

    private final RoomService roomService;

    public RoomController(RoomService roomService) {
        this.roomService = roomService;
    }

    // ---------- Request / Response DTOs ----------

    // Level is optional (1 to 5). The host name comes from the token, not the body.
    public record CreateRoomRequest(@Min(1) @Max(5) Integer level) {}

    public record PlayerView(String name) {}

    public record RoomResponse(
            String code,
            String status,
            int maxPlayers,
            List<PlayerView> players
    ) {}

    // ---------- Endpoints ----------

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RoomResponse createRoom(Authentication auth,
            @Valid @RequestBody(required = false) CreateRoomRequest request) {
        int level = request == null || request.level() == null ? 1 : request.level();
        return toResponse(roomService.createRoom(auth.getName(), level));
    }

    @GetMapping("/{code}")
    public RoomResponse getRoom(@PathVariable String code) {
        return toResponse(roomService.getRoom(code));
    }

    // The joining player is the logged-in user (token name)
    @PostMapping("/{code}/join")
    public RoomResponse joinRoom(Authentication auth, @PathVariable String code) {
        return toResponse(roomService.joinRoom(code, auth.getName()));
    }

    @PostMapping("/{code}/start")
    public RoomResponse startRoom(@PathVariable String code) {
        return toResponse(roomService.startRoom(code));
    }

    // ---------- Mapping ----------

    private RoomResponse toResponse(Room room) {
        List<PlayerView> players = room.getPlayers().stream()
                .map(PlayerView::new)
                .toList();
        return new RoomResponse(
                room.getCode(),
                room.getStatus().name(),
                room.getMaxPlayers(),
                players
        );
    }
}