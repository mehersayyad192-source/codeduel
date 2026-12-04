 package com.codeduel.match;

import com.codeduel.room.Room;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface AnswerRepository extends JpaRepository<Answer, UUID> {

    // One answer for a player on a given question position
    Optional<Answer> findByRoomAndPlayerNameAndPosition(Room room, String playerName, int position);

    // All answers of a room
    List<Answer> findByRoom(Room room);

    // How many answers were submitted in a room
    long countByRoom(Room room);
}
