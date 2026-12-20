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
    private final SmsService sms;
    private final SecureRandom random = new SecureRandom();

    public PasswordResetService(AppUserRepository users, PasswordResetOtpRepository otps,
            PasswordEncoder encoder, MailService mail, SmsService sms) {
        this.users = users;
        this.otps = otps;
        this.encoder = encoder;
        this.mail = mail;
        this.sms = sms;
    }

    // Sends a code to the chosen channel. Does nothing if that channel is not saved on the account.
    // The controller answers the same way either way, so names and channels cannot be guessed.
    @Transactional
    public void requestCode(String name, String channel) {
        users.findByName(name).ifPresent(user -> {
            String code = String.format("%06d", random.nextInt(1_000_000));
            String text = "Your CodeDuel reset code is " + code + ". It is valid for 10 minutes.";

            if ("PHONE".equalsIgnoreCase(channel)) {
                if (user.getPhone() == null || user.getPhone().isBlank()) return;
                saveCode(name, code);
                sms.send(user.getPhone(), text);
            } else {
                if (user.getEmail() == null || user.getEmail().isBlank()) return;
                saveCode(name, code);
                mail.send(user.getEmail(), "CodeDuel password reset",
                        text + "\nIf you did not ask for this, you can ignore this email.");
            }
        });
    }

    // Which channels this account can use (shown on the Forgot page)
    public boolean hasEmail(String name) {
        return users.findByName(name).map(u -> u.getEmail() != null && !u.getEmail().isBlank()).orElse(false);
    }

    public boolean hasPhone(String name) {
        return users.findByName(name).map(u -> u.getPhone() != null && !u.getPhone().isBlank()).orElse(false);
    }

    // Returns true if the password was changed. Returns false for a wrong, expired or used-up code.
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

    // Keeps only the newest code for this user
    private void saveCode(String name, String code) {
        otps.deleteByUserName(name);
        otps.save(new PasswordResetOtp(name, encoder.encode(code), Instant.now().plus(TTL)));
    }
}