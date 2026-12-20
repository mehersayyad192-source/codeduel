 package com.codeduel.auth;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;

// Proves that the player owns the email: a 6-digit code is mailed at register time
@Service
public class VerificationService {

    private static final int MAX_ATTEMPTS = 5;
    private static final Duration TTL = Duration.ofMinutes(10);

    private final AppUserRepository users;
    private final EmailVerificationCodeRepository codes;
    private final PasswordEncoder encoder;
    private final MailService mail;
    private final SecureRandom random = new SecureRandom();

    public VerificationService(AppUserRepository users, EmailVerificationCodeRepository codes,
            PasswordEncoder encoder, MailService mail) {
        this.users = users;
        this.codes = codes;
        this.encoder = encoder;
        this.mail = mail;
    }

    // Creates a new code (the older one stops working) and mails it
    @Transactional
    public void sendCode(AppUser user) {
        String code = String.format("%06d", random.nextInt(1_000_000));
        codes.deleteByUserName(user.getName());
        codes.save(new EmailVerificationCode(user.getName(), encoder.encode(code), Instant.now().plus(TTL)));
        mail.send(user.getEmail(), "Verify your CodeDuel email",
                "Your verification code is " + code + ". It is valid for 10 minutes.\n"
                + "If you did not sign up for CodeDuel, you can ignore this email.");
    }

    // Returns true if the email is now verified. A wrong code is counted and saved.
    @Transactional
    public boolean verify(String name, String code) {
        EmailVerificationCode row = codes.findTopByUserNameOrderByIdDesc(name).orElse(null);
        if (row == null || row.isExpired(Instant.now()) || row.getAttempts() >= MAX_ATTEMPTS) {
            return false;
        }
        if (!encoder.matches(code, row.getCodeHash())) {
            row.recordFailure();
            codes.save(row);
            return false;
        }
        AppUser user = users.findByName(name).orElse(null);
        if (user == null) {
            return false;
        }
        user.markEmailVerified();
        users.save(user);
        codes.deleteByUserName(name);
        return true;
    }

    // Sends a fresh code only for accounts that still need verification.
    // Same answer either way, so names cannot be probed.
    @Transactional
    public void resend(String name) {
        users.findByName(name)
                .filter(u -> !u.isEmailVerified())
                .filter(u -> u.getEmail() != null && !u.getEmail().isBlank())
                .ifPresent(this::sendCode);
    }
}