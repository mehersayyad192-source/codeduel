package com.codeduel.match;

import com.codeduel.room.Room;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface AnswerRepository extends JpaRepository<Answer, UUID> {

    Optional<Answer> findByRoomAndPlayerNameAndPosition(Room room, String playerName, int position);

    List<Answer> findByRoom(Room room);

    long countByRoom(Room room);
}