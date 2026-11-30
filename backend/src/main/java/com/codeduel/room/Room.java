 package com.codeduel.room;

import jakarta.persistence.*;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "rooms")
public class Room {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, unique = true, length = 10)
    private String code;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private RoomStatus status;

    @Column(nullable = false)
    private int maxPlayers;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "room_players", joinColumns = @JoinColumn(name = "room_id"))
    @OrderColumn(name = "position")
    @Column(name = "player_name", nullable = false, length = 20)
    private List<String> players = new ArrayList<>();

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @Column
    private Instant startedAt;

    protected Room() {
        // JPA ke liye
    }

    public Room(String code, int maxPlayers) {
        this.code = code;
        this.maxPlayers = maxPlayers;
        this.status = RoomStatus.WAITING;
        this.createdAt = Instant.now();
    }

    public void addPlayer(String name) {
        players.add(name);
    }

    public UUID getId() { return id; }
    public String getCode() { return code; }
    public RoomStatus getStatus() { return status; }
    public void setStatus(RoomStatus status) { this.status = status; }
    public int getMaxPlayers() { return maxPlayers; }
    public List<String> getPlayers() { return players; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getStartedAt() { return startedAt; }
    public void setStartedAt(Instant startedAt) { this.startedAt = startedAt; }
        @Column(nullable = false)
    private int level = 1;

    @Column(nullable = false)
    private boolean winnerRecorded = false;

    public int getLevel() { return level; }
    public void setLevel(int level) { this.level = level; }

    public boolean isWinnerRecorded() { return winnerRecorded; }
    public void setWinnerRecorded(boolean winnerRecorded) { this.winnerRecorded = winnerRecorded; }
 
}
// package com.codeduel.room;

// import jakarta.persistence.*;

// import java.time.Instant;
// import java.util.ArrayList;
// import java.util.List;
// import java.util.UUID;

// @Entity
// @Table(name = "rooms")
// public class Room {

// @Id
// @GeneratedValue(strategy = GenerationType.UUID)
// private UUID id;

// @Column(nullable = false, unique = true, length = 10)
// private String code;

// @Enumerated(EnumType.STRING)
// @Column(nullable = false, length = 20)
// private RoomStatus status;

// @Column(nullable = false)
// private int maxPlayers;

// // Players ke naam. EAGER isliye taaki controller mein open-in-view ke bina
// bhi
// // list mile.
// @ElementCollection(fetch = FetchType.EAGER)
// @CollectionTable(name = "room_players", joinColumns = @JoinColumn(name =
// "room_id"))
// @OrderColumn(name = "position")
// @Column(name = "player_name", nullable = false, length = 20)
// private List<String> players = new ArrayList<>();

// @Column(nullable = false, updatable = false)
// private Instant createdAt;

// protected Room() {
// // JPA ke liye
// }

// public Room(String code, int maxPlayers) {
// this.code = code;
// this.maxPlayers = maxPlayers;
// this.status = RoomStatus.WAITING;
// this.createdAt = Instant.now();
// }

// public void addPlayer(String name) {
// players.add(name);
// }

// public UUID getId() {
// return id;
// }

// public String getCode() {
// return code;
// }

// public RoomStatus getStatus() {
// return status;
// }

// public void setStatus(RoomStatus status) {
// this.status = status;
// }

// public int getMaxPlayers() {
// return maxPlayers;
// }

// public List<String> getPlayers() {
// return players;
// }

// public Instant getCreatedAt() {
// return createdAt;
// }
// @Column
// private Instant startedAt;

// public Instant getStartedAt() { return startedAt; }
// public void setStartedAt(Instant startedAt) { this.startedAt = startedAt; }
// }