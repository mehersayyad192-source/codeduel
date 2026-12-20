 package com.codeduel.auth;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface RefreshTokenRepository extends JpaRepository<RefreshToken, Long> {

    Optional<RefreshToken> findByTokenHash(String tokenHash);

    // Revokes every active refresh token of one player (reuse detection, logout, password reset)
    @Modifying
    @Query("update RefreshToken r set r.revoked = true where r.userName = :name and r.revoked = false")
    int revokeAllForUser(@Param("name") String name);
}