 package com.codeduel.room;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.security.SecureRandom;
import java.time.Instant;

@Service
public class RoomService {

    // O, 0, I, 1 are left out so codes are easy to read
    private static final String ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final int CODE_LENGTH = 6;
    private static final int MAX_PLAYERS = 2;

    private final RoomRepository roomRepository;
    private final SecureRandom random = new SecureRandom();

    public RoomService(RoomRepository roomRepository) {
        this.roomRepository = roomRepository;
    }

    // Creates a room for one level. Host is the first player.
    @Transactional
    public Room createRoom(String hostName, int level) {
        String code = generateUniqueCode();
        Room room = new Room(code, MAX_PLAYERS);
        room.setLevel(level);
        room.addPlayer(hostName);
        return roomRepository.save(room);
    }

    @Transactional(readOnly = true)
    public Room getRoom(String code) {
        return findOrThrow(code);
    }

    @Transactional
    public Room joinRoom(String code, String name) {
        Room room = findOrThrow(code);

        if (room.getStatus() != RoomStatus.WAITING) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Room is not open for joining");
        }
        if (room.getPlayers().size() >= room.getMaxPlayers()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Room is full");
        }
        if (room.getPlayers().contains(name)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This name is already in the room");
        }

        room.addPlayer(name);
        return room;
    }

    @Transactional
    public Room startRoom(String code) {
        Room room = findOrThrow(code);

        if (room.getStatus() != RoomStatus.WAITING) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Match has already started");
        }
        if (room.getPlayers().size() < room.getMaxPlayers()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Wait for the other player");
        }

        room.setStartedAt(Instant.now());
        room.setStatus(RoomStatus.IN_PROGRESS);
        return room;
    }

    public Room findOrThrow(String code) {
        return roomRepository.findByCode(code.toUpperCase())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Room not found"));
    }

    private String generateUniqueCode() {
        String code;
        do {
            code = randomCode();
        } while (roomRepository.existsByCode(code));
        return code;
    }

    private String randomCode() {
        StringBuilder sb = new StringBuilder(CODE_LENGTH);
        for (int i = 0; i < CODE_LENGTH; i++) {
            sb.append(ALPHABET.charAt(random.nextInt(ALPHABET.length())));
        }
        return sb.toString();
    }
}