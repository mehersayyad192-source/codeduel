 package com.codeduel.auth;

import com.codeduel.security.SecurityEventService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private static final String NAME_RULE = "^[A-Za-z0-9_]{3,20}$";

    private final AppUserRepository users;
    private final PasswordEncoder encoder;
    private final JwtService jwtService;
    private final SecurityEventService events;
    private final PasswordResetService resets;
    private final VerificationService verification;
    private final RefreshTokenService refreshTokens;

    public AuthController(AppUserRepository users, PasswordEncoder encoder, JwtService jwtService,
            SecurityEventService events, PasswordResetService resets, VerificationService verification,
            RefreshTokenService refreshTokens) {
        this.users = users;
        this.encoder = encoder;
        this.jwtService = jwtService;
        this.events = events;
        this.resets = resets;
        this.verification = verification;
        this.refreshTokens = refreshTokens;
    }

    // Login uses name and password. Register also needs an email (phone is optional extra).
    public record Credentials(
            @NotBlank @Pattern(regexp = NAME_RULE, message = "Name: 3-20 letters, digits or _") String name,
            @NotBlank @Size(min = 6, max = 72, message = "Password must be 6 to 72 characters") String password,
            @Email @Size(max = 120) String email,
            @Pattern(regexp = "^\\+?[0-9]{8,15}$", message = "Phone: 8 to 15 digits, country code optional") String phone
    ) {}

    public record AuthResponse(String name, String token, String refreshToken) {}

    public record RefreshRequest(@NotBlank String refreshToken) {}

    public record ForgotRequest(
            @NotBlank @Pattern(regexp = NAME_RULE, message = "Name: 3-20 letters, digits or _") String name,
            @Pattern(regexp = "^(EMAIL|PHONE)$", message = "Channel must be EMAIL or PHONE") String channel
    ) {}

    public record ResetRequest(
            @NotBlank @Pattern(regexp = NAME_RULE, message = "Name: 3-20 letters, digits or _") String name,
            @NotBlank @Pattern(regexp = "^[0-9]{6}$", message = "Code must be 6 digits") String code,
            @NotBlank @Size(min = 6, max = 72, message = "Password must be 6 to 72 characters") String newPassword
    ) {}

    public record VerifyRequest(
            @NotBlank @Pattern(regexp = NAME_RULE, message = "Name: 3-20 letters, digits or _") String name,
            @NotBlank @Pattern(regexp = "^[0-9]{6}$", message = "Code must be 6 digits") String code
    ) {}

    public record NameOnly(
            @NotBlank @Pattern(regexp = NAME_RULE, message = "Name: 3-20 letters, digits or _") String name
    ) {}

    // Account is created unverified. No token yet: the player must verify the email first.
    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, String> register(@Valid @RequestBody Credentials req) {
        if (users.existsByName(req.name())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This name is already taken");
        }
        String email = blankToNull(req.email());
        if (email == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Enter an email. It is used to verify your account and reset your password.");
        }
        AppUser user = users.save(new AppUser(req.name(), encoder.encode(req.password()), email,
                blankToNull(req.phone())));
        verification.sendCode(user);
        return Map.of("name", user.getName(),
                "message", "We sent a 6-digit code to your email. Enter it to finish sign up.");
    }

    @PostMapping("/verify-email")
    public Map<String, String> verifyEmail(@Valid @RequestBody VerifyRequest req) {
        if (!verification.verify(req.name(), req.code())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid or expired code");
        }
        return Map.of("message", "Email verified. You can log in now.");
    }

    // Same answer whether or not the account exists or is already verified
    @PostMapping("/resend-verification")
    public Map<String, String> resendVerification(@Valid @RequestBody NameOnly req) {
        verification.resend(req.name());
        return Map.of("message", "If this account needs verification, a new code has been sent.");
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody Credentials req) {
        AppUser user = users.findByName(req.name()).orElse(null);
        if (user == null || !encoder.matches(req.password(), user.getPasswordHash())) {
            events.log("LOGIN_FAILED", req.name(), "");
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Wrong name or password");
        }
        if (!user.isEmailVerified()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Verify your email first. Enter the code we sent you.");
        }
        events.log("LOGIN_OK", req.name(), "");
        return session(user);
    }

    // Exchanges a refresh token for a new access token and a new refresh token (rotation)
    @PostMapping("/refresh")
    @Transactional
    public AuthResponse refresh(@Valid @RequestBody RefreshRequest req) {
        RefreshTokenService.Rotation rotation = refreshTokens.rotate(req.refreshToken());
        if (rotation == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Session expired. Log in again.");
        }
        AppUser user = users.findByName(rotation.userName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Log in again"));
        return new AuthResponse(user.getName(),
                jwtService.createToken(user.getName(), user.getTokenVersion()),
                rotation.newRefreshToken());
    }

    // Revokes the access tokens (token_version) and every refresh token of this player
    @PostMapping("/logout")
    @Transactional
    public void logout(Authentication auth) {
        if (auth == null) {
            return; // no token sent, nothing to revoke
        }
        AppUser user = users.findByName(auth.getName()).orElse(null);
        if (user == null) {
            return;
        }
        user.revokeTokens();
        users.save(user);
        refreshTokens.revokeAll(user.getName());
    }

    @PostMapping("/reset-options")
    public Map<String, Boolean> resetOptions(@Valid @RequestBody NameOnly req) {
        return Map.of(
                "email", resets.hasEmail(req.name()),
                "phone", resets.hasPhone(req.name()));
    }

    @PostMapping("/forgot")
    public Map<String, String> forgot(@Valid @RequestBody ForgotRequest req) {
        String channel = req.channel() == null ? "EMAIL" : req.channel();
        resets.requestCode(req.name(), channel);
        return Map.of("message", "If this account has that contact saved, a 6-digit code has been sent.");
    }

    @PostMapping("/reset")
    @Transactional
    public Map<String, String> reset(@Valid @RequestBody ResetRequest req) {
        boolean ok = resets.resetPassword(req.name(), req.code(), req.newPassword());
        if (!ok) {
            events.log("RESET_FAILED", req.name(), "");
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid or expired code");
        }
        refreshTokens.revokeAll(req.name()); // new password: every old session ends
        events.log("PASSWORD_RESET", req.name(), "");
        return Map.of("message", "Password changed. Please log in again.");
    }

    private AuthResponse session(AppUser user) {
        return new AuthResponse(user.getName(),
                jwtService.createToken(user.getName(), user.getTokenVersion()),
                refreshTokens.issue(user.getName()));
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }
}