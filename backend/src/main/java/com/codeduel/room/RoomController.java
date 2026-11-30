 package com.codeduel.room;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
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

    // Level is optional. If missing, the room is level 1.
    public record CreateRoomRequest(
            @NotBlank @Size(max = 20) String guestName,
            @Min(1) @Max(5) Integer level
    ) {}

    public record JoinRoomRequest(
            @NotBlank @Size(max = 20) String name
    ) {}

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
    public RoomResponse createRoom(@Valid @RequestBody CreateRoomRequest request) {
        int level = request.level() == null ? 1 : request.level();
        return toResponse(roomService.createRoom(request.guestName().trim(), level));
    }

    @GetMapping("/{code}")
    public RoomResponse getRoom(@PathVariable String code) {
        return toResponse(roomService.getRoom(code));
    }

    @PostMapping("/{code}/join")
    public RoomResponse joinRoom(@PathVariable String code,
                                 @Valid @RequestBody JoinRoomRequest request) {
        return toResponse(roomService.joinRoom(code, request.name().trim()));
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