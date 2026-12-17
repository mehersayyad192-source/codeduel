 package com.codeduel.auth;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PasswordResetOtpRepository extends JpaRepository<PasswordResetOtp, Long> {

    Optional<PasswordResetOtp> findTopByUserNameOrderByIdDesc(String userName);

    void deleteByUserName(String userName);
}
