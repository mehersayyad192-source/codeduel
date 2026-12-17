 package com.codeduel.auth;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;

@Service
public class PasswordResetService {

    private static final int MAX_ATTEMPTS = 5;
    private static final Duration TTL = Duration.ofMinutes(10);

    private final AppUserRepository users;
    private final PasswordResetOtpRepository otps;
    private final PasswordEncoder encoder;
    private final MailService mail;
    private final SecureRandom random = new SecureRandom();

    public PasswordResetService(AppUserRepository users, PasswordResetOtpRepository otps,
            PasswordEncoder encoder, MailService mail) {
        this.users = users;
        this.otps = otps;
        this.encoder = encoder;
        this.mail = mail;
    }

    // Creates a new 6-digit code and emails it. Does nothing for unknown names or users without email
    // (the controller answers the same way either way, so names cannot be guessed).
    @Transactional
    public void requestCode(String name) {
        users.findByName(name).ifPresent(user -> {
            String email = user.getEmail();
            if (email == null || email.isBlank()) {
                return;
            }
            String code = String.format("%06d", random.nextInt(1_000_000));
            otps.deleteByUserName(name);
            otps.save(new PasswordResetOtp(name, encoder.encode(code), Instant.now().plus(TTL)));
            mail.send(email, "CodeDuel password reset",
                    "Your code is " + code + ". It is valid for 10 minutes.\n"
                    + "If you did not ask for this, you can ignore this email.");
        });
    }

    // Returns true if the password was changed. Returns false for a wrong, expired or used-up code.
    // Returns normally (no exception) so that a wrong attempt is saved to the database.
    @Transactional
    public boolean resetPassword(String name, String code, String newPassword) {
        PasswordResetOtp otp = otps.findTopByUserNameOrderByIdDesc(name).orElse(null);
        if (otp == null || otp.isExpired(Instant.now()) || otp.getAttempts() >= MAX_ATTEMPTS) {
            return false;
        }
        if (!encoder.matches(code, otp.getCodeHash())) {
            otp.recordFailure();
            otps.save(otp);
            return false;
        }
        AppUser user = users.findByName(name).orElse(null);
        if (user == null) {
            return false;
        }
        user.changePassword(encoder.encode(newPassword));
        users.save(user);
        otps.deleteByUserName(name);
        return true;
    }
}